import test from "node:test"
import assert from "node:assert/strict"
import { encodeGrid, matches } from "../src/maps.ts"
import * as pyramid from "../baserom/maps/pyramid.ts"
import * as market from "../baserom/maps/market.ts"
import * as castle from "../baserom/maps/white-castle.ts"
import characters, { character } from "../baserom/combat/characters.ts"
import { readFileSync } from "node:fs"
import windows, { openBox, styles } from "../baserom/dialogue/windows.ts"
import timeline from "../baserom/events/timeline.ts"

test("mode zero stores decoded size, row-major offsets and the next block at exact boundaries", () => {
  for (const [map, first, next] of [
    [castle, 0xFF31B0, 0xFF77B0],
    [pyramid, 0xF014BF, 0xF0592F],
    [market, 0xFC0452, 0xFC20D2],
  ] as const) {
    const {address, data} = encodeGrid(map.grid)
    const bytes = Buffer.from(data)
    assert.equal(address + 5, first)
    assert.equal(address + 2 + bytes.readUInt16LE(0), next)
    assert.equal(bytes[2], 0)
    assert.equal(bytes.readUInt16LE(3), next - first)
    assert.equal(bytes.readUInt16LE(5), next - first)
    assert.equal(address + data.length, map.grid.end)
  }
})

test("an edit can reuse a record without changing its other references", () => {
  const {grid} = pyramid
  const rows = grid.rows.map(row => row.slice())
  rows[61][25] = 1
  const edited = Buffer.from(encodeGrid({...grid, rows}).data)
  assert.equal(edited.readUInt16LE(0xF04E21 - grid.address), 0x4478)
  assert.equal(grid.rows[61][25], 729)
  rows[61][25] = 1074
  assert.throws(() => encodeGrid({...grid, rows}), /Unknown map record/)
  assert.throws(() => encodeGrid({...grid, rows: []}), /dimensions/)
  assert.throws(() => encodeGrid({...grid, end: grid.end + 1}), /boundary/)
})

test("trigger probes use the header origin and exclude the far edges", () => {
  const { grid, steps, actions } = pyramid
  assert.deepEqual(matches(grid, steps, 25, 61), [0x0D98])
  assert.deepEqual(matches(grid, steps, 26, 61), [0x0D98])
  assert.ok(!matches(grid, steps, 27, 61).includes(0x0D98))
  assert.ok(!matches(grid, steps, 25, 62).includes(0x0D98))
  assert.deepEqual(matches(grid, actions, 85, 36), [0x0E37])
  assert.deepEqual(matches(market.grid, market.steps, 6, 43), [0x014A])
  assert.deepEqual(matches(castle.grid, castle.steps, 104, 9), [0x149A])
})

test("character edits preserve unrelated fields and respect native widths", () => {
  assert.deepEqual(character(0x33, {hp: 300, exp: 65536}), [
    {address: 0xCEC545, data: [44, 1]},
    {address: 0xCEC559, data: [0, 0, 1, 0]},
  ])
  assert.throws(() => character(142, {money: 1}))
  assert.throws(() => character(0, {prizeChance: 256}))
})

test("Skelesnail retains its native name pointer and modified rewards", () => {
  const record = 0xCEB678 + 74 * 0x62
  assert.ok(!characters.some(p => p.address < record + 3 && p.address + p.data.length > record))
  assert.deepEqual(characters.filter(p => p.address >= record && p.address < record + 74), [
    { address: record + 0x23, data: [15, 0, 0, 0] },
    { address: record + 0x27, data: [24, 0] },
  ])
  if (process.env.SOE_ROM) {
    const base = readFileSync(process.env.SOE_ROM)
    const pointer = base.readUIntLE(record - 0xC00000, 3)
    assert.equal(pointer, 0xC46F7A)
    const name = pointer - 0xC00000
    assert.equal(base.toString("ascii", name, base.indexOf(0, name)), "Skelesnail")
  }
})

test("all 23 global window slots keep their canonical pointers and selectors", () => {
  assert.equal(styles.length, 21)
  for (let i = 0; i < 23; i++) {
    const address = 0xF7E900 + i * 10
    const entry = windows.find(p => p.address === 0xD29911 + i * 3)!
    const target = Buffer.from(entry.data).readUIntLE(0, 3)
    assert.equal(0x928000 + ((target >>> 15) << 16) + (target & 0x7FFF), address)
    const script = windows.find(p => p.address === address)!
    assert.equal(script.data.length, 10)
    assert.equal(script.data[9], 0)
  }
  assert.throws(() => openBox(0x99, 2, 26, 7))
})

test("the two timeline scripts preserve opposite $046B values and distinct store widths", () => {
  const fc = timeline.find(p => p.address === 0xFC801E)!
  const fd = timeline.find(p => p.address === 0xFD8000)!
  assert.deepEqual(fc.data.slice(40, 46), [12, 0x6B, 4, 0xB0, 0x18, 0xFD])
  assert.deepEqual(fd.data.slice(40, 46), [12, 0x6B, 4, 0xB1, 0x14, 0xFD])
})
