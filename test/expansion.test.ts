import test from "node:test"
import assert from "node:assert/strict"
import { branch, call, delay, setFlag } from "../src/event.ts"
import type { Patch } from "../src/patch.ts"
import { tile } from "../src/tiles.ts"
import restart, { clearedWords } from "../baserom/events/new-game-plus.ts"
import doors, { reset } from "../baserom/pyramid/doors.ts"
import saves from "../baserom/events/save-points.ts"
import shop from "../baserom/events/bead-shop.ts"
import alchemy, { families, formulas } from "../baserom/progression/alchemy.ts"
import tiles from "../baserom/graphics/tiles.ts"

function bytes(list: Patch[], address: number) {
  const patch = list.find(row => row.address === address)
  assert.ok(patch)
  return Buffer.from(patch.data)
}

test("signed event jumps and frame counts retain their operand widths", () => {
  assert.deepEqual(branch(0xFA8420, 0xFA8023), [4, 0, 0xFC])
  assert.throws(() => branch(0xFA8000, 0xFB8000), /range/)
  assert.throws(() => branch(0xFA0000, 0xFAFFFF), /range/)
  assert.deepEqual(delay(255), [0xA7, 255])
  assert.deepEqual(delay(300), [0xA8, 44, 1])
  assert.throws(() => delay(-1), /fit/)
})

test("both restart paths reset Pyramid latches and converge at the same cleanup", () => {
  assert.equal(clearedWords.length, 78)
  assert.ok(!clearedWords.includes(0x22DA))
  const first = bytes(restart, 0xFA8046)
  const second = bytes(restart, 0xFA8500)
  for (const [base, data] of [[0xFA8046, first], [0xFA8500, second]] as const) {
    assert.deepEqual([...data.subarray(0x15C, 0x160)], call(reset))
    assert.deepEqual([...data.subarray(0x174, 0x178)], setFlag(0x48C, data === first))
    assert.equal(base + data.length + data.readInt16LE(data.length - 2), 0xFA81FC)
  }
  assert.deepEqual(first.subarray(0, 0x177), second.subarray(0, 0x177))
  assert.deepEqual(first.subarray(0x178, -3), second.subarray(0x178, -3))
  assert.deepEqual([...bytes(doors, reset)], [
    ...call(0xFC8000), ...[0x444, 0x445, 0x446, 0x447].flatMap(id => setFlag(id, false)), 0,
  ])
})

test("bead purchase checks funds, capacity and cancellation before payment", () => {
  const data = bytes(shop, 0xFB801F)
  const target = (pc: number) => pc + 2 + data.readInt16LE(pc - 0xFB801F)
  assert.equal(target(0xFB8030), 0xFB8074)
  assert.equal(target(0xFB8038), 0xFB806B)
  assert.equal(target(0xFB8045), 0xFB8060)
  assert.equal(data[0x37 - 0x1F], 75)
  assert.equal(data.readUIntLE(0x4D - 0x1F, 3), 75)
})

test("declining rest reaches the save offer and accepting heals both actors", () => {
  const data = bytes(saves, 0xF69200)
  const next = 15 + data.readInt16LE(13)
  assert.deepEqual([...data.subarray(next, next + 7)], [0x18, 0xF1, 1, 0xB1, 0x51, 0x35, 0x1C])
  assert.deepEqual([...data.subarray(0x67, 0x71)], [0x95, 0xD0, 0x84, 231, 3, 0x95, 0xD1, 0x84, 231, 3])
})

test("alchemy uses distinct phase bits and keeps the unnamed slot at $28", () => {
  assert.equal(formulas.length, 35)
  assert.equal(new Set(families.map(([, bit]) => bit)).size, 6)
  const tags = bytes(alchemy, 0xC57530)
  assert.equal(tags.readUInt16LE(0x28), 0)
  assert.equal(tags.readUInt16LE(0), 0xA200)
  assert.equal(tags.readUInt16LE(0x44), 0xA300)
  assert.equal(bytes(alchemy, 0xF60000).length, 0x9F)
})

test("16×16 graphics use four quadrants, paired bitplanes and 24-bit pointers", () => {
  const rows = Array<string>(16).fill("0".repeat(16))
  rows[0] = "1000000200000004"
  rows[15] = "800000000000000F"
  const [pointer, payload] = tile(0x16BD, 0xFE4200, rows)
  assert.deepEqual(pointer, { address: 0xEE4437, data: [0, 0x42, 0xFE] })
  const expected = Buffer.alloc(129)
  expected[0] = 63
  expected[1] = expected[96] = 128
  for (const i of [2, 49, 111, 112, 127, 128]) expected[i] = 1
  assert.deepEqual(Buffer.from(payload.data), expected)
  assert.equal(bytes(tiles, 0xFE4000).length, 129)
  assert.throws(() => tile(1, 0xFE4000, rows.slice(1)), /16 rows/)
})
