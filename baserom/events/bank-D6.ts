import { call, skip, end, nop } from "../../src/event.ts"
import { write } from "../../src/patch.ts"

export default [
  write(0xD6846B, ...call(0xFB801F), end),
  write(0xD6BB10, ...skip(0x0004)),
  write(0xD6BB42, ...skip(0x0004)),
  write(0xD6C1E0, ...call(0xF7F340), ...nop(1)),
  write(0xD6C22A, ...call(0xF7F380), ...nop(1)),
]
