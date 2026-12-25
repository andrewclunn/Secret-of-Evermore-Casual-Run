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

  test("every populated F7 offset from $04EF has a matching dialogue pointer", () => {
    const pointers = new Set(modules(base).filter(m => m.name.startsWith("dialogue/bank-"))
      .flatMap(m => m.patches.map(p => p.address - 0xD1D000)))
    const later = table.filter(p => p.address >= 0xF774EF)
    assert.equal(later.length, 2174)
    for (const p of later) assert.ok(pointers.has(p.address - 0xF77000))
  })
}
