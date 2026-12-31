import { ingredients, goods } from "../baserom/combat/loot.ts"
import { weapons, helmets, armwear } from "../baserom/combat/equipment.ts"
import { formulas } from "../baserom/progression/alchemy.ts"

// Native US SRAM, separate from the cartridge ROM address space.
// See docs/mappings.md#native-sram-save-slots. No ROM writes depend on this map.
export const nativeSave = {
  sramStart: 0x306000, size: 0x2000, slotSize: 0x331,
  slotDirectory: 0xC4599A, slotOffsets: [0x002, 0x333, 0x664, 0x995],
  lastSelectionOffset: 1, slotSelector: 0x0B3B, validSlotMask: 0x0B39,
  writeRoutine: 0xCDB1D2, restoreRoutine: 0xCDB4FA,
  checksumRoutine: 0xCDB478, validateRoutine: 0xCDC905,
  saveSpotRam: 0x2449, saveGlobalScript: 0x4F, saveEvent: 0xCCE39A,
} as const

// Fixed-size DMA blocks, all transferred in both directions. Addresses in the
// low 8 KiB are WRAM mirrors; these entries give the canonical WRAM address.
export const savedBlocks = [
  { offset: 0x0F0, length: 0x65, wram: 0x7E0ABA, write: 0xCDB341, restore: 0xCDB6A1, name: "Equipment, money, map and weapon progress" },
  { offset: 0x155, length: 0xA2, wram: 0x7E2F52, write: 0xCDB372, restore: 0xCDB6D5, name: "Alchemy progress, levels and ingredient-use counters" },
  { offset: 0x1F7, length: 0x92, wram: 0x7E2258, write: 0xCDB3A3, restore: 0xCDB705, name: "Persistent event flags" },
  { offset: 0x289, length: 0x5C, wram: 0x7E22FF, write: 0xCDB3D4, restore: 0xCDB736, name: "Ingredient and inventory state" },
  { offset: 0x2E5, length: 0x2C, wram: 0x7E2361, write: 0xCDB405, restore: 0xCDB767, name: "Persistent scene words (including Dog form)" },
  { offset: 0x311, length: 0x20, wram: 0x7E2513, write: 0xCDB436, restore: 0xCDB798, name: "Market state and 16-bit trade-good counts" },
] as const

export const savedNames = {
  locationLabel: 0x002, boyName: 0x026, dogName: 0x04A,
  // Name copies are NUL-terminated, not transfers of this full allocation.
  allocation: 0x24, nameLength: 0x22, boyWram: 0x7E2210, dogWram: 0x7E2234,
} as const

// Explicit native 16-bit copies. The CPU selects DB=$30. Preserve the actual
// bank for absolute $4Fxx operands (not a confirmed WRAM mirror). Long $7E
// operands and the low WRAM mirrors are unambiguous.
// The XP word pairs overlap by one byte;
// each pair collectively saves a 24-bit experience value.
export const savedActorWords = [
  [0x06E, 0x7E4EB3], [0x088, 0x7E4F23], [0x08A, 0x7E4F25], [0x08C, 0x7E4F27],
  [0x08E, 0x7E0A35], [0x090, 0x7E0A3F], [0x092, 0x7E0A41], [0x094, 0x7E0A43],
  [0x096, 0x7E0A45], [0x098, 0x7E0A47], [0x09A, 0x7E0A49], [0x09B, 0x7E0A4A],
  [0x09D, 0x7E0A50], [0x09F, 0x7E0A52], [0x0A1, 0x304F29], [0x0A3, 0x304F2B],
  [0x0A5, 0x304F2D], [0x0A7, 0x304F2F], [0x0A9, 0x304F31], [0x0AB, 0x304F33],
  [0x0AD, 0x304F35],
  [0x0AF, 0x7E4F61], [0x0C9, 0x7E4FD1], [0x0CB, 0x7E4FD3], [0x0CD, 0x7E4FD5],
  [0x0CF, 0x7E0A7F], [0x0D1, 0x7E0A89], [0x0D3, 0x7E0A8B], [0x0D5, 0x7E0A8D],
  [0x0D7, 0x7E0A8F], [0x0D9, 0x7E0A91], [0x0DB, 0x7E0A93], [0x0DC, 0x7E0A94],
  [0x0DE, 0x7E0A9A], [0x0E0, 0x7E0A9C], [0x0E2, 0x304FD7], [0x0E4, 0x304FD9],
  [0x0E6, 0x304FDB], [0x0E8, 0x304FDD], [0x0EA, 0x304FDF], [0x0EC, 0x304FE1],
  [0x0EE, 0x304FE3],
] as const
export const savedActorArrays = [
  { offset: 0x070, wram: 0x7E4ECF, words: 12 },
  { offset: 0x0B1, wram: 0x7E4F7D, words: 12 },
] as const

export function savedDmaOffset(wram: number) {
  const block = savedBlocks.find(b => wram >= b.wram && wram < b.wram + b.length)
  return block ? block.offset + wram - block.wram : undefined
}

export const savedFields = {
  boyHp: 0x06E, boyMaxHp: 0x08E, boyExperience: 0x09A, boyLevel: 0x09D,
  dogHp: 0x0AF, dogMaxHp: 0x0CF, dogExperience: 0x0DB, dogLevel: 0x0DE,
  weapon: 0x0F0, talons: 0x0FC, jewels: 0x0FF, goldCoins: 0x102, credits: 0x105,
  map: 0x111, dogForm: 0x2E7,
  dogCollarRecord: 0x0F4, bodyArmorRecord: 0x0F6, helmetRecord: 0x0F8, armwearRecord: 0x0FA,
  equippedAlchemy: 0x108, weaponSkill: 0x113, dogAttackSkill: 0x13D,
  formulaProgress: 0x155, formulaLevel: 0x19B, ingredientUse: 0x1E1,
  formulaFlags: 0x1F7, weaponFlags: 0x279,
  ingredients: 0x289, consumables: 0x29F, armor: 0x2A7,
  ammo: 0x2CF, marketTimerStart: 0x311, marketTimeStage: 0x313, marketTradeGoods: 0x315,
} as const

// Prize IDs and storage indices are separate namespaces: the native award
// branches specifically swap the $0205/$0206 indices.
export const ingredientInventory = Object.entries(ingredients).map(([name, prizeId]) => {
  const index = prizeId === ingredients.mudPepper ? 6 : prizeId === ingredients.mushroom ? 5 : prizeId - 0x0200
  return { name, prizeId, index, wram: 0x7E22FF + index, offset: savedFields.ingredients + index }
}).sort((a, b) => a.index - b.index)

export const tradeGoodsInventory = [
  ...Object.entries(goods).map(([name, [prizeId, ram]]) =>
    ({name, prizeId, wram: 0x7E0000 + ram, offset: savedFields.marketTradeGoods + ram - 0x2517})),
  // Native market menu loops through 13 words ($2517–$252F).
  {name: "exhibitionTicket", prizeId: null, wram: 0x7E252F, offset: 0x32D},
]

const consumableNames = ["Petal", "Nectar", "Honey", "Dog Biscuit", "Wings", "Essence", "Pixie Dust", "Call Bead"]
const armorNames = [
  "Grass Vest", "Shell Plate", "Dino Skin", "Bronze Armor", "Stone Vest", "Centurion Cape",
  "Silver Mail", "Gold Plated Vest", "Shining Armor", "Magna Mail", "Titanium Vest", "Virtual Vest",
  "Grass Hat", "Shell Hat", ...helmets.map(([name]) => name),
  "Vine Bracelet", "Mammoth Guard", ...armwear.map(([name]) => name),
  "Leather Collar", "Spiky Collar", "Defender Collar", "Spot's Collar",
]
export const countedItems = [
  ...consumableNames.map((name, index) => ({name, kind: "consumable", prizeId: 0x0800 + index, offset: savedFields.consumables + index})),
  ...armorNames.map((name, index) => ({name, kind: "armor", prizeId: 0x0401 + index, offset: savedFields.armor + index})),
  ...["Thunder Ball", "Particle Bomb", "Cryo-Blast"].map((name, index) =>
    ({name, kind: "ammunition", prizeId: null, offset: savedFields.ammo + index})),
]

function owns(slot: Buffer, offset: number, bit: number) {
  return !!(slot[offset + (bit >>> 3)] & (1 << (bit & 7)))
}

// Native weapon attack level lives in the high byte, raw progress in the
// low byte. The native status formatter multiplies the low byte by 100 and
// takes the high product byte (floor(raw * 100 / 256)).
export function attackSkill(word: number) {
  return {level: word >>> 8, rawProgress: word & 0xFF, progressPercent: ((word & 0xFF) * 100) >>> 8}
}

function inspectProgress(slot: Buffer) {
  const f = savedFields
  const word = (offset: number) => slot.readUInt16LE(offset)
  return {
    equippedArmorRecordOffsets: {
      dogCollar: word(f.dogCollarRecord), body: word(f.bodyArmorRecord),
      helmet: word(f.helmetRecord), armwear: word(f.armwearRecord),
    },
    weapons: [
      ...weapons.map(([id, name]) => ({
        id, name, owned: owns(slot, f.weaponFlags, id >>> 1), skill: attackSkill(word(f.weaponSkill + id)),
      })),
      // Bazooka ownership is shared by ammo types; native XP writer skips $1A.
      { id: 0x1A, name: "Bazooka", owned: owns(slot, f.weaponFlags, 13), skill: null },
    ],
    dogAttackSkill: attackSkill(word(f.dogAttackSkill)),
    alchemy: formulas.map(([name], index) => ({
      id: index * 2, name, learned: owns(slot, f.formulaFlags, index),
      progress: word(f.formulaProgress + index * 2), level: word(f.formulaLevel + index * 2),
    })),
    equippedAlchemy: Array.from(slot.subarray(f.equippedAlchemy, f.equippedAlchemy + 9), id => id === 0xFF ? null : id),
    ingredients: ingredientInventory.map(({name, prizeId, index, offset}) => ({
      name, prizeId, quantity: slot[offset], useCounter: slot[f.ingredientUse + index],
    })),
    items: countedItems.map(({name, kind, prizeId, offset}) => ({name, kind, prizeId, quantity: slot[offset]})),
    tradeGoods: tradeGoodsInventory.map(({name, prizeId, offset}) => ({name, prizeId, quantity: word(offset)})),
    marketTimerStart: word(f.marketTimerStart), marketTimeStage: word(f.marketTimeStage),
  }
}

// $CDB478: initial 16-bit $043F; add first payload byte in M=8.
// Subsequent iterations ASL in M=16, then ADC in M=8 with the shift's carry.
// The byte addition cannot change the high byte, even on overflow.
export function saveChecksum(slot: Uint8Array) {
  if (slot.length !== nativeSave.slotSize) throw Error("Expected one complete US save slot (817 bytes)")
  let sum = 0x0400 | ((0x3F + slot[2]) & 0xFF)
  for (let i = 3; i < slot.length; i++) {
    const carry = sum >>> 15
    sum = (sum << 1) & 0xFFFF
    sum = (sum & 0xFF00) | ((sum + slot[i] + carry) & 0xFF)
  }
  return sum
}

function savedString(slot: Buffer, offset: number, length: number) {
  const allocation = slot.subarray(offset, offset + length)
  const end = allocation.indexOf(0)
  return end < 0 ? null : allocation.subarray(0, end).toString("latin1")
}

// Read-only view. Invalid checksum does not imply a definitely empty slot:
// the original game treats it as unavailable. Do not interpret invalid data.
export function inspectSram(sram: Buffer) {
  if (sram.length !== nativeSave.size) throw Error("Expected raw 8192-byte US SRAM (not a save state)")
  const lastSelector = sram[nativeSave.lastSelectionOffset] & 7
  return {
    lastSelector,
    slots: nativeSave.slotOffsets.map((offset, i) => {
      const slot = sram.subarray(offset, offset + nativeSave.slotSize)
      const stored = slot.readUInt16LE(0)
      const calculated = saveChecksum(slot)
      const info = { slot: i + 1, offset, stored, calculated, checksumValid: stored === calculated }
      if (!info.checksumValid) return info
      const f = savedFields
      return {
        ...info, locationLabel: savedString(slot, savedNames.locationLabel, savedNames.allocation),
        map: slot.readUInt16LE(f.map), weapon: slot.readUInt16LE(f.weapon), dogForm: slot.readUInt16LE(f.dogForm),
        boy: { name: savedString(slot, savedNames.boyName, savedNames.nameLength), hp: slot.readUInt16LE(f.boyHp), maxHp: slot.readUInt16LE(f.boyMaxHp), level: slot.readUInt16LE(f.boyLevel), experience: slot.readUIntLE(f.boyExperience, 3) },
        dog: { name: savedString(slot, savedNames.dogName, savedNames.nameLength), hp: slot.readUInt16LE(f.dogHp), maxHp: slot.readUInt16LE(f.dogMaxHp), level: slot.readUInt16LE(f.dogLevel), experience: slot.readUIntLE(f.dogExperience, 3) },
        ...inspectProgress(slot),
        money: { talons: slot.readUIntLE(f.talons, 3), jewels: slot.readUIntLE(f.jewels, 3), goldCoins: slot.readUIntLE(f.goldCoins, 3), credits: slot.readUIntLE(f.credits, 3) },
      }
    }),
  }
}
