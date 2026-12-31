import test from "node:test"
import assert from "node:assert/strict"
import { op, routine } from "../src/cpu.ts"
import menu from "../baserom/controls/menu-input.ts"
import polling from "../baserom/controls/multiplayer.ts"
import { readFileSync } from "node:fs"
import { pointer } from "../src/event.ts"
import rings from "../baserom/controls/rings.ts"
import { shortcutPad1Override } from "../baserom/controls/state.ts"
import actors, { leaderScriptExceptions } from "../baserom/controls/actor-selection.ts"

test("long relative operands use the PC after the operand and stay in bank", () => {
  assert.deepEqual(routine(0xF08000, 0xF08006, [
    "back", ["BRL", "end"], ["PER", "back"], "end",
  ]).data, [0x82, 3, 0, 0x62, 0xFA, 0xFF])
  assert.throws(() => op(0xF08000, "BRL", 0xF18000), /Cross-bank/)
  assert.throws(() => op(0xF08000, "PER", 0xF18000), /Cross-bank/)
})

test("polling retains both long exits and the pad 1 bypass", () => {
  const gate = polling.find(p => p.address === 0xF0008D)!
  assert.deepEqual(gate.data.slice(0x11, 0x17), [0x82, 0xF2, 0, 0x82, 0x85, 0])
  assert.deepEqual(gate.data.slice(0x20, 0x23), [0x80, 0x37, 0xEA])
})

test("both actor requests resume at the carry test after the stacked return", () => {
  for (const site of [0xF00500, 0xF00540]) {
    const { data } = actors.find(p => p.address === site)!
    assert.deepEqual(data.slice(13, 22), [0xD0, 13, 0x4B, 0x62, 6, 0, 0xF4, 0x8E, 0xB0])
    assert.equal(data[19 + data[17] + 1], 0x90)
    assert.equal(data[15 + data[14]], 0x5C)
  }
})

// Execute only the 16-bit menu read paths, starting at their local JSR targets.
// Distinct button words make both the selected pad and the OR path observable.
const bank = Buffer.alloc(65536)
for (const p of menu) bank.set(p.data, p.address & 0xFFFF)
function read(entry: number, assignment: number, actor: number, override = 0) {
  const words = new Map([
    [0xF2, assignment], [0xF6, 0x8000], [0xFA, 0x0080], [shortcutPad1Override, override],
    [0x05A7, actor], [0xEC, actor], [0x4C, actor],
  ])
  let pc = entry, a = 0, zero = false
  function word() { const v = bank.readUInt16LE(pc); pc += 2; return v }
  function load(address: number) {
    const value = words.get(address)
    assert.notEqual(value, undefined)
    return value!
  }
  for (let i = 0; i < 32; i++) {
    const code = bank[pc++]
    switch (code) {
      case 0xA5: a = load(bank[pc++]); zero = a === 0; break
      case 0xAD: a = load(word()); zero = a === 0; break
      case 0x89: zero = (a & word()) === 0; break
      case 0xC9: zero = a === word(); break
      case 0x05: a |= load(bank[pc++]); zero = a === 0; break
      case 0x4C: pc = word(); break
      case 0x80: case 0xF0: case 0xD0: {
        const offset = bank.readInt8(pc++)
        if (code === 0x80 || (code === 0xF0) === zero) pc += offset
        break
      }
      case 0x60: return a
      default: throw Error("Unexpected menu opcode at $" + (pc - 1).toString(16))
    }
  }
  throw Error("Menu reader did not return")
}

test("menu, event and script readers respect swapped roles and the $32F0 override", () => {
  const boy = 0x4E89, dog = 0x4F37
  for (const entry of [0x0939, 0x0965, 0x098B]) {
    assert.equal(read(entry, 0x19, boy), 0x8000)
    assert.equal(read(entry, 0x19, dog), 0x0080)
    assert.equal(read(entry, 0x26, dog), 0x8000)
    assert.equal(read(entry, 0x26, boy), 0x0080)
    assert.equal(read(entry, 0x26, boy, 1), 0x8000)
    assert.equal(read(entry, 0x11, dog), 0x8000)
    assert.equal(read(entry, 0x28, boy), 0x0080)
  }
  assert.equal(read(0x097A, 0x19, dog), 0x8080)
  assert.equal(read(0x097A, 0x11, boy), 0x8000)
})

test("ring shortcuts set and clear the same override checked by menu reads", () => {
  const data = (site: number) => Buffer.from(rings.find(p => p.address === site)!.data)
  const address = [shortcutPad1Override & 0xFF, shortcutPad1Override >>> 8]
  for (const site of [0xF50000, 0xF50100])
    assert.ok(data(site).includes(Buffer.from([0x9C, ...address])))
  assert.ok(data(0xF50200).includes(Buffer.from([0xA9, 1, 0, 0x8D, ...address])))
  assert.deepEqual([...bank.subarray(0x0328, 0x032B)], [0xAD, ...address])
})

test("leader exception comparisons keep the original low-word-only instruction sequence", () => {
  const data = actors.find(p => p.address === 0xF00790)!.data
  assert.deepEqual(data, [0xA5, 0x82, 0xC9, 0x6C, 0xEC, 0xF0, 23,
    0xC9, 0xA8, 0xED, 0xF0, 18, 0xC9, 0xF0, 0xC4, 0xF0, 13,
    0xC9, 0x81, 0xC8, 0xF0, 8, 0xC9, 0xC7, 0xC2, 0xF0, 3,
    0xC9, 0x8F, 0xC0, 0x60])
})

test("leader exceptions belong to the native step scripts after Dog disable", {skip: !process.env.SOE_ROM}, () => {
  const base = readFileSync(process.env.SOE_ROM!)
  const dir = 0x128000 + base.readUInt16LE(0x128000)
  const calls = [[0xDAC461, 0xDAC4A9], [0xD7C7FF, 0xD7C83E],
    [0xD7C23D, 0xD7C280], [0xD7C005, 0xD7C048]]
  for (const [i, {map, trigger, entry, next}] of leaderScriptExceptions.entries()) {
    assert.deepEqual([...base.subarray(dir + trigger, dir + trigger + 3)], pointer(entry))
    const header = base.readUIntLE(0x1FFDE7 + map * 4, 3) & 0x3FFFFF
    const end = header + 15 + base.readUInt16LE(header + 13)
    const steps = []
    for (let p = header + 15; p < end; p += 6) steps.push(base.readUInt16LE(p + 4))
    assert.ok(steps.includes(trigger))
    assert.equal(base[next - 0xC00000 - 1], 0xBE)
    if (i < 2) {
      assert.equal(base[next - 0xC00000], 0x6C)
    } else {
      assert.equal(base[next - 0xC00000 - 2], 0xBC)
      assert.equal(base[next - 0xC00000], 0x9D)
      for (const caller of calls[i - 2]) {
        const p = caller - 0xC00000
        assert.equal(base[p], 0xAF)
        assert.deepEqual([...base.subarray(p + 10, p + 13)], pointer(next - 2))
      }
    }
  }
})
