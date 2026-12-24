import { write, hex } from "../../src/patch.ts"
import { op } from "../../src/cpu.ts"
import { ref } from "../symbols.ts"

export default [
  write(0xF60500, ...hex("C2 30 A7 82 E6 82 29 FF")),
  write(0xF60509, ...hex("C9 FE")),
  write(0xF6050C, ...hex("D0 52 DA 8B F4 7E 7E AB AB AD 61 4F F0 3E AD 61 22 89 01")),
  write(0xF60520, ...hex("D0 36")),
  op(0xF60522, "JSL", ref.SniffGrowth),
  write(0xF60526, ...hex("5C 58 05 F6 AD 93 0A 18 69 32")),
  write(0xF60531, ...hex("8D 93 0A AD 95 0A 69")),
  write(0xF6053A, ...hex(`
    8D 95 0A CD CD 4F 30 0E D0 08 AD 93 0A CD CB 4F 30 04 22 F5 84 8F 22 C0
    97 8F 22 C0 97 8F AB FA C2 30 5C D4 D6 8C 5C C4 D6 8C
  `)),
]
