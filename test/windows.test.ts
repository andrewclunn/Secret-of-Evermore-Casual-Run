import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import modules from "../baserom/index.ts"
import { build, link } from "../src/rom.ts"
import inlineWindows from "../baserom/dialogue/inline-windows.ts"
import checks from "../baserom/dialogue/window-checks.ts"
import fragments from "../baserom/dialogue/window-fragments.ts"
import handler from "../baserom/dialogue/window-handler.ts"
import table from "../baserom/expansion/stride-F7.ts"
import { legacyClass, legacyLayouts, windowRecord, windowFlags } from "../baserom/dialogue/window-record.ts"

test("old presentation classes retain the documented four geometries and comparison boundaries", () => {
  assert.deepEqual(Object.values(legacyClass), [1, 2, 3, 4])
  assert.deepEqual(Object.values(legacyLayouts).map(l => [l.inline, l.x, l.y, l.width, l.height, l.flags]), [
    [0xD29E22, 10, 10, 20, 8, 0],
    [0xD29E36, 2, 2, 20, 8, 0],
    [0xD29E18, 6, 21, 20, 6, 1],
    [0xD29E2C, 4, 10, 24, 6, 1],
  ])
  for (const layout of Object.values(legacyLayouts)) {
    const inline = inlineWindows.find(p => p.address === layout.inline)!
    const comparison = checks.find(p => p.address === layout.comparison)!
    assert.deepEqual(inline.data, [layout.opcode, 0, layout.x, layout.y, layout.width, layout.height, 0, 0x4D, 0x4D, 0x4D])
    for (const [i, value, field] of [
      [0, layout.x, windowRecord.x], [1, layout.y, windowRecord.y],
      [2, layout.width, windowRecord.width], [3, layout.height, windowRecord.height],
      [4, layout.flags, windowRecord.flags],
    ]) {
      const word = windowRecord.first + field
      assert.deepEqual(comparison.data.slice(i * 8, i * 8 + 6), [0xAD, word & 255, word >> 8, 0xC9, value, 0])
    }
    assert.equal(comparison.data.length, layout.comparison === 0xF769DB ? 38 : 48)
  }
  const byOperand = new Map(table.map(p => [p.address - 0xF77000, p.data[0]]))
  assert.equal(byOperand.get(0x04EF), legacyClass.centerNarration)
  assert.equal(byOperand.get(0x0501), legacyClass.upperLeftSpeaker) // historical TEXT 427 correction
  const ids = Buffer.from(fragments.find(p => p.address === 0xF7EAAA)!.data)
  for (let i = 0; i < ids.length; i += 2) assert.equal(byOperand.get(ids.readUInt16LE(i)), legacyClass.upperLeftSpeaker)
})

test("table-driven style resolver ends before the preserved older theme bridge tail", () => {
  const current = handler.find(p => p.address === 0xF7EA00)!
  assert.equal(current.address + current.data.length, 0xF7EA52)
  assert.equal(current.data.at(-1), 0x6B)
  assert.deepEqual(handler[0].data, [0x22, 0xA8, 0xEB, 0xF7, 0xEA, 0xEA, 0xEA])
  // Independently recovered from the v1.33 historical Theme Batch 1 source.
  const tail = fragments.filter(p => p.address >= 0xF7EA52 && p.address < 0xF7EAAA).flatMap(p => p.data)
  assert.equal(Buffer.from(tail).toString("hex"),
    "7ea90e008f170b7e803ea934198f150b7ea914008f170b7e802ea9a4198f150b7ea90c008f170b7e801ea9a4198f150b7ea910008f170b7e800ea9a4198f150b7ea914008f170b7e2216ac8caf150b7e992600ab7afa286b")
})

test("native VM window fields, flag lifecycle and old display hook removal are verified in the US ROM",
  { skip: !process.env.SOE_ROM }, () => {
    const base = readFileSync(process.env.SOE_ROM!)
    const bytes = (rom: Buffer, address: number, expected: string) => {
      const start = address - 0xC00000
      assert.equal(rom.subarray(start, start + expected.length / 2).toString("hex"), expected)
    }
    const word = (address: number) => base.readUInt16LE(address - 0xC00000)
    const entry = (opcode: number) => word(0xCCE8BD + opcode * 2)
    assert.deepEqual([0x44, 0x45, 0x46, 0x47].map(entry), Array(4).fill(0xD890))
    assert.deepEqual([0x50, 0x51, 0x52, 0x54, 0x55].map(entry), [0xD9FD, 0xDA0A, 0xD99E, 0xD97C, 0xD988])
    bytes(base, 0xCCD967, "a78229ff0009002c8d0242e682a94d03186d164260")
    for (const [address, field] of [
      [0xCCD8A6, windowRecord.x], [0xCCD8B0, windowRecord.y], [0xCCD8BA, windowRecord.width],
      [0xCCD8C4, windowRecord.height], [0xCCD8CA, windowRecord.pixelHeight],
    ]) {
      assert.equal(base[address - 0xC00000], 0x99)
      assert.equal(word(address + 1), field)
    }
    assert.equal(word(0xCCD8DE), windowFlags.borderless)
    bytes(base, 0xCCACC0, "0200192a00992a00") // set active flag on open
    bytes(base, 0xCCAF1C, "7b992a006b") // clear flags on full erase
    bytes(base, 0xCCD991, "22e5ad8c5a225dc58c7aab3860")

    const rom = build(base, link(modules(base)))
    for (const address of [0xCCD9FD, 0xCCDA0A, 0xCCD99E]) bytes(rom, address, "8bf48080abab")
    bytes(rom, 0xF76900, "22e5ad8c5a225dc58c7a22f6ad8c6b")
    bytes(rom, 0xF76A01, "00".repeat(10)) // no restored return on incomplete retired comparison
    // The former reader used BF 00 70 F7; none of the exact base pointers
    // remain in the current ROM. This is a bounded check, not a reachability proof.
    for (const bank of [0xF7, 0x77]) assert.equal(rom.indexOf(Buffer.from([0, 0x70, bank])), -1)
  })
