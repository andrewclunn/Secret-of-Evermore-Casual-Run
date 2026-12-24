import { clearText, end, globalScript, setByte, showText } from "../../src/event.ts"
import { write } from "../../src/patch.ts"
import { box } from "../dialogue/windows.ts"

const boy = globalScript(box.lower)
const professor = globalScript(box.style8C)
const face = (direction: "south" | "east") => [direction === "south" ? 0x75 : 0x77, 0x8D, 0x27, 0, 0x3A]

// Display IDs resolve in dialogue/bank-FF.ts. Call sites remain in bank-DB.ts.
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
]
