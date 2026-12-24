import { write, hex } from "../../src/patch.ts"

export default [
  write(0xF93A07, 0x96),
  write(0xF98000, ...hex("09 09 39 01 29 04")),
  write(0xF98007, ...hex("02 21 29 09 39 01 29 04 15 02 20 28 29 09 09 02 29 30 22 A8 04")),
  write(0xF9801D, ...hex("18 09 02 B1 A3 3E 09 85 90 04 1C")),
  write(0xF98029, ...hex("A3 3F 09 09 39 01 29 04")),
  write(0xF98032, ...hex("02 21 29 09 39 01 29 04 15 02 20 A8 02")),
  write(0xF98040, ...hex("30 FE 04 02")),
  write(0xF98045, ...hex("A3 41 5C 88 3D 01 B0 BD 18 09 02 B0")),
  write(0xF98053, ...hex("09 09 39 01 29 04")),
  write(0xF9805A, ...hex("02 21 29 09 39 01 29 04 15 02 20 28 29 09 3B 01 29 31 22 A8 04")),
  write(0xF98070, ...hex("18 3B 01 B2 18 09 02 09 3B 01 29 31 9B A3 3D 18 09 02 B0 18 3B 01 B1")),
]
