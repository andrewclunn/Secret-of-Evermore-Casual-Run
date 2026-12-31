import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { digest, usa } from "../src/rom.ts"
import { call, pointer, spawnNpc } from "../src/event.ts"
import { type Patch } from "../src/patch.ts"
import prices, { amuletPrice, stock, shopItems } from "../baserom/events/prices.ts"
import { amuletOffers, nativeAmuletOffers } from "../baserom/dialogue/native-offers.ts"
import bankF7 from "../baserom/dialogue/bank-F7.ts"
import nativeScenes, { npc } from "../baserom/events/native-scenes.ts"
import limits from "../baserom/events/inventory-limits.ts"
import mansion from "../baserom/events/mansion-exterior.ts"
import windows from "../baserom/dialogue/windows.ts"
import saves from "../baserom/events/save-points.ts"

function at(patches: Patch[], site: number) {
  const patch = patches.find(p => p.address === site)
  assert.ok(patch, site.toString(16))
  return Buffer.from(patch.data)
}

test("the monk checks and deducts the same price and both skips rejoin native code", () => {
  const check = at(prices, 0xD5C0D9)
  const debit = at(prices, 0xD5C0F7)
  assert.equal(check.readUIntLE(4, 3), 500)
  assert.deepEqual(check.subarray(1, 7), debit.subarray(1))
  assert.equal(0xD5C0D9 + check.length + check.readInt16LE(7), 0xD5C16F)
  const sale = at(prices, 0xD5E8A1)
  assert.equal(0xD5E8B2 + sale.readInt16LE(15), 0xD5E8C6)
  assert.equal(sale[12], 100)
})

test("the native and relocated amulet offer text share the transaction price", () => {
  for (const {id, price} of amuletOffers) {
    const changes = nativeAmuletOffers(amuletPrice)
    assert.deepEqual([...at(changes, price)], [0x43, 0x35])
    assert.deepEqual([...at(changes, price + 3)], [0x30, 0, 0xC0, 0xDB, 0x8E, 0x0F, 0, 0, 0, 0])
    const pointer = at(bankF7, 0xD1D000 + id).readUIntLE(0, 3)
    const text = at(bankF7, 0xC00000 + (pointer & 0x7FFF) + ((pointer & 0x7F8000) << 1))
    assert.ok(text.includes(Buffer.from(String(amuletPrice) + " Jewels")))
    assert.deepEqual([...at(nativeAmuletOffers(751), price)], [0x43, 0x37, 0x35])
    assert.equal(at(nativeAmuletOffers(751), price + 3)[0], 0x31)
  }
  assert.throws(() => nativeAmuletOffers(1000), /three-digit/)
})

test("the mansion sequence rejoins at the original position write", () => {
  const scene = at(mansion, 0xD2EF99)
  assert.equal(0xD2EF99 + scene.length, 0xD2F022)
  assert.ok(scene.includes(Buffer.from([0xA3, 0x18, 0x51, 0x58, 5, 0x51, 0x5B, 5, 0x55])))
})

test("each relocated dialogue entry has one padded native caller", () => {
  const entries = windows.filter(p => p.address >= 0xF7FB00 && p.address <= 0xF7FCA2)
  assert.equal(entries.length, 31)
  for (const { address, data } of entries) {
    const callers = windows.filter(p => p.address < 0xE00000 &&
      call(address).every((v, i) => p.data[i] === v))
    assert.equal(callers.length, 1)
    assert.ok(callers[0].data.slice(4).every(v => v === 0x4D))
    assert.equal(data.length, address < 0xF7FB1A ? 13 : 14)
    assert.equal(data.at(-1), 0)
  }
})

test("canonical NPC directory entries have no call opcode", () => {
  assert.deepEqual(pointer(0xF69500), [0, 0x15, 0x12])
  assert.deepEqual([...at(saves, 0xD28E25)], [0, 0x15, 0x32])
})

if (process.env.SOE_ROM) {
  const base = readFileSync(process.env.SOE_ROM)
  assert.equal(digest(base), usa.sha256)
  test("native amulet text pointers and compressed price tokens match the US ROM", () => {
    for (const {id, text, price} of amuletOffers) {
      const pointer = base.readUIntLE(0x11D000 + id, 3)
      assert.equal(pointer & 0x800000, 0x800000)
      assert.equal(0xC00000 + (pointer & 0x7FFF) + ((pointer & 0x7F8000) << 1), text)
      const original = base.subarray(price - usa.start, price - usa.start + 13)
      assert.equal(original.toString("hex"), "4231301f4330303000c0db8e0f")
      const result = Buffer.from(original)
      for (const patch of nativeAmuletOffers(amuletPrice).filter(p => p.address >= price && p.address < price + 13))
        result.set(patch.data, patch.address - price)
      assert.equal(result.toString("hex"), "4335303000c0db8e0f00000000")
    }
    const dictionaryOffset = 0x11F7D5 + base.readUInt16LE(0x11F46C + 2 * 0xDB)
    assert.equal(base.toString("ascii", dictionaryOffset, dictionaryOffset + 7), "Jewels\0")
  })
  test("all nine inventory comparisons change only the compact limit", () => {
    assert.equal(limits.length, 9)
    for (const {address, data} of limits) {
      const original = base.subarray(address - usa.start, address - usa.start + data.length)
      const differences = data.flatMap((v, i) => v === original[i] ? [] : [[original[i], v]])
      assert.deepEqual(differences, [[0x36, 0x39]])
    }
  })
  test("NPC spawn IDs resolve to native character records and unchanged coordinates", () => {
    for (const [id, record, label] of [
      [npc.oldWoman, 0xCEB87E, "Old woman"],
      [npc.skelesnail, 0xCED2CC, "Skelesnail"],
      [npc.legendaryViking, 0xCEC04C, "Legendary Viking"],
    ] as const) {
      assert.equal(0xCE0000 + base.readUInt16LE(0xEB55A + id * 2), record)
      const name = base.readUIntLE(record - usa.start, 3) - usa.start
      assert.equal(base.toString("ascii", name, base.indexOf(0, name)), label)
    }
    assert.deepEqual([...base.subarray(0x13AD75, 0x13AD79)], spawnNpc(npc.skelesnail, 0x1B, 0x71))
    assert.deepEqual([...at(nativeScenes, 0xD3AD75)], [0x4D, 0x4D, 0x4D, 0x4D])
    assert.deepEqual([...base.subarray(0x14E267, 0x14E26B)], spawnNpc(npc.oldWoman, 0x33, 0x11))
    assert.deepEqual([...at(nativeScenes, 0xD4E267)], spawnNpc(npc.legendaryViking, 0x33, 0x11))
  })
  test("shop operands translate through native directories to equipment and ingredient names", () => {
    const name = (offset: number) => base.toString("ascii", offset, base.indexOf(0, offset))
    for (const [item, selector, label] of [
      [shopItems.dragonsClaw, 0x42, "Dragon's Claw"],
      [shopItems.shiningArmor, 0x12, "Shining Armor"],
      [shopItems.knightsHelm, 0x2A, "Knight's Helm"],
      [shopItems.virtualVest, 0x18, "Virtual Vest"],
      [shopItems.brainstorm, 0x30, "Brainstorm"],
      [shopItems.virtualGlove, 0x48, "Virtual Glove"],
    ] as const) {
      assert.equal(base[0xCE311 + item], selector)
      const record = 0x40000 + base.readUInt16LE(0x43894 + selector)
      assert.equal(name(0x40000 + base.readUInt16LE(record + 4)), label)
    }
    const selector = base[0xCE311 + shopItems.feather]
    assert.equal(selector, 0x0C)
    const object = base.readUInt16LE(0x45B10 + selector * 2)
    assert.equal(object, 0x0126)
    const record = 0xE0000 + base.readUInt16LE(0xE8000 + object)
    assert.equal(record, 0xE83B4)
    assert.equal(name(0x40000 + base.readUInt16LE(record)), "Feather")
  })
  test("shop item operands keep their US width and only the price changes", () => {
    assert.equal(stock.length, 8)
    for (const [site, , price] of stock) {
      const data = at(prices, site)
      const start = site - usa.start
      assert.deepEqual(data.subarray(0, -2), base.subarray(start, start + data.length - 2))
      assert.equal(data.readUInt16LE(data.length - 2), price)
    }
  })
}
