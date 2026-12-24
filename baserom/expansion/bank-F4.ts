import { write, hex } from "../../src/patch.ts"

export default [
  write(0xF40000, ...hex("EB 29 FF")),
  write(0xF40004, ...hex("18 69 C0")),
  write(0xF40008, ...hex("C9 F2")),
  write(0xF4000B, ...hex("D0 0F 48 AF E9 22 7E 29 10")),
  write(0xF40015, ...hex("F0 04 68 1A 80 01 68 85 24 6B")),
  write(0xF466DD, 0x96),
]
