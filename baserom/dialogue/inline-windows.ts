import { end, nop, clearText, globalScript } from "../../src/event.ts"
import { write, repeat } from "../../src/patch.ts"
import { box } from "./windows.ts"
import { legacyClass, legacyLayouts, type LegacyClass } from "./window-record.ts"

function inlineWindow(kind: LegacyClass) {
  const { inline: site, opcode, x, y, width, height } = legacyLayouts[kind]
  return [write(site, opcode, 0, x, y, width, height, end, ...nop(3))]
}

export default [
  // Retired canonical helper geometries; current presets point to bank F7.
  // Each retains a return and three unused bytes.
  ...inlineWindow(legacyClass.lowerNarration),
  ...inlineWindow(legacyClass.lowerRightSpeaker),
  ...inlineWindow(legacyClass.centerNarration),
  ...inlineWindow(legacyClass.upperLeftSpeaker),
  write(0xD29E40, 8), // trailing height after the last shortened window
  ...repeat(0xD29E47, 4, 7, 8), // heights of the next four windows
  write(0xD4CB6A, clearText, ...globalScript(box.lower), ...nop(1)),
  ...[0xD59E46, 0xD59E4E].map(site => write(site, 0x44, 0, 0x94, 2, 26, 7)),
  write(0xD8EA50, ...globalScript(box.lower)),
]
