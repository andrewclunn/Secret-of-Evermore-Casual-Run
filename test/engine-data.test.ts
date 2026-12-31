import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { digest, usa } from "../src/rom.ts"
import { bitplanes, packSprite } from "../src/tiles.ts"
import modules from "../baserom/index.ts"
import { portrait, outline } from "../baserom/graphics/portraits-and-palettes.ts"
import icon, { equipmentIcon } from "../baserom/graphics/equipment-icon.ts"
import table, { slots } from "../baserom/expansion/stride-F7.ts"
import power from "../baserom/combat/formula-power.ts"
import hooks from "../baserom/engine/hooks.ts"
import menu from "../baserom/menu/options.ts"
import { inventoryLimit } from "../baserom/events/inventory-limits.ts"
import alchemy from "../baserom/progression/alchemy.ts"
import prompts, { prompt, glyphIds, buttonIds } from "../baserom/menu/prompts.ts"
import fragments from "../baserom/dialogue/window-fragments.ts"

test("ready outline fills exactly 51 transparent pixels and leaves diagonal corners alone", () => {
  const ready = outline(portrait)
  let count = 0
  portrait.forEach((row, y) => [...row].forEach((pixel, x) => {
    if (pixel !== ready[y][x]) {
      assert.equal(pixel, "0")
      assert.equal(ready[y][x], "6")
      count++
    }
  }))
  assert.equal(count, 51)
  assert.deepEqual(outline(["000", "0A0", "000"]), ["060", "6A6", "060"])
  assert.deepEqual(outline(["A00", "000"]), ["A60", "600"])
})

test("sprite masks decode to four 4bpp quadrants without overflowing the next slot", () => {
  const bytes = icon[0].data
  assert.equal(bytes.length, 80)
  const raw = []
  let cursor = 0
  for (let group = 0; group < 8; group++) {
    const mask = bytes[cursor++]
    for (let bit = 0; bit < 8; bit++) {
      if (mask & (1 << bit)) raw.push(0, 0)
      else raw.push(bytes[cursor++], bytes[cursor++])
    }
  }
  assert.equal(cursor, bytes.length)
  assert.deepEqual(raw, [...bitplanes(equipmentIcon)])
  assert.throws(() => packSprite(equipmentIcon, 79), /needs 80 bytes/)
  assert.deepEqual(packSprite(Array(16).fill("0".repeat(16)), 8), Array(8).fill(255))
})

test("F7 ranges retain their gaps, stride and observed value counts", () => {
  const byId = new Map(table.map(p => [p.address - 0xF77000, p.data[0]]))
  assert.equal(byId.size, 2391)
  assert.equal(table.length, byId.size)
  assert.deepEqual([1, 2, 3, 4].map(v => table.filter(p => p.data[0] === v).length), [1292, 777, 317, 5])
  assert.equal(byId.get(0x04EF), 4)
  assert.equal(byId.has(0x04F5), false)
  assert.throws(() => slots(1, [3, 5]), /Invalid F7/)
  assert.throws(() => slots(1, [6, 3]), /Invalid F7/)
})

test("named menu prompts retain native sprite IDs, clipping and draw order", () => {
  const expected = [
    [0xF51220, "070600002f10102703410b1023033f0b101e03390b1019036c0b101403390b100f03440b1100009b07"],
    [0xF51250, "050600002610101e03410b101a03430b1014036f0b100f03390b1100009a07"],
    [0xF51280, "070600003210102a036c0b102503390b1020033f0b101b03380b101603400b1011033f0b1100009a07"],
    [0xF512B0, "050600002610101e03410b101a03430b1014036f0b100f03390b1100009b07"],
  ] as const
  for (const [site, hex] of expected) {
    const code = prompts.find(p => p.address === site)!
    assert.equal(Buffer.from(code.data).toString("hex"), hex)
    assert.equal(code.data.length, 6 + code.data[0] * 5)
    assert.ok(code.data.length <= 48)
  }
  assert.throws(() => prompt(0, 20, "A", "Q", [15]), /Unknown prompt glyph/)
  assert.throws(() => prompt(0, 20, "B", "EXIT", [15]), /mismatched positions/)
})

test("all 43 stored window-fragment IDs have F7 table value 2", () => {
  const raw = Buffer.from(fragments.find(p => p.address === 0xF7EAAA)!.data)
  assert.equal(raw.length, 43 * 2)
  const byId = new Map(table.map(p => [p.address - 0xF77000, p.data[0]]))
  for (let i = 0; i < raw.length; i += 2) assert.equal(byId.get(raw.readUInt16LE(i)), 2)
})

test("shop and alchemy checks retain distinct exits for their upper bounds", () => {
  const shop = menu.find(p => p.address === 0xCE8E98)!
  assert.deepEqual(shop.data.slice(4), [0xC9, inventoryLimit + 1, 0x30, 12])
  const level = alchemy.find(p => p.address === 0xD1CD8D)!
  assert.equal(level.address + 9 + level.data[8], 0xD1CDC6)
  assert.equal(level.data[7], 0xF0)
  assert.deepEqual(power.map(p => [p.address, ...p.data]), [
    [0xC45E75, 61, 0], [0xC45E7B, 32, 0], [0xC45E7D, 32, 0],
  ])
})

if (process.env.SOE_ROM) {
  const base = readFileSync(process.env.SOE_ROM)
  assert.equal(digest(base), usa.sha256)

  test("US sprite directory bounds the Equipment icon and the menu points to its label", () => {
    const pointer = (id: number) => base.readUIntLE(0x2C0000 + id * 3, 3)
    assert.ok(pointer(0x07DF) & 0x800000)
    const address = (id: number) => 0xD90000 + (pointer(id) & 0x7FFFFF)
    assert.equal(address(0x07DF), icon[0].address)
    assert.equal(address(0x07E0), icon[0].address + icon[0].data.length)
    const label = menu.find(p => p.address === 0xCE81BC)!
    const start = 0x40000 + Buffer.from(label.data).readUInt16LE()
    assert.equal(base.toString("ascii", start, base.indexOf(0, start)), "Equipment")
    assert.equal(base.readUInt16LE(0xE81BC), 0x67B3)
  })

  test("US hooks span the entire displaced instructions including padding", () => {
    const originals = [
      "adad05890400", "bfd0c38c8522a9c4008524", "a902008d7410", "a44cb92a00", "b910008db60e",
    ]
    hooks.forEach(({address, data}, i) => {
      const pc = address - usa.start
      assert.equal(base.toString("hex", pc, pc + data.length), originals[i])
      assert.ok(data.slice(4).every(byte => byte === 0xEA))
    })
  })

  test("menu prompt resources match the US sprite directory and renderer", () => {
    const pointer = (directory: number, id: number) => base.readUIntLE(directory - usa.start + id * 3, 3)
    // Uncompressed 8x8 letter resources use the $D10000 base.
    assert.deepEqual(Object.values(glyphIds).map(id => 0xD10000 + pointer(0xD80000, id)),
      [0xD34E56, 0xD34E36, 0xD34D76, 0xD34EB6, 0xD35122, 0xD34D56, 0xD34ED6, 0xD34E76, 0xD35182])
    // The three button resources are compressed 16x16 sprites.
    assert.deepEqual(Object.values(buttonIds).map(id => pointer(0xEC0000, id) & 0x800000), [0x800000, 0x800000, 0x800000])
    assert.deepEqual(Object.values(buttonIds).map(id => 0xD90000 + (pointer(0xEC0000, id) & 0x7FFFFF)),
      [0xE0428A, 0xE0421A, 0xE042FA])
    assert.equal(base.subarray(0xD88D6, 0xD88DA).toString("hex"), "22339080") // native draw JSL
    assert.equal(base.subarray(0xA4FC, 0xA500).toString("hex"), "bf0100d8") // 8x8 directory
    assert.equal(base.subarray(0x9742, 0x9746).toString("hex"), "bf0100ec") // 16x16 directory
  })

  test("every populated F7 offset from $04EF has a matching dialogue pointer", () => {
    const pointers = new Set(modules(base).filter(m => m.name.startsWith("dialogue/bank-"))
      .flatMap(m => m.patches.map(p => p.address - 0xD1D000)))
    const later = table.filter(p => p.address >= 0xF774EF)
    assert.equal(later.length, 2174)
    for (const p of later) assert.ok(pointers.has(p.address - 0xF77000))
    const ids = Buffer.from(fragments.find(p => p.address === 0xF7EAAA)!.data)
    for (let i = 0; i < ids.length; i += 2) assert.ok(pointers.has(ids.readUInt16LE(i)))
  })
}
