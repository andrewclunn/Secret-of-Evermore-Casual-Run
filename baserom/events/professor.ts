import { call, clearText, end, globalScript, nop, setByte, showText } from "../../src/event.ts"
import { write } from "../../src/patch.ts"
import { box } from "../dialogue/windows.ts"

const boy = globalScript(box.lower)
const professor = globalScript(box.style8C)
const face = (direction: "south" | "east") => [direction === "south" ? 0x75 : 0x77, 0x8D, 0x27, 0, 0x3A]

// Display IDs resolve in dialogue/bank-FF.ts.
export default [
  write(0xF5B000,
    ...face("south"), clearText, ...boy, ...showText(0x2280), clearText,
    ...face("east"), ...professor, ...showText(0x2283), end),
  write(0xF5B040,
    ...face("east"), clearText, ...boy, ...showText(0x229B), clearText,
    ...professor, ...showText(0x2FEE), clearText,
    ...boy, ...showText(0x2FF1), clearText,
    ...professor, ...showText(0x2FF4), clearText, end),
  write(0xF5B080, ...professor, ...setByte(0x231C, 6), ...showText(0x22B3), end),
  write(0xF5B100, clearText, ...boy, ...showText(0x22AD), clearText,
    ...professor, ...showText(0x2FD4), clearText, end),
  write(0xF5B200, clearText, ...boy, ...showText(0x21BA), clearText, end),
  write(0xF5B220, clearText, ...professor, ...showText(0x21CC), 0x74, 0xD0, end),

  // Native entry points
  write(0xDBB3B8, ...call(0xF5B200)),
  write(0xDBB773, ...call(0xF5B220), ...nop(1)),
  write(0xDBCA74, ...call(0xF5B000), ...nop(12)),
  write(0xDBCC13, ...call(0xF5B040), ...nop(4)),
  write(0xDBCE84, ...call(0xF5B100)),
  write(0xDBCEE7, ...call(0xF5B080), ...nop(3)),
]
