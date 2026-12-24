import { call } from "../../src/event.ts"
import { write, hex } from "../../src/patch.ts"

export default [
  write(0xD594A3, ...call(0xF7F150)),
  write(0xD59E15, 0xB0),
  write(0xD59E48, ...hex("94 02 1A")),
  write(0xD59E50, ...hex("94 02 1A")),
  write(0xD5B22D, ...call(0xF69300, "canonical")),
  write(0xD5B254, ...call(0xF69300, "canonical")),
  write(0xD5B26A, ...call(0xF69300, "canonical")),
  write(0xD5C0DD, ...hex("F4 01")),
  write(0xD5C0FB, ...hex("F4 01")),
  write(0xD5E74A, ...hex("57 14 29 07 BA 00 29 04 63 00")),
  write(0xD5E8A1, ...hex("18 EF 01 07 BA 00 29 02 00 17 29 02 64 9A 04 14 00 00")),
]
