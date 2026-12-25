import test from "node:test"
import assert from "node:assert/strict"
import { op, routine } from "../src/cpu.ts"
import menu from "../baserom/controls/menu-input.ts"
import polling from "../baserom/controls/multiplayer.ts"
import actors from "../baserom/controls/actor-selection.ts"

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
    [0xF2, assignment], [0xF6, 0x8000], [0xFA, 0x0080], [0x32F0, override],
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
