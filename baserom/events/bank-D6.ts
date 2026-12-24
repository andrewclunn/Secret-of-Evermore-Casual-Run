import { call, skip, end, nop } from "../../src/event.ts"
import { write, hex } from "../../src/patch.ts"

export default [
  write(0xD6846B, ...call(0xFB801F), end),
  write(0xD6BB10, ...skip(0x0004)),
  write(0xD6BB42, ...skip(0x0004)),
  write(0xD6C1A2, 0x31),
  write(0xD6C1AC, ...hex("07 00 95 11 4D 4D")),
  write(0xD6C1CD, ...hex("55 52 1B 12 A7 80 4D")),
  write(0xD6C1E0, ...call(0xF7F340), ...nop(1)),
  write(0xD6C1EC, 0x21),
  write(0xD6C22A, ...call(0xF7F380), ...nop(1)),
]
