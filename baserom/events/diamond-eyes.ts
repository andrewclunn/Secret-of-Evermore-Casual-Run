import { clearText, end, nop, pointer, showText, skip, small } from "../../src/event.ts"
import { little, write } from "../../src/patch.ts"

const exchange = 0xF59500
const boy = 0xD0
const jewels = small(3)
const payment = 50_000

export default [
  write(0xD6C1A1, ...skip(0x31)),
  write(0xD6C1AC, 0x07, ...pointer(exchange), ...nop(2)),
  write(exchange,
    0x6F, boy, small(1), small(0), 0x2E, boy,
    0x7C, jewels, ...little(payment, 3), end),
  // Keep the pickup notice synchronized with display $121B in dialogue/bank-FA.ts.
  write(0xD6C1CD, clearText, 0x52, ...little(0x121B), 0xA7, 0x80, ...nop(1)),
  write(0xD6C1EB, ...showText(0x1221)),
]
