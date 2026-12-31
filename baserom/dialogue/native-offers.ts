import { write } from "../../src/patch.ts"
import { amuletPrice } from "../events/prices.ts"

// Native compressed copies of display IDs $0B46/$0B49; the active
// pointers for those IDs are now in bank F7. Keep both legacy edits.
// $43 introduces three literal bytes; $00 is a compressed space,
// $C0 $DB is dictionary "Jewels", $8E is period/page and $0F terminates.
export const amuletOffers = [
  { id: 0x0B46, text: 0xC105D4, price: 0xC105E9 },
  { id: 0x0B49, text: 0xC105F7, price: 0xC1062B },
]

export function nativeAmuletOffers(price: number) {
  if (!Number.isInteger(price) || price < 100 || price > 999)
    throw Error("Native amulet offer requires a three-digit price")
  const [hundreds, tens, ones] = [...String(price)].map(c => c.charCodeAt(0))
  return amuletOffers.flatMap(({price: site}) => [
    // The 2.6 patch inherits the middle ASCII zero from the original
    // literal "10". If it is edited, write the changed digit as well.
    write(site, 0x43, hundreds, ...(tens === 0x30 ? [] : [tens])),
    write(site + 3, ones, 0x00, 0xC0, 0xDB, 0x8E, 0x0F, 0, 0, 0, 0),
  ])
}

export default nativeAmuletOffers(amuletPrice)
