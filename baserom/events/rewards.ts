import { write, hex } from "../../src/patch.ts"

export default [
  write(0xFCD000, ...hex("09 05 13 04 94")),
  write(0xFCD005, 0x0C),
  write(0xFCD007, ...hex("18 E9 01 B6 80")),
  write(0xFCD00C, ...hex("52 7A 1C 30 44 A7 80")),
  write(0xFCD080, ...hex("09 05 52")),
  write(0xFCD084, 0x94),
  write(0xFCD085, 0x0C),
  write(0xFCD087, ...hex("0C 52")),
  write(0xFCD08A, ...hex("B1 80")),
  write(0xFCD08C, ...hex("52 61 0B 30 44 A7 80")),
]
