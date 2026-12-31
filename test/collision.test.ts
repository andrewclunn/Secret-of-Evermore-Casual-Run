import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { blockingShape, decodeCollisionWord, probeMapShape, readCollisionTables, type CollisionTables } from "../src/collision.ts"
import { scrollMode, cameraFlag, decodeCameraFlags } from "../src/maps.ts"

const tables: CollisionTables = {
  terrainShapes: Array(16).fill(0),
  profiles: Array.from({length: 16}, () => ({from: Array(22).fill(0), to: Array(22).fill(30)})),
}
const boy = 0x4E89, dog = 0x4F37, npc = 0x3DE5

test("collision fields distinguish level, actor group, motion and trigger bits", () => {
  const decoded = decodeCollisionWord(0xF7FA)
  assert.deepEqual(decoded, {raw: 0xF7FA, lowNibble: 10, level: 3, levelFree: true,
    actorGroup: 7, actorRestriction: "at or above Boy address", priorityFlag: true,
    terrainMotion: true, stepTrigger: true, actionTrigger: true, unknownBits: 0x80})
})

test("blocking shape retains the exact actor and level-dependent cases", () => {
  const resolve = (word: number, actor: number, levelWord = 0) => blockingShape(word, {actor, levelWord}, tables)
  assert.equal(resolve(0x0301, npc), 15)
  assert.equal(resolve(0x0301, boy), 1)
  assert.equal(resolve(0x0502, dog), 15)
  assert.equal(resolve(0x0502, boy), 2)
  assert.equal(resolve(0x0703, boy), 15)
  assert.equal(resolve(0x0703, npc), 3)
  assert.equal(resolve(0x006A, boy, 0x20), 10)
  assert.equal(resolve(0x006A, boy, 0x10), 0)
  assert.equal(resolve(0x2009, boy), 0)
  assert.equal(resolve(0x2019, boy), 0)
  assert.equal(resolve(0x2029, boy), 15)
  assert.equal(resolve(0x2039, boy), 15)
  assert.equal(resolve(0x2039, boy, 0x40), 0)
  assert.equal(resolve(0x2049, boy), 9) // level-free branch bypasses terrain remap
})

test("foot probe uses neighboring cells and the loader's asymmetric bounds", () => {
  const context = {actor: boy, levelWord: 0}
  const grid = {width: 4, height: 4, wordAt: (col: number, row: number) => col === 1 && row === 1 ? 15 : 0}
  assert.equal(probeMapShape(grid, 13, 8, context, tables).pass, false)
  assert.equal(probeMapShape(grid, 14, 16, context, tables).reason, "right profile")
  assert.equal(probeMapShape(grid, 24, 16, context, tables).reason, "left profile")
  assert.equal(probeMapShape(grid, 40, 16, context, tables).pass, true)
  assert.equal(probeMapShape(grid, 24, 6, context, tables).reason, "outside default map bounds")
  assert.equal(probeMapShape(grid, 50, 16, context, tables).reason, "outside default map bounds")
})

if (process.env.SOE_ROM) {
  const rom = readFileSync(process.env.SOE_ROM)
  const native = readCollisionTables(rom)
  const bytes = (site: number, hex: string) =>
    assert.equal(rom.subarray(site - 0xC00000, site - 0xC00000 + hex.length / 2).toString("hex"), hex)

  test("US map directory and scrolling tables establish six native modes and zero trailing words", () => {
    const counts = Array(6).fill(0)
    for (let id = 0; id < 127; id++) {
      const p = rom.readUIntLE(0x1FFDE7 + id * 4, 3) & 0x3FFFFF
      counts[rom[p + 8]]++
      assert.equal(rom.readUInt32LE(p + 9), 0)
    }
    assert.deepEqual(counts, [118, 1, 6, 0, 1, 1])
    for (const [mode, onLoad, onFrame] of [
      [scrollMode.normal, 0x9A81, 0x9A98],
      [scrollMode.bg1ActorRelativeMosaic, 0x9AAA, 0x9ACF],
      [scrollMode.bg1Parallax, 0x9B3B, 0x9B75],
      [scrollMode.bg2Parallax, 0x9B58, 0x9B8E],
      [scrollMode.scanlineScroll28Columns, 0x9BFF, 0x9C9E],
      [scrollMode.scanlineScroll32Columns, 0x9C33, 0x9D45],
    ]) {
      assert.equal(rom.readUInt16LE(0x108E74 + 2 * mode), onLoad)
      assert.equal(rom.readUInt16LE(0x108E68 + 2 * mode), onFrame)
    }
    bytes(0xD09ECC, "ad840f890040")
    assert.equal(cameraFlag.capYToMenuAnchor, 0x4000)
    bytes(0xCEA0F5, "bf1c007e38e90d008d1706")
    bytes(0xD0904A, "8d840fc8c8")
    bytes(0xCE9834, "a900401c840f")
    bytes(0xCEADAA, "a900401c840f")
    assert.deepEqual(decodeCameraFlags(0xFFFF), {capYToMenuAnchor: true, unknownBits: 0xBFFF})
    assert.deepEqual(decodeCameraFlags(0x8001), {capYToMenuAnchor: false, unknownBits: 0x8001})
  })

  test("shape resolver agrees with execution of the original native decoder", () => {
    // Tiny independent 16-bit interpreter restricted to the original routine's
    // opcodes. Exercise all shape, actor group and level/motion combinations.
    function execute(word: number, actor: number, levelWord: number) {
      let pc = 0x109DE8, a = 0, x = 0, zero = false, carry = false
      const set = (v: number) => { a = v & 0xFFFF; zero = a === 0 }
      const imm = () => { const v = rom.readUInt16LE(pc); pc += 2; return v }
      for (let steps = 0; steps < 40; steps++) {
        const op = rom[pc++]
        switch (op) {
          case 0xA5: {
            const dp = rom[pc++]
            set(dp === 0x50 ? word : dp === 0x4C ? actor : levelWord)
            break
          }
          case 0x89: zero = (a & imm()) === 0; break
          case 0x49: set(a ^ imm()); break
          case 0x45: assert.equal(rom[pc++], 0x44); set(a ^ levelWord); break
          case 0xC9: { const v = imm(); zero = a === v; carry = a >= v; break }
          case 0x38: carry = true; break
          case 0xE5: {
            assert.equal(rom[pc++], 0x44)
            const value: number = a - levelWord - (carry ? 0 : 1)
            carry = value >= 0; set(value); break
          }
          case 0x29: set(a & imm()); break
          case 0x0A: carry = !!(a & 0x8000); set(a << 1); break
          case 0xAA: x = a; break
          case 0xBF: {
            const addr = rom.readUIntLE(pc, 3); pc += 3
            set(rom.readUInt16LE((addr & 0x3FFFFF) + x)); break
          }
          case 0x7B: set(0); break
          case 0xA9: set(imm()); break
          case 0xF0: case 0xD0: case 0x90: case 0xB0: case 0x80: {
            const rel = rom.readInt8(pc++)
            if (op === 0x80 || (op === 0xF0 && zero) || (op === 0xD0 && !zero) ||
              (op === 0x90 && !carry) || (op === 0xB0 && carry)) pc += rel
            break
          }
          case 0x6B: return a
          default: throw Error("Unexpected opcode " + op.toString(16))
        }
      }
      throw Error("Native decoder did not return")
    }
    for (let group = 0; group < 16; group++)
      for (let flags = 0; flags < 16; flags++)
        for (let motion = 0; motion < 2; motion++)
          for (let nibble = 0; nibble < 16; nibble++)
            for (const actor of [npc, boy, dog, 0x5000])
              for (let levelWord = 0; levelWord <= 0x70; levelWord += 0x10) {
                const word = (group << 8) | (flags << 4) | (motion << 13) | nibble
                assert.equal(blockingShape(word, {actor, levelWord}, native), execute(word, actor, levelWord))
              }
  })

  test("native profile directories select bounds from the 22-byte collision rows", () => {
    bytes(0xD095D3, "7dd597")
    bytes(0xD095E4, "7df597")
    bytes(0xD09609, "7dd597")
    bytes(0xD0961D, "7df597")
    assert.equal(native.profiles.length, 16)
    assert.ok(native.profiles.every(p => p.from.length === 22 && p.to.length === 22))
    assert.deepEqual(native.terrainShapes, Array(16).fill(0))
    assert.deepEqual(native.profiles[4], native.profiles[0])
    assert.deepEqual(native.profiles[11], native.profiles[0])
    const context = {actor: boy, levelWord: 0}
    const grid = {width: 4, height: 4, wordAt: (col: number, row: number) => col === 1 && row === 1 ? 15 : 0}
    // Solid tile brushes the 7-pixel-wide half-foot on each side.
    assert.equal(probeMapShape(grid, 14, 24, context, native).pass, false)
    assert.equal(probeMapShape(grid, 39, 24, context, native).pass, true)
    assert.equal(probeMapShape(grid, 24, 24, context, native).pass, false)
    assert.equal(probeMapShape({...grid, wordAt: () => 0}, 24, 24, context, native).pass, true)
  })
}
