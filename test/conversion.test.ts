import assert from "node:assert/strict"
import test from "node:test"
import { message } from "../src/text.ts"
import { mapRecord } from "../src/maps.ts"
import { byteEquals, changeMap, when } from "../src/event.ts"
import { thresholds } from "../baserom/progression/experience.ts"
import routes from "../baserom/pyramid/transitions.ts"
import rewards from "../baserom/events/rewards.ts"

test("a shorter message clears its tail, retains its ID and stays in its half-bank", () => {
  const [pointer, slot] = message(0x04EF, 0xF80000, 4, "Hi")
  assert.deepEqual(pointer, { address: 0xD1D4EF, data: [0, 0, 0x1C] })
  assert.deepEqual(slot.data, [72, 105, 0, 0, 0])
  assert.throws(() => message(0, 0xF80000, 1, "Hi"))
  assert.throws(() => message(0, 0xF80000, 3, "A\0B"))
  assert.throws(() => message(0, 0xF87FFF, 1, "A"))
})

test("map IDs select four-byte slots, trigger lists use byte lengths", () => {
  const [pointer, record] = mapRecord(0x55, 0xF01000, Array(13).fill(0), [[1,2,3,4,0xDC8]], [], 23)
  assert.deepEqual(pointer, {address: 0xDFFF3B, data: [0, 0x10, 0xF0]})
  assert.deepEqual(record.data.slice(13), [6,0,1,2,3,4,0xC8,0x0D,0,0])
  assert.throws(() => mapRecord(0, 0xF01000, Array(13).fill(0), [], [], 23))
})

test("EXP tables use cumulative 24-bit entries and reject missing or repeated levels", () => {
  const levels = Array.from({ length: 99 }, (_, i) => i * 65537)
  assert.deepEqual(thresholds(0xCC8BD0, levels).data.slice(3,6), [1,0,1])
  assert.throws(() => thresholds(0xCC8BD0, levels.slice(1)))
  levels[5] = levels[4]
  assert.throws(() => thresholds(0xCC8BD0, levels))
})

test("event branch sizes include jumps over alternate paths", () => {
  assert.deepEqual(when([0xD7], [1,2], [3]), [9,0xD7,5,0,1,2,4,1,0,3])
  assert.deepEqual(byteEquals(0x2357, 2), [7,255,0,0x29,0x32,0xA2])
  assert.throws(() => changeMap(1, 256, 0))
})

test("all Pyramid triggers point at a guarded route and skip to their reunion path", () => {
  const slots = routes.filter(p => p.address >>> 16 === 0xD2)
  assert.equal(slots.length, 13)
  for (const slot of slots) {
    const packed = Buffer.from(slot.data).readUIntLE(0, 3)
    const cpu = 0xD28000 + ((packed >>> 15) << 16) + (packed & 0x7FFF)
    const script = Buffer.from(routes.find(p => p.address === cpu)!.data)
    const after = 6 + script.readUInt16LE(4)
    assert.equal(script.readUInt16LE(2), 0x45E)
    assert.equal(script.readUInt16LE(8), 0x0F42)
    assert.equal(script[12], slot.address >= 0xD29B0C ? 0x51 : 0x50)
    assert.equal(script[after-1], 0)
    assert.ok([0xBD, 0xA3, 0x09].includes(script[after]))
  }
})

test("already-owned rewards branch directly to the return opcode", () => {
  for (const address of [0xFCD000, 0xFCD080]) {
    const code = Buffer.from(rewards.find(p => p.address === address)!.data)
    assert.equal(7 + code.readUInt16LE(5), code.length - 1)
    assert.equal(code.at(-1), 0)
  }
})
