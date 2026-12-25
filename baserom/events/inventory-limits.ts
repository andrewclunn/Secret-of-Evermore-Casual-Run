import { branch, small } from "../../src/event.ts"
import { little, write } from "../../src/patch.ts"

export const inventoryLimit = 9
const hutLimit = 9
const push = 0x29
const readCount = (ram: number) => [0x07, ...little(ram - 0x2258)]
const quantity = [0x08, ...little(0x2461 - 0x2258)]
const literal = (value: number) => small(value) & 0x7F

// Compare the current counter plus the incoming quantity against the limit.
// $39 is a compact integer in this expression, not a script pointer.
export default [
  ...Array.from({ length: 7 }, (_, i) => {
    const site = 0xD2A5EC + 46 * i
    return write(site, ...branch(site, site + 32, [
      0x09, ...readCount(0x2315 + i), push, ...quantity, 0x1A, push, literal(inventoryLimit), 0x9E,
    ]))
  }),
  // Retain both comparisons in the original hut body. The entry at $D4D12A now redirects.
  write(0xD4D14F, ...branch(0xD4D14F, 0xD4D168, [
    0x09, ...readCount(0x2317), push, literal(hutLimit), 0x9E,
  ])),
  write(0xD4D18D, ...branch(0xD4D18D, 0xD4D1DC, [
    0x09, 0x05, ...little(0x182), 0x14, push, ...readCount(0x2315), push, literal(hutLimit), 0x1E, 0xA8,
  ])),
]
