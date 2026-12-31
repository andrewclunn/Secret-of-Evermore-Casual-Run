import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import modules from "../baserom/index.ts"
import { build, link } from "../src/rom.ts"
import { nativeSave, savedActorArrays, savedActorWords, savedBlocks, savedFields, savedNames, savedDmaOffset, saveChecksum, inspectSram, ingredientInventory, tradeGoodsInventory, countedItems, attackSkill } from "../src/sram.ts"

test("four slots, complete payload and persistent event boundary", () => {
  assert.deepEqual(nativeSave.slotOffsets, [2, 0x333, 0x664, 0x995])
  assert.equal(nativeSave.slotOffsets[3] + nativeSave.slotSize, 0xCC6)
  let offset: number = savedBlocks[0].offset
  for (const block of savedBlocks) {
    assert.equal(block.offset, offset)
    assert.equal(savedDmaOffset(block.wram), offset)
    assert.equal(savedDmaOffset(block.wram + block.length - 1), offset + block.length - 1)
    offset += block.length
  }
  assert.equal(offset, nativeSave.slotSize)
  assert.equal(savedDmaOffset(0x7E0ADB), savedFields.map)
  assert.equal(savedDmaOffset(0x7E2363), savedFields.dogForm)
  assert.equal(savedDmaOffset(0x7E0ABA), savedFields.weapon)
  assert.equal(savedDmaOffset(0x7E22E9), 0x288)
  for (const addr of [0x7E22EA, 0x7E22EC, 0x7E22EE, 0x7E22F1, 0x7E22F2])
    assert.equal(savedDmaOffset(addr), undefined)
  assert.equal(savedDmaOffset(0x7E22FF), 0x289)
})

test("inventory and progression DB fields map into the six saved DMA regions", () => {
  const f = savedFields
  for (const [addr, offset] of [
    [0x0ABE, f.dogCollarRecord], [0x0AC0, f.bodyArmorRecord], [0x0AC2, f.helmetRecord],
    [0x0AC4, f.armwearRecord], [0x0AD2, f.equippedAlchemy], [0x0ADD, f.weaponSkill],
    [0x0B07, f.dogAttackSkill], [0x2F52, f.formulaProgress], [0x2F98, f.formulaLevel],
    [0x2FDE, f.ingredientUse], [0x2258, f.formulaFlags], [0x22DA, f.weaponFlags],
    [0x22FF, f.ingredients], [0x2315, f.consumables], [0x231D, f.armor],
    [0x2345, f.ammo], [0x2513, f.marketTimerStart], [0x2515, f.marketTimeStage],
    [0x2517, f.marketTradeGoods],
  ]) assert.equal(savedDmaOffset(0x7E0000 + addr), offset)
  assert.equal(ingredientInventory.length, 22)
  assert.equal(ingredientInventory[5].prizeId, 0x0206)
  assert.equal(ingredientInventory[6].prizeId, 0x0205)
  for (const row of [...ingredientInventory, ...tradeGoodsInventory]) {
    assert.equal(savedDmaOffset(row.wram), row.offset)
  }
  assert.deepEqual(tradeGoodsInventory.map(g => g.offset), Array.from({length: 13}, (_, i) => 0x315 + 2 * i))
  assert.equal(countedItems.length, 51)
  assert.equal(countedItems.at(-1)?.offset, 0x2D1)
  assert.deepEqual(attackSkill(0x02FF), {level: 2, rawProgress: 255, progressPercent: 99})
})

test("read-only inspection distinguishes counts, learned/owned bits and full-width progress", () => {
  const sram = Buffer.alloc(nativeSave.size)
  const slot = sram.subarray(2, 2 + nativeSave.slotSize)
  const f = savedFields
  slot.writeUInt16LE(0x3B8E, f.helmetRecord)
  slot.writeUInt16LE(0x02FF, f.weaponSkill + 0x18)
  slot[f.weaponFlags + 1] = 0x30
  slot.writeUInt16LE(0x0180, f.dogAttackSkill)
  slot[f.formulaFlags + 2] = 0x20 // Levitate ($2A)
  slot.writeUInt16LE(0x1234, f.formulaProgress + 0x2A) // retain both bytes
  slot.writeUInt16LE(5, f.formulaLevel + 0x2A)
  slot.fill(0xFF, f.equippedAlchemy, f.equippedAlchemy + 9)
  slot[f.equippedAlchemy + 8] = 0x2A
  slot[f.ingredients + 5] = 10
  slot[f.ingredients + 6] = 20
  slot[f.ingredientUse + 5] = 0xAB
  slot[f.armor + 39] = 6
  slot[f.ammo + 2] = 99
  slot.writeUInt16LE(0x0104, f.marketTradeGoods)
  slot.writeUInt16LE(7, f.marketTradeGoods + 2)
  slot.writeUInt16LE(0x1234, f.marketTimerStart)
  slot.writeUInt16LE(12, f.marketTimeStage)
  slot.writeUInt16LE(saveChecksum(slot))
  const original = Buffer.from(sram)
  const result = inspectSram(sram).slots[0]
  assert.ok("weapons" in result)
  assert.equal(result.equippedArmorRecordOffsets?.helmet, 0x3B8E)
  assert.deepEqual(result.weapons?.filter(w => w.owned).map(w => w.id), [0x18, 0x1A])
  assert.deepEqual(result.weapons?.find(w => w.id === 0x18)?.skill, {level: 2, rawProgress: 255, progressPercent: 99})
  assert.equal(result.weapons?.at(-1)?.skill, null)
  assert.equal(result.dogAttackSkill?.progressPercent, 50)
  assert.deepEqual(result.alchemy?.filter(a => a.learned).map(a => a.id), [0x2A])
  assert.equal(result.alchemy?.[21].progress, 0x1234)
  assert.equal(result.alchemy?.[21].level, 5)
  assert.deepEqual(result.equippedAlchemy, [null, null, null, null, null, null, null, null, 0x2A])
  assert.deepEqual(result.ingredients?.[5], {name: "mushroom", prizeId: 0x0206, quantity: 10, useCounter: 0xAB})
  assert.equal(result.ingredients?.[6].quantity, 20)
  assert.equal(result.items?.[47].quantity, 6)
  assert.equal(result.items?.at(-1)?.quantity, 99)
  assert.equal(result.tradeGoods?.[0].quantity, 0x0104) // not an 8-bit counter
  assert.equal(result.tradeGoods?.[1].quantity, 7)
  assert.equal(result.marketTimerStart, 0x1234)
  assert.equal(result.marketTimeStage, 12)
  assert.deepEqual(sram, original)
})

test("US save checksum vectors and read-only slot inspection", () => {
  assert.equal(saveChecksum(Buffer.alloc(nativeSave.slotSize)), 0xC10F)
  assert.equal(saveChecksum(Buffer.alloc(nativeSave.slotSize, 0xFF)), 0x4110)
  assert.equal(saveChecksum(Buffer.alloc(nativeSave.slotSize, 0x55)), 0x00BA)
  assert.equal(saveChecksum(Buffer.from(Array.from({length: nativeSave.slotSize}, (_, i) => i & 0xFF))), 0x0B30)
  assert.throws(() => saveChecksum(Buffer.alloc(816)))
  assert.throws(() => inspectSram(Buffer.alloc(8193)))
  const sram = Buffer.alloc(nativeSave.size)
  sram[1] = 4
  const slot = sram.subarray(nativeSave.slotOffsets[2], nativeSave.slotOffsets[2] + nativeSave.slotSize)
  slot.write("Test location", savedNames.locationLabel, "ascii")
  slot.write("Boy", savedNames.boyName, "ascii")
  slot.write("Dog", savedNames.dogName, "ascii")
  slot.writeUInt16LE(0x48, savedFields.map)
  slot.writeUInt16LE(0x1A, savedFields.weapon)
  slot.writeUInt16LE(6, savedFields.dogForm)
  slot.writeUInt16LE(90, savedFields.boyHp)
  slot.writeUInt16LE(100, savedFields.boyMaxHp)
  slot.writeUInt16LE(9, savedFields.boyLevel)
  slot.writeUIntLE(0xFEDC, savedFields.boyExperience, 3)
  slot.writeUIntLE(0x123456, savedFields.jewels, 3)
  const checksum = saveChecksum(slot)
  slot.writeUInt16LE(checksum)
  assert.equal(saveChecksum(slot), checksum) // checksum excludes its own word
  const original = Buffer.from(sram)
  const info = inspectSram(sram)
  assert.equal(info.lastSelector, 4)
  assert.deepEqual(info.slots.map(s => s.checksumValid), [false, false, true, false])
  const third = info.slots[2]
  assert.ok("map" in third)
  assert.equal(third.map, 0x48)
  assert.equal(third.locationLabel, "Test location")
  assert.deepEqual(third.boy, { name: "Boy", hp: 90, maxHp: 100, level: 9, experience: 0xFEDC })
  assert.equal(third.money?.jewels, 0x123456)
  assert.deepEqual(sram, original)
  // Change last payload byte (not just the first or middle).
  slot[slot.length - 1] ^= 1
  assert.equal(inspectSram(sram).slots[2].checksumValid, false)
  assert.ok(!("map" in inspectSram(sram).slots[2]))
})

if (process.env.SOE_ROM) {
  const base = readFileSync(process.env.SOE_ROM)
  const slice = (rom: Buffer, address: number, length: number) => rom.subarray(address - 0xC00000, address - 0xC00000 + length)
  const hex = (rom: Buffer, address: number, expected: string) =>
    assert.equal(slice(rom, address, expected.length / 2).toString("hex"), expected)
  const word = (n: number) => Buffer.from([n & 0xFF, (n >>> 8) & 0xFF])
  const bytes = (...parts: (number | Buffer)[]) => Buffer.concat(parts.map(p => typeof p === "number" ? Buffer.from([p]) : p))

  test("native slots, save event and all six bidirectional DMA regions survive the build", () => {
    const rom = build(base, link(modules(base)))
    for (const image of [base, rom]) {
      assert.equal(slice(image, 0xC0FFD8, 1)[0], 3) // SRAM size header = 2^(3+10)
      assert.deepEqual(slice(image, nativeSave.slotDirectory, 8), Buffer.concat(nativeSave.slotOffsets.map(o => word(0x6000 + o))))
      hex(image, 0xCDB469, "a02f032278b48da62e9d0000")
      hex(image, 0xCDC914, "ae370be8e8a02f038bf43030abab2278b48dabae370bdf000030")
      hex(image, 0xCDC936, "ad330b0ac91000f0108d330bad370b186931038d370b")
      hex(image, 0xCCDB99, "8ddb0a")
      hex(image, 0xD08F63, "addb0a0a0aaabfe7fd9f")
      hex(image, 0xCDB4E1, "af63237e8f43247eadba0a8f41247e")
    }
    // Native event VM loads the display pointer and passes it to save-slot UI.
    hex(base, nativeSave.saveEvent + 0x1E, "a782e682e6822233cd8c9c0601a90f808d830b2203d3")
    hex(base, 0xD2C7D0, "0908f1012930a204008cf40200")
    hex(base, 0xD2C7DD, "0908f1012931a204008cf70200")
    for (const image of [base, rom]) for (const block of savedBlocks) {
      for (const [start, direction] of [[block.write, 0x80], [block.restore, 0]] as const) {
        const code = slice(image, start, 0x31)
        assert.notEqual(code.indexOf(bytes(0x69, word(block.offset), 0x8D, 0x12, 0x43)), -1)
        assert.notEqual(code.indexOf(bytes(0xA0, word(block.length), 0x8C, 0x15, 0x43)), -1)
        assert.ok([0x8D, 0x8C].some(op => code.indexOf(bytes(word(block.wram), op, 0x81, 0x21)) !== -1))
        assert.notEqual(code.indexOf(bytes(0xA9, direction, 0x8D, 0x10, 0x43)), -1)
        assert.notEqual(code.indexOf(bytes(0xA9, 0x30, 0x8D, 0x14, 0x43)), -1)
        assert.notEqual(code.indexOf(bytes(0xA9, 0x80, 0x8D, 0x11, 0x43)), -1)
        assert.notEqual(code.indexOf(bytes(0xA9, block.wram < 0x7E2000 ? 0 : 0x7E, 0x8D, 0x83, 0x21)), -1)
      }
    }
  })

  test("native prize branches and ingredient menus verify each inventory index", () => {
    const readWord = (site: number) => slice(base, site, 2).readUInt16LE(0)
    const verifyPrize = (site: number, id: number, offset: number, span: number) => {
      const code = slice(base, site, span)
      // IF the prize word $2391 equals this native ID, followed by a
      // one-byte VM store into $2258 + operand. Check the precise address
      // inside the bounded branch rather than searching an entire bank.
      assert.deepEqual(code.subarray(0, 9), bytes(0x09, 0x08, word(0x0139), 0x29, 0x04, word(id), 0xA2))
      const ram = 0x22FF + offset - savedFields.ingredients
      assert.notEqual(code.indexOf(bytes(0x14, word(ram - 0x2258))), -1)
    }
    let site = 0xD2A76E
    // Original branch order is descending except 5/6 and 0/1.
    for (const id of [...Array.from({length: 15}, (_, i) => 0x215 - i), 0x205, 0x206,
      0x204, 0x203, 0x202, 0x200, 0x201]) {
      const row = ingredientInventory.find(r => r.prizeId === id)!
      const span = id === 0x205 ? 46 : 47
      verifyPrize(site, id, row.offset, span)
      const selector = readWord(0xC45B10 + row.index * 2)
      const record = 0xCE0000 + readWord(0xCE8000 + selector)
      assert.equal(readWord(record + 6), row.index)
      site += span
    }
    assert.equal(site, 0xD2AB77)
    // Eight consumables and forty armor counters. Native armor branch $0424
    // is repeated; do not shift the subsequent inventory addresses.
    site = 0xD2A5E1
    for (const item of countedItems.filter(i => i.kind === "consumable")) {
      const span = item.prizeId === 0x0807 ? 48 : 46
      verifyPrize(site, item.prizeId!, item.offset, span)
      site += span
    }
    assert.equal(site, 0xD2A753)
    site = 0xD2AB92
    for (const item of countedItems.filter(i => i.kind === "armor")) {
      verifyPrize(site, item.prizeId!, item.offset, 34)
      site += 34
      if (item.prizeId === 0x0424) {
        verifyPrize(site, item.prizeId, item.offset, 34)
        site += 34
      }
    }
    assert.equal(site, 0xD2B104)
    hex(base, 0xD08326, "bd452329ff00d005a9ee3e800be2203a9d4523")
  })

  test("native progress stores, ingredient usage and market word stride support inspector", () => {
    hex(base, 0xCF973E, "aeba0ae01a00f01d")
    hex(base, 0xCF9746, "bddd0ac9000310158512c90002b0021a1a1a1a9ddd0a45122900ff")
    hex(base, 0xCF97C0, "ad070bc90003103885121a1a8d070b")
    hex(base, 0xCD8C7D, "addf0a29ff000900648d02428000eaad1642eb29ff00")
    hex(base, 0xCD8C37, "afda227e890200")
    hex(base, 0xD1CC15, "a20800e220a9ff9dd20aca10f8c2206b")
    hex(base, 0xD1CC25, "85124a4a4aaabf58227e")
    hex(base, 0xD1CC90, "8612a20800e220bdd20a3007ca10f8c220386ba5129dd20a")
    hex(base, 0xD1CD45, "bf982f7edaaabf9c5bc429ff00fa187f522f7ec96400")
    hex(base, 0xD1CD8D, "bd982f1ac90a00f0339d982f")
    // The native named-but-unused formula slot is Laser. Check the name
    // pointer, not a generalized assumption about the formula's availability.
    const laserPointer = slice(base, 0xC45D31, 2).readUInt16LE()
    assert.equal(slice(base, 0xC40000 + laserPointer, 6).toString("ascii"), "Laser\0")
    hex(base, 0xD1CDE4, "851218e22079de2f99de2fc220bfff227e38e5129fff227e")
    hex(base, 0xD1CE11, "851218e22079de2f99de2fc220bfff227e38e5129fff227e")
    hex(base, 0xCCC423, "a21800bd17251865128512caca10f4")
    hex(base, 0xD6AA0E, "1cc70209c70229319b")
    hex(base, 0xD8C0FA, "1cd70209d70229319a")
    hex(base, 0xD6B6C2, "1cbb02d8")
    hex(base, 0xD2CC6C, "09582909bb021b2904100e9e05001cbd02bf00")
  })

  test("native actor-word transfers and both array-copy loops match mapping", () => {
    hex(base, nativeSave.writeRoutine, "8bf43030abab")
    hex(base, nativeSave.restoreRoutine, "8bf43030abab")
    let write = 0xCDB21F, restore = 0xCDB543
    for (const [offset, wram] of savedActorWords) {
      // Check saved-slot indexed offsets and the native WRAM operand encodings.
      const a = slice(base, write, 1)[0], b = slice(base, restore + 3, 1)[0]
      assert.ok(a === 0xAF || a === 0xAD)
      assert.ok(b === 0x8F || b === 0x8D)
      // A long operand is bank $7E. An absolute high address is bank $30,
      // not the similarly numbered WRAM location.
      assert.equal(wram >>> 16, a === 0xAF || (wram & 0xFFFF) < 0x2000 ? 0x7E : 0x30)
      assert.equal(a === 0xAF, b === 0x8F)
      const load = bytes(a, word(wram), ...(a === 0xAF ? [0x7E] : []), 0x9D, word(offset))
      const store = bytes(0xBD, word(offset), b, word(wram), ...(b === 0x8F ? [0x7E] : []))
      assert.deepEqual(slice(base, write, load.length), load)
      assert.deepEqual(slice(base, restore, store.length), store)
      write += load.length
      restore += store.length
    }
    assert.equal(write, 0xCDB323)
    assert.equal(restore, 0xCDB647)
    for (const array of savedActorArrays) {
      const load = bytes(0xBF, word(array.wram), 0x7E, 0x99, word(array.offset))
      const restore = bytes(0xB9, word(array.offset), 0x9F, word(array.wram), 0x7E)
      assert.notEqual(slice(base, 0xCDB328, 0x17).indexOf(load), -1)
      assert.notEqual(slice(base, 0xCDB64B, 0x17).indexOf(restore), -1)
    }
  })

  // Minimal execution of the actual 65816 checksum routine, not the JS formula.
  // This isolates the accumulator width/carry behavior and final payload byte.
  test("checksum matches execution of the clean US native instruction loop", () => {
    const code = slice(base, nativeSave.checksumRoutine, 26)
    function cpu(slot: Buffer) {
      let A = 0, X = 2, Y = slot.length - 2, pc = 0, carry = 0, wide = true
      let steps = 0
      const add = () => {
        assert.equal(wide, false)
        const low = (A & 255) + slot[X] + carry
        A = (A & 0xFF00) | (low & 255)
        carry = low >>> 8
      }
      const relative = () => { const offset = code.readInt8(pc++); pc += offset }
      while (++steps < 20000) {
        switch (code[pc++]) {
          case 0xA9: assert.equal(wide, true); A = code.readUInt16LE(pc); pc += 2; break
          case 0xE2: assert.equal(code[pc++], 0x20); wide = false; break
          case 0xC2: assert.equal(code[pc++], 0x20); wide = true; break
          case 0x18: carry = 0; break
          case 0x7D: assert.equal(code.readUInt16LE(pc), 0); pc += 2; add(); break
          case 0x88: Y--; break
          case 0xF0: if (Y === 0) relative(); else pc++; break
          case 0xE8: X++; break
          case 0x0A: assert.equal(wide, true); carry = A >>> 15; A = (A << 1) & 0xFFFF; break
          case 0x80: relative(); break
          case 0x6B: assert.equal(X, slot.length - 1); assert.equal(Y, 0); assert.equal(wide, true); return A
          default: throw Error("Unexpected checksum opcode")
        }
      }
      throw Error("Checksum CPU did not return")
    }
    for (const slot of [
      Buffer.alloc(nativeSave.slotSize), Buffer.alloc(nativeSave.slotSize, 0xFF),
      Buffer.from(Array.from({ length: nativeSave.slotSize }, (_, i) => i & 255)),
      Buffer.from(Array.from({ length: nativeSave.slotSize }, (_, i) => (i * i * 17 + i * 3) & 255)),
    ]) assert.equal(saveChecksum(slot), cpu(slot))
  })
}
