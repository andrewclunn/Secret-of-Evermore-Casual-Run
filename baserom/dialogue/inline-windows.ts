import { end, nop, clearText, globalScript } from "../../src/event.ts"
import { write, repeat } from "../../src/patch.ts"
import { box } from "./windows.ts"

function inlineWindow(site: number, opcode: 0x44 | 0x47, x: number, y: number, width: number, height: number) {
  return [write(site, opcode, 0, x, y, width, height, end, ...nop(3))]
}

export default [
  // Four inline windows, each followed by a return and three unused bytes.
  ...inlineWindow(0xD29E18, 0x47, 6, 21, 20, 6),
  ...inlineWindow(0xD29E22, 0x44, 10, 10, 20, 8),
  ...inlineWindow(0xD29E2C, 0x47, 4, 10, 24, 6),
  ...inlineWindow(0xD29E36, 0x44, 2, 2, 20, 8),
  write(0xD29E40, 8), // trailing height after the last shortened window
  ...repeat(0xD29E47, 4, 7, 8), // heights of the next four windows
  write(0xD4CB6A, clearText, ...globalScript(box.lower), ...nop(1)),
  ...[0xD59E46, 0xD59E4E].map(site => write(site, 0x44, 0, 0x94, 2, 26, 7)),
  write(0xD8EA50, ...globalScript(box.lower)),
]
