import { hex, little, write } from "../../src/patch.ts"
import { end, pointer } from "../../src/event.ts"

const reunited = 0x045E
const selectedEntity = 0x0F42
const boy = 0x50
const dog = 0x51

// Jump past the guarded path after reunion. Use the global selection, since the
// temporary script actor may still refer to the previous character after SELECT.
function route(slot: number, address: number, actor: number, before: string, after: string) {
  const guarded = hex(before)
  return [
    write(slot, ...pointer(address)),
    write(address, 0x08, 0x85, ...little(reunited), ...little(guarded.length + 8),
      0x09, 0x04, ...little(selectedEntity), 0x55, 0x29, actor, 0xA2,
      ...guarded, ...hex(after)),
  ]
}

export default [
  // Disable the reverse water jump only. Inward and exit triggers stay active.
  write(0xD58A61, end),

  // Map 06 trigger 0096 → $D6C7CB after reunion
  ...route(0xD2832A, 0xFCE6B8, boy,
    `
      0E 00 A3 00 14 FF 00 B2 A3 26 22 54 70 56 00 00 00
    `,
    `
      A3 00 09 D7 07 00 14 00 01 B2 04 04 00 14 FF 00 B2 A3 26 22
      54 70 56 00 00
    `),

  // Map 06 trigger 0099 → $D6C7B2 after reunion
  ...route(0xD2832D, 0xFCE680, boy,
    `
      0E 00 A3 00 14 FF 00 B2 A3 26 22 74 70 56 00 00 00
    `,
    `
      A3 00 09 D7 07 00 14 00 01 B2 04 04 00 14 FF 00 B2 A3 26 22
      74 70 56 00 00
    `),

  // Map 06 trigger 009C → $D6C7E4 after reunion
  ...route(0xD28330, 0xFCE6F0, boy,
    `
      0E 00 A3 00 14 FF 00 B2 A3 1C 22 8C 48 56 00 00 00
    `,
    `
      A3 00 09 D7 07 00 14 00 01 B2 04 04 00 14 FF 00 B2 A3 1C 22
      8C 48 56 00 00
    `),

  // Map 55 trigger 0DC8 → $D585FB after reunion
  ...route(0xD2905C, 0xFCE765, boy,
    `
      10 00 14 FF 00 B2 0C 6A 04 B1 A3 26 22 06 18 56 00 00 00
    `,
    `
      09 D7 07 00 14 00 01 B2 04 08 00 14 FF 00 B2 0C 6A 04 B1 A3
      26 22 06 18 56 00 00
    `),

  // Map 55 trigger 0DCB → $D585E0 after reunion
  ...route(0xD2905F, 0xFCE729, boy,
    `
      10 00 14 FF 00 B2 0C 6A 04 B1 A3 26 22 B6 68 56 00 00 00
    `,
    `
      09 D7 07 00 14 00 01 B2 04 08 00 14 FF 00 B2 0C 6A 04 B1 A3
      26 22 B6 68 56 00 00
    `),

  // Map 56 trigger 0E4C → $D5953E after reunion
  ...route(0xD290E0, 0xFCE7F1, boy,
    `
      1A 00 09 85 62 04 08 00 0C 6A 04 B1 0C 48 00 B1 14 FF 00 B1
      A3 21 22 3E 3E 55 00 00 00
    `,
    `
      09 D7 07 00 14 00 01 B1 04 12 00 09 85 62 04 08 00 0C 6A 04
      B1 0C 48 00 B1 14 FF 00 B1 A3 21 22 3E 3E 55 00 00
    `),

  // Map 56 trigger 0E4F → $D59519 after reunion
  ...route(0xD290E3, 0xFCE7A1, boy,
    `
      1A 00 09 85 62 04 08 00 0C 6A 04 B1 0C 48 00 B1 14 FF 00 B1
      A3 21 22 D4 6C 55 00 00 00
    `,
    `
      09 D7 07 00 14 00 01 B1 04 12 00 09 85 62 04 08 00 0C 6A 04
      B1 0C 48 00 B1 14 FF 00 B1 A3 21 22 D4 6C 55 00 00
    `),

  // Map 56 trigger 0E52 → $D59563 after reunion
  ...route(0xD290E6, 0xFCE8E5, boy,
    `
      2D 00 A3 00 09 85 62 04 08 00 0C 6A 04 B1 0C 48 00 B1 09 07
      00 01 29 30 A2 04 00 0C 6A 04 B1 0C 49 00 B0 14 FF 00 B0 A3
      28 22 5B 33 06 00 00 00
    `,
    `
      A3 00 09 D7 07 00 14 00 01 B0 04 23 00 09 85 62 04 08 00 0C
      6A 04 B1 0C 48 00 B1 09 07 00 01 29 30 A2 04 00 0C 6A 04 B1
      0C 49 00 B0 14 FF 00 B0 A3 28 22 5B 33 06 00 00
    `),

  // Map 56 trigger 0E55 → $D594F3 after reunion
  ...route(0xD290E9, 0xFCE893, boy,
    `
      1B 00 A3 00 14 FF 00 B0 09 07 00 01 29 30 A2 04 00 0C 6A 04
      B1 A3 21 22 46 4E 06 00 00 00
    `,
    `
      A3 00 09 D7 07 00 14 00 01 B0 04 11 00 14 FF 00 B0 09 07 00
      01 29 30 A2 04 00 0C 6A 04 B1 A3 21 22 46 4E 06 00 00
    `),

  // Map 56 trigger 0E58 → $D594CD after reunion
  ...route(0xD290EC, 0xFCE841, boy,
    `
      1B 00 A3 00 14 FF 00 B0 09 07 00 01 29 30 A2 04 00 0C 6A 04
      B1 A3 21 22 5E 4E 06 00 00 00
    `,
    `
      A3 00 09 D7 07 00 14 00 01 B0 04 11 00 14 FF 00 B0 09 07 00
      01 29 30 A2 04 00 0C 6A 04 B1 A3 21 22 5E 4E 06 00 00
    `),

  // Pyramid SELECT 1878
  ...route(0xD29B0C, 0xFCE95B, dog,
    `
      4C 00 BE 29 11 24 00 14 00 01 B1 09 07 FF 00 29 31 A2 06 00
      BD 98 D0 04 31 00 09 07 FF 00 29 32 A2 10 00 0C 69 04 B1 A3
      2E 98 D0 22 53 7B 56 00 04 18 00 09 07 FF 00 29 30 A2 0F 00
      0C 69 04 B1 A3 00 A3 2E 98 D0 22 4B A9 06 00 04 49 00 BC 29
      F3 23 00 14 FF 00 B1 09 07 00 01 29 31 A2 06 00 BF 98 D1 04
      31 00 09 07 00 01 29 32 A2 10 00 0C 6A 04 B1 A3 2E 98 D1 22
      53 7B 56 00 04 18 00 09 07 00 01 29 30 A2 0F 00 0C 6A 04 B1
      A3 00 A3 2E 98 D1 22 4B A9 06 00 3F B4 01 00 78 18 00
    `,
    `
      BD BF 98 D3 00
    `),

  // Pyramid SELECT 1881
  ...route(0xD29B15, 0xFCEA0C, dog,
    `
      4C 00 BE 29 11 24 00 14 00 01 B2 09 07 FF 00 29 32 A2 06 00
      BD 98 D0 04 31 00 09 07 FF 00 29 31 A2 10 00 0C 69 04 B1 A3
      2E 98 D0 22 89 97 55 00 04 18 00 09 07 FF 00 29 30 A2 0F 00
      0C 69 04 B1 A3 00 A3 2E 98 D0 22 4B A9 06 00 04 49 00 BC 29
      F3 23 00 14 FF 00 B2 09 07 00 01 29 32 A2 06 00 BF 98 D1 04
      31 00 09 07 00 01 29 31 A2 10 00 0C 6A 04 B1 A3 2E 98 D1 22
      89 97 55 00 04 18 00 09 07 00 01 29 30 A2 0F 00 0C 6A 04 B1
      A3 00 A3 2E 98 D1 22 4B A9 06 00 3F B4 01 00 81 18 00
    `,
    `
      BD BF 98 D3 00
    `),

  // Pyramid SELECT 195C
  ...route(0xD29BF0, 0xFCEABD, dog,
    `
      4C 00 BE 29 11 24 00 14 00 01 B0 09 07 FF 00 29 30 A2 06 00
      98 D0 BD 04 31 00 09 07 FF 00 29 31 A2 12 00 0C 69 04 B1 A3
      00 A3 2E 98 D0 22 89 97 55 00 04 16 00 09 07 FF 00 29 32 A2
      0D 00 0C 69 04 B1 A3 2E 98 D0 22 53 7B 56 00 04 4B 00 29 F3
      23 00 BC 14 FF 00 B0 09 07 00 01 29 30 A2 06 00 98 D1 BF 04
      33 00 09 07 00 01 29 31 A2 12 00 0C 6A 04 B1 A3 00 A3 2E 98
      D1 22 89 97 55 00 04 18 00 09 07 00 01 29 32 A2 0F 00 0C 6A
      04 B1 A3 00 A3 2E 98 D1 22 53 7B 56 00 3F B4 01 00 5C 19 00
    `,
    `
      BD BF 98 D3 00
    `),
]
