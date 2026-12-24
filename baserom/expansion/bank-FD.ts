import { write, hex } from "../../src/patch.ts"

export default [
  write(0xFD8000, ...hex("0C 23 04 B1 0C 28 04 B1 0C 3E 04 B1 0C 30 04 B1 0C 28")),
  write(0xFD8013, ...hex("B1 18 FE")),
  write(0xFD8017, ...hex("B1 0C BB 04 B0 0C 24 04 B0 0C 25 04 B0 0C 26 04 B0 0C 6B 04 B1 14 FD")),
  write(0xFD802F, ...hex(`
    B1 18 23 01 B4 18 25 01 B4 0C 72 04 B0 0C 73 04 B0 0C 74 04 B0 0C 75 04
    B0 0C 76 04 B0 0C 77 04 B0 0C 88 04 B0 0C 89 04 B0 0C A5 04 B0 0C B0 04
    B0 0C CE 04 B0 0C CF 04 B0 0C D0 04 B0 18 A0
  `)),
  write(0xFD806F, ...hex(`
    B0 18 15 01 B0 18 17 01 B0 18 19 01 B0 18 1B 01 B0 18 1D 01 B0 18 1F 01
    B0
  `)),
]
