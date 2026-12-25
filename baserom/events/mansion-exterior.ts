import { clearText, delay, globalScript, showText, small } from "../../src/event.ts"
import { little, write } from "../../src/patch.ts"
import { box } from "../dialogue/windows.ts"

// Map $03, the exterior in 1995. Continue into the native script at $D2F022.
const boy = 0xD0
const north = [0x74, boy]
const east = [0x77, boy]
const walk = (x: number, y: number) => [0x6E, boy, ...little(x, 1), ...little(y, 1)]
const wait = (entity: number) => [0x2E, entity]
const state = (object: number) => [0x5C, small(object), small(6)]
const effect = (id: number) => [0x30, ...little(id, 1)]
const say = (id: number) => [...globalScript(box.borderless), ...showText(id), clearText]

// Opcode $1B writes two words in units of eight pixels.
function position(x: number, y: number) {
  return [0x1B, ...little(0x242B - 0x2258), ...little(0x242D - 0x2258), ...little(x, 1), ...little(y, 1)]
}

export default [
  write(0xD2EF99,
    ...delay(16), ...north, ...position(4, 52), ...walk(20, 72),
    ...delay(74), ...state(0), ...delay(30), ...state(1), ...delay(28), ...state(2),
    ...wait(boy), ...wait(small(2)), ...say(0x0549), ...east, ...say(0x054C),
    ...walk(20, 55), ...position(4, 42), ...wait(boy), ...say(0x054F),
    ...position(0, 42), ...say(0x0552), ...position(0, 20), ...wait(small(2)), ...say(0x0555),
    ...effect(0x3C), ...delay(15), ...effect(0x3E), ...delay(30), ...effect(0x3C),
    // Both messages use the same window. Clear only after the second one.
    ...globalScript(box.borderless), ...showText(0x0558), ...showText(0x055B), clearText,
    ...position(8, 20), ...wait(small(2)), ...say(0x055E), ...effect(0x42), ...say(0x0561)),
]
