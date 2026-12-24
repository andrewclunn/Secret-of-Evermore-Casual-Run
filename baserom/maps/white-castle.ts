import { write, hex } from "../../src/patch.ts"

export default [
  write(0xFF3002, ...hex("80 46 17")),
  write(0xFF3007, 0x02),
  write(0xFF300D, 0xA8),
  write(0xFF300F, ...hex(`
    09 68 0A 69 9A 14 18 6B 19 6C 9A 14 06 76 07 77 9D 14 05 31 07 33 A0 14
    17 6D 19 6F A3 14 14 5D 16 5F A6 14 37 02 38 05 A9 14 29 02 2A 05 AC 14
    05 11 07 13 AF 14 1A 03 1C 05 B2 14 17 31 19 33 B5 14 17 3B 19 3D B8 14
    08 4D 0A 4F BB 14 13 49 15 4B BE 14 08 56 0A 58 C1 14 03 67 05 69 C4 14
    19 7C 1B 7E C7 14 35 7C 37 7E CA 14 2A 5A 2C 5C CD 14 26 4A 28 4C D0 14
    28 3B 2A 3D D3 14 28 2B 2A 2D D6 14 41 3D 43 3F D9 14 0F 68 10 69 DC 14
    09 6D 0A 6E DF 14 16 71 17 72 E2 14 09 72 0A 73 E5 14 0E 79 0F 7A E8 14
  `)),
  write(0xFF30B9, ...hex("06 54 01 55 01 1B 01 83")),
  write(0xFF30C2, ...hex("1C 01 18 01")),
  write(0xFF30C7, 0xAB),
  write(0xFF30CA, 0xA8),
  write(0xFF30CC, ...hex("AF 19 22 FC A9 FC 59 03 D3 F2 01")),
  write(0xFF30D8, ...hex("32 0B D8 F4 23 0D DC 03 26 FC D2 F2 01")),
  write(0xFF30E6, ...hex("32 0B D8 F4 CC 09 01")),
  write(0xFF30EE, ...hex("A1 ED FC FF 01")),
  write(0xFF30F4, ...hex("B4 13 0B")),
  write(0xFF30F8, 0x01),
  write(0xFF30FA, ...hex("A4 FE A3 ED 01")),
]
