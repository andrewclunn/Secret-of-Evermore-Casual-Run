import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { selectSpriteDepth, spriteDepth, spritePartAttributes, spriteSortKey } from "../src/sprite-depth.ts"

test("sprite depth uses actor/cell levels, visibility group and map override", () => {
  assert.equal(selectSpriteDepth(0x0800, 0), null)
  assert.equal(selectSpriteDepth(0x0800, 0, 0x0400, 1), spriteDepth.foreground)
  assert.equal(selectSpriteDepth(0x0800, 0, 0x0400, 0), null)
  assert.equal(selectSpriteDepth(0x0800, 0, 0, 1), null)
  assert.equal(selectSpriteDepth(0x0410, 0), spriteDepth.foreground)
  assert.equal(selectSpriteDepth(0x1410, 0x20), spriteDepth.normal)
  assert.equal(selectSpriteDepth(0x0410, 0x10), spriteDepth.resourcePriority)
  assert.equal(selectSpriteDepth(0x1410, 0x10), spriteDepth.foreground)
  assert.equal(selectSpriteDepth(0x0010, 0x10), spriteDepth.normal)
})

test("sprite attribute mask/base are combined using addition, not OR", () => {
  assert.equal(spritePartAttributes(0xCC20, 0, 0x30), 0x20)
  assert.equal(spritePartAttributes(0xCC30, 0, 0x30), 0x30)
  assert.equal(spritePartAttributes(0xFC20, 0, 0x30), 0x50)
  assert.equal(spritePartAttributes(0xFC20, 0, 0xF0), 0x10) // 8-bit wrap
  assert.equal(spritePartAttributes(0xCC20, 0x0006, 0x01, 1), 0x27)
  assert.equal(spritePartAttributes(0xCC20, 0, 0x02), 0x22)
})

test("sprite sort key includes level, screen Y and the out-of-range sentinel", () => {
  assert.equal(spriteSortKey(0x00, 0), 288)
  assert.equal(spriteSortKey(0x10, 0), 256)
  assert.equal(spriteSortKey(0x20, 0), 224)
  assert.equal(spriteSortKey(0x30, 0), 192)
  assert.equal(spriteSortKey(0, 351), 639)
  assert.equal(spriteSortKey(0, 352), 0)
  assert.equal(spriteSortKey(0, 0xFF60), 128)
  assert.equal(spriteSortKey(0, 0xFF5F), 0)
})

if (process.env.SOE_ROM) {
  const rom = readFileSync(process.env.SOE_ROM)
  const bytes = (site: number, hex: string) =>
    assert.equal(rom.subarray(site - 0xC00000, site - 0xC00000 + hex.length / 2).toString("hex"), hex)

  test("sprite mask selector agrees with native instructions over all collision words and levels", () => {
    // Independent interpreter for the native selector portion. Stop at the
    // store of the selected mask; its early RTL is the hidden-actor path.
    function execute(word: number, level: number, actorFlags: number, override: number) {
      let pc = 0xFC773, a = 0, x = 0, dp12 = 0, zero = false, negative = false
      const flags = (v: number) => { zero = (v & 0xFFFF) === 0; negative = !!(v & 0x8000) }
      const set = (v: number) => { a = v & 0xFFFF; flags(a) }
      const imm = () => { const v = rom.readUInt16LE(pc); pc += 2; return v }
      for (let steps = 0; steps < 40; steps++) {
        if (pc === 0xFC7C4) return a
        const op = rom[pc++]
        switch (op) {
          case 0xB9: {
            const offset = imm()
            assert.ok([0x10, 0x18, 0x3C].includes(offset))
            set(offset === 0x10 ? actorFlags : offset === 0x18 ? level : word)
            break
          }
          case 0xAD: assert.equal(imm(), 0x23C1); set(override); break
          case 0x89: zero = (a & imm()) === 0; break
          case 0x49: set(a ^ imm()); break
          case 0x29: set(a & imm()); break
          case 0xAA: x = a; break
          case 0x8A: set(x); break
          case 0x85: { const dp = rom[pc++]; if (dp === 0x12) dp12 = a; else assert.equal(dp, 8); break }
          case 0xC5: assert.equal(rom[pc++], 0x12); flags(a - dp12); break
          case 0x7B: set(0); break
          case 0x99: assert.equal(imm(), 0x84); break
          case 0xA9: set(imm()); break
          case 0xF0: case 0xD0: case 0x30: case 0x80: {
            const rel = rom.readInt8(pc++)
            if (op === 0x80 || (op === 0xF0 && zero) || (op === 0xD0 && !zero) ||
              (op === 0x30 && negative)) pc += rel
            break
          }
          case 0x6B: return null
          default: throw Error("Unexpected opcode " + op.toString(16))
        }
      }
      throw Error("Native selector did not finish")
    }
    for (let word = 0; word <= 0xFFFF; word++)
      for (let level = 0; level <= 0x30; level += 0x10)
        assert.equal(selectSpriteDepth(word, level), execute(word, level, 0, 0))
    for (const word of [0, 0x0800, 0x0410, 0x1000])
      for (const flags of [0, 0x0400, 0xFFFF])
        for (const override of [0, 1, 0xFFFF])
          assert.equal(selectSpriteDepth(word, 0, flags, override), execute(word, 0, flags, override))
  })

  test("native sprite sort and attribute routines anchor the pure helpers", () => {
    bytes(0xCFC7C4, "8506b90c00d0030900020406")
    bytes(0xCFC805, "4930000a69400065048900fed00a1869800085089984006b")
    bytes(0xC09042, "a9011407")
    bytes(0xC091C7, "a5df25071865069de1ab")
    bytes(0xCFC726, "cdc523300da50629ffcf0930008506")
    bytes(0xD08EE9, "a900208fc5237e7b8fc1237e")
  })
}
