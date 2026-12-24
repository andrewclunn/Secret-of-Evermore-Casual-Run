import { write, hex } from "../../src/patch.ts"

export default [
  write(0xD082B2, ...hex(`
    5C 80 0B F0 C0 37 4F F0 05 6D 54 0A 80 03 6D 9E 0A 18 69 FD FF C9 00 04
    90 03 A9 00 04 99 2E 00 4C 79 82 EA EA EA
  `)),
  write(0xD082E4, 0x25),
  write(0xD082E9, 0x1A),
  write(0xD082ED, ...hex("B9 14 00 09")),
  write(0xD082F2, ...hex("02 99 14 00 90 06")),
  write(0xD082FD, 0x10),
  write(0xD082FE, ...hex("22 96 B3 FC 80 0A")),
  write(0xD08304, ...hex("22 A8 B3 FC 80 04")),
  write(0xD0830A, ...hex(`
    22 BA B3 FC F0 45 C9 FA 41 B0 25 C9 CA 41 90 20 48 AD 49 23 29 FE 00 4A
    AA BD 45 23 29 FF 00 D0 06 68 A9 EE 3E 80 09 E2 20 3A 9D 45 23 C2 30 68
    AA BF 02 00 C4 89 00 40 F0 0E 86 12 BE 22 00 BF 5B 81 90 99 22 00 A6 12
    4C 1B 81 6B EA EA EA
  `)),
  write(0xD08567, ...hex("22 00 10 F5")),
  write(0xD0857B, ...hex("22 00 60 F1 EA EA EA EA EA EA EA EA")),
  write(0xD088E4, ...hex("EA EA EA EA")),
  write(0xD08912, ...hex("EA EA EA EA")),
  write(0xD19D0C, ...hex("22 00 11 F5 60")),
  write(0xD19DCB, 0xEA),
  write(0xD1AF6D, ...hex("10 0E")),
  write(0xD1AFD3, ...hex("08 07")),
  write(0xD1CD95, 0x30),
  write(0xD1CDC6, ...hex("22 00 00 F6 7A EA")),
]
