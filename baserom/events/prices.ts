import { branch, end } from "../../src/event.ts"
import { little, write } from "../../src/patch.ts"

// Opcode $89 item IDs map through $CCE311, not directly to inventory IDs.
export const shopItems = {
  dragonsClaw: 0x28,
  shiningArmor: 0x10,
  knightsHelm: 0x1C,
  virtualVest: 0x13,
  brainstorm: 0x1F,
  virtualGlove: 0x2B,
  feather: 0x3C,
} as const

// $89 accepts both short literals ($E0–$EF) and explicit byte operands ($82).
// Keep their original widths so later shop entries stay at their native addresses.
export const stock: [site: number, item: number, price: number][] = [
  // $2457 = 9
  [0xD2C3C4, shopItems.dragonsClaw, 1900], [0xD2C3CA, shopItems.shiningArmor, 1800], [0xD2C3CF, shopItems.knightsHelm, 1900],
  // $2457 = 16
  [0xD2C4A3, shopItems.virtualVest, 28800], [0xD2C4A8, shopItems.brainstorm, 26400], [0xD2C4AD, shopItems.virtualGlove, 28800],
  // $2459 = 13 and 14
  [0xD2C693, shopItems.feather, 600], [0xD2C6B3, shopItems.feather, 600],
]
function offer(site: number, item: number, price: number) {
  const compact = [0xD2C3CA, 0xD2C3CF, 0xD2C4A3, 0xD2C4A8].includes(site)
  if (compact && (!Number.isInteger(item) || item < 16 || item > 31))
    throw Error("Shop slot requires a compact item ID at $" + site.toString(16))
  const id = compact ? [0xE0 + item - 16] : [0x82, ...little(item, 1)]
  return write(site, 0x89, ...id, 0x84, ...little(price))
}

export const amuletPrice = 500
const currency = [0x87, ...little(0x2348 - 0x2258)]
const count = [0x07, ...little(0x2312 - 0x2258)]
const limit = 99
const perMedallion = 0
const basePrice = 100
const push = 0x29

export default [
  ...stock.map(([site, item, price]) => offer(site, item, price)),
  // The monk checks the same 24-bit amount that the purchase deducts.
  write(0xD5C0D9, ...branch(0xD5C0D9, 0xD5C16F, [0x0B, ...currency, ...little(amuletPrice, 3)])),
  write(0xD5C0F7, 0x7D, ...currency, ...little(amuletPrice, 3)),

  // Nobilia hidden sale. Require a non-Dog player and either room or a clear flag.
  write(0xD5E749, ...branch(0xD5E749, 0xD5E8A0, [
    0x09, 0x57, 0x14, push, ...count, push, 0x04, ...little(limit), 0x1E,
    push, 0x05, ...little(1), 0x14, 0x27, 0xA8,
  ])),
  // Keep the multiplication even with a zero rate. The following jump skips the old pricing code.
  write(0xD5E8A1, 0x18, ...little(0x2447 - 0x2258), ...count, push, 2, ...little(perMedallion, 1),
    0x17, push, 2, ...little(basePrice, 1), 0x9A, ...branch(0xD5E8AF, 0xD5E8C6), end),
]
