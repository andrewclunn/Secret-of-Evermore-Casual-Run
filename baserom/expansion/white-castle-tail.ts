import { write, hex } from "../../src/patch.ts"

// Undecoded bytes after the trigger lists. See docs/mappings.md#maps.
export default [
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
