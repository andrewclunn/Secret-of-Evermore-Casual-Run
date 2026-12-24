import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { packSmall, unpack } from "../src/mode3.ts"
import { call } from "../src/event.ts"
import { usa, digest } from "../src/rom.ts"
import { castleRecords } from "../baserom/maps/data/white-castle-records.ts"
import { tiles } from "../baserom/maps/data/market-records.ts"
import { box } from "../baserom/dialogue/windows.ts"
import { select, replaceInline } from "../baserom/dialogue/sites.ts"

test("VM sites retain the call address, operand width and padding", () => {
  assert.deepEqual(select(box.upper, 0xD49C93), [{address: 0xD49C94, data: [3]}])
  assert.deepEqual(replaceInline(box.lower, 0xD48039),
    [{address: 0xD48039, data: [0xA3, 4, 77, 77, 77, 77]}])
  assert.deepEqual(call(0xF69600, "canonical"), [0x29, 0, 0x16, 0x32])
  assert.deepEqual(call(0xF69600), [0x29, 0, 0x16, 0x12])
})

test("mode 3 reads an MSB-first literal and overlapping dictionary copy", () => {
  // Literal 'A' followed by index 1, length 5.
  const fixture = Buffer.from([7, 0, 3, 6, 0, 0xA0, 0x80, 0x04, 0xC0])
  assert.equal(unpack(fixture).toString(), "AAAAAA")
  const data = Buffer.from("abc".repeat(120) + "def")
  const packed = packSmall(data, 70)
  assert.equal(packed.length, 70)
  assert.deepEqual(unpack(packed), data)
  assert.throws(() => packSmall(data, 10), /exceeds/)
  assert.throws(() => unpack(Buffer.from([4, 0, 3, 1, 0, 0x80])), /Truncated/)
  assert.throws(() => unpack(Buffer.from([6, 0, 3, 2, 0, 0, 4, 0])), /reference/)
})

test("White Castle edits respect the last triple and leave the source intact", () => {
  const base = Buffer.alloc(usa.size)
  const slot = packSmall(Buffer.alloc(2016), 0x485)
  slot.copy(base, 0x1CFAD3)
  const { words, block } = castleRecords(base, new Map([[335, [1, 256, 65535]]]))
  assert.deepEqual(unpack(block), words)
  assert.equal(words.subarray(-6).toString("hex"), "01000001ffff")
  assert.deepEqual(castleRecords(base).block, slot)
  assert.throws(() => castleRecords(base, new Map([[336, [1, 2, 3]]])), /Invalid/)
})

if (process.env.SOE_ROM) test("US mode 3 resources agree with Market and White Castle records", () => {
  const base = readFileSync(process.env.SOE_ROM!)
  assert.equal(digest(base), usa.sha256)
  const market = unpack(base.subarray(0x1FBA22, 0x1FD0CC))
  assert.deepEqual(Array.from({length: market.length / 2}, (_, i) => market.readUInt16LE(i * 2)), tiles.flat())
  const { words } = castleRecords(base)
  assert.equal(words.subarray(87 * 6, 88 * 6).toString("hex"), "2e2c04294a8d")
  const edited = castleRecords(base, new Map([[87, [1, 2, 3]]]))
  words.set([1, 0, 2, 0, 3, 0], 87 * 6)
  assert.deepEqual(unpack(edited.block), words)
})
