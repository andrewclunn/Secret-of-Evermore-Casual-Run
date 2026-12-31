import assert from "node:assert/strict"
import test from "node:test"
import { hook, routine } from "../src/cpu.ts"
import { encodeRewards, goods, rewards, stride, table } from "../baserom/combat/loot.ts"
import pickups from "../baserom/events/pickups.ts"
import rings from "../baserom/controls/rings.ts"
import metroplex from "../baserom/maps/metroplex.ts"
import type { Patch } from "../src/patch.ts"

function bytes(patches: Patch[], address: number) {
  const patch = patches.find(p => p.address === address)
  assert.ok(patch)
  return Buffer.from(patch.data)
}

test("local CPU labels resolve forward, backward and same-bank subroutine targets", () => {
  assert.deepEqual(routine(0xF50000, 0xF50007, [
    "loop", ["JSR", "tail"], ["BNE", "loop"], "tail", ["PLX"], ["RTL"],
  ]).data, [0x20, 5, 0, 0xD0, 0xFB, 0xFA, 0x6B])
  assert.throws(() => routine(0, 2, [["BRA", "missing"]]), /Unknown label/)
  assert.throws(() => routine(0, 1, ["a", "a", ["RTL"]]), /Duplicate/)
  assert.throws(() => routine(0, 2, [["RTL"]]), /boundary/)
  assert.throws(() => hook(0xCDFFFE, 0xF50000, 4), /span/)
})

test("loot table preserves map zero, terminator and distinct reward columns", () => {
  const patch = encodeRewards(rewards)
  assert.equal(patch.address, table)
  assert.equal(patch.data.length, 71 * stride + 2)
  assert.deepEqual(patch.data.slice(0, 8), [0x5C, 0, 5, 0, 1, 2, 0x32, 1])
  assert.equal(rewards.filter(([map]) => map === 0).length, 1)
  assert.deepEqual(patch.data.slice(-2), [255, 255])
  assert.throws(() => encodeRewards([rewards[0], rewards[0]]), /duplicate/)
  assert.throws(() => encodeRewards([[128, 1, "water", "rice"]]), /Invalid/)
  assert.throws(() => encodeRewards([[0, 65536, "water", "rice"]]), /fit/)
})

test("each trade good branches to its own counter, success flag and display ID", () => {
  const awards = bytes(pickups, 0xF19000)
  const messages = bytes(pickups, 0xF19200)
  let a = 0
  let m = 0
  for (const [id, counter, display] of Object.values(goods)) {
    assert.equal(awards.readUInt16LE(a + 6), id)
    assert.equal(awards.readUInt16LE(a + 13) + 0x2258, counter)
    assert.equal(awards.readUInt16LE(a + 22) + 0x2258, counter)
    const full = a + 21 + awards.readUInt16LE(a + 19)
    assert.deepEqual([...awards.subarray(full, full + 5)], [0x0C, 0x90, 4, 0xB1, 0])
    assert.equal(messages.readUInt16LE(m + 6), id)
    assert.equal(messages.readUInt16LE(m + 12), display)
    a += 11 + awards.readUInt16LE(a + 9)
    m += 11 + messages.readUInt16LE(m + 9)
  }
  assert.deepEqual([...awards.subarray(a)], [0])
  assert.deepEqual([...messages.subarray(m)], [0x52, 0x1B, 0, 0])
})

test("successful hidden pickups skip failure-only object state update (#7)", () => {
  const code = bytes(pickups, 0xF98000)
  // Keep both enhancements: extra ingredient and one sniff experience command.
  assert.deepEqual([...code.subarray(0x1D, 0x23)], [0x18, 0x09, 0x02, 0xB1, 0xA3, 0x3E])
  assert.deepEqual([...code.subarray(0x40, 0x42)], [0x30, 0xFE])
  // A failed award enters script $41 and resets the object state.
  assert.deepEqual([...code.subarray(0x23, 0x27)], [0x09, 0x85, 0x90, 0x04])
  const failure = 0x29 + code.readUInt16LE(0x27)
  assert.equal(failure, 0x45)
  assert.deepEqual([...code.subarray(failure, failure + 7)], [0xA3, 0x41, 0x5C, 0x88, 0x3D, 0x01, 0xB0])
  // Success jumps past both; both branches restore Boy control and clear bonus.
  assert.equal(code[0x42], 0x04)
  const join = 0x45 + code.readUInt16LE(0x43)
  assert.equal(join, failure + 7)
  assert.deepEqual([...code.subarray(join)], [0xBD, 0x18, 0x09, 0x02, 0xB0, 0x00])
})

test("both controllers use the same ring order with separate input words", () => {
  for (const [entry, mask, input] of [[0xF50000, 1, 0x104], [0xF50100, 2, 0xFE]]) {
    const code = bytes(rings, entry)
    assert.equal(code.readUInt16LE(3), mask)
    for (const [offset, button, ring] of [[10, 0x1000, 0], [33, 0x40, 8], [56, 0x4000, 2]]) {
      assert.equal(code.readUInt16LE(offset + 1), button)
      assert.equal(code.readUInt16LE(offset + 4), input)
      assert.equal(code.readUInt16LE(offset + 12), ring)
    }
  }
})

test("Metroplex current and forward probes share the rectangle scan", () => {
  const first = bytes(metroplex, 0xF5A000)
  const second = bytes(metroplex, 0xF5A0F4)
  assert.deepEqual(first.subarray(0x6E, 0xF0), second.subarray(0x3E, 0xC0))
  assert.equal(first.readUIntLE(0xF1, 3), 0xF5A0F4)
})
