import { call, end, nop, pointer } from "../../src/event.ts"
import { little, write } from "../../src/patch.ts"

// $F7EA00 translates synthetic X values $84–$98 into position and appearance.
// See docs/mappings.md#windows for the native handler and data sources.
type Style = [x: number, pattern: number, frameSelector: number]

export const styles: Style[] = [
  [ 1, 0x1944, 0x0E], // 0x84
  [19, 0x1934, 0x12], // 0x85
  [ 2, 0x19A4, 0x06], // 0x86
  [ 5, 0x19A4, 0x10], // 0x87
  [ 2, 0x19A4, 0x02], // 0x88
  [ 2, 0x19A4, 0x04], // 0x89
  [ 3, 0x19A4, 0x06], // 0x8A
  [ 4, 0x1934, 0x12], // 0x8B
  [ 4, 0x1944, 0x12], // 0x8C
  [ 3, 0x1944, 0x00], // 0x8D
  [ 5, 0x1944, 0x04], // 0x8E
  [ 3, 0x1944, 0x08], // 0x8F
  [ 3, 0x1934, 0x00], // 0x90
  [ 5, 0x1934, 0x04], // 0x91
  [ 3, 0x1934, 0x08], // 0x92
  [ 2, 0x19A4, 0x08], // 0x93
  [ 5, 0x19A4, 0x0A], // 0x94
  [ 4, 0x19A4, 0x08], // 0x95
  [ 4, 0x1974, 0x0E], // 0x96
  [ 3, 0x19A4, 0x10], // 0x97
  [ 1, 0x1924, 0x0E], // 0x98
]

export function openBox(selector: number, y: number, width: number, height: number, opcode = 0x44) {
  if (selector >= 0x80 && !styles[selector - 0x84]) throw Error("Unknown window selector")
  return [0x54, 1, 0x55, opcode, 0, selector, y, width, height]
}

export const box = {
  center: 0x02,
  upper: 0x03,
  lower: 0x04,
  rightPanel: 0x05,
  style86: 0x06,
  style87: 0x07,
  style88: 0x08,
  style89: 0x09,
  style8A: 0x0A,
  style8B: 0x0B,
  style8C: 0x0C,
  style8D: 0x0D,
  style8E: 0x0E,
  style8F: 0x0F,
  style90: 0x10,
  style91: 0x11,
  style92: 0x12,
  style93: 0x13,
  style94: 0x14,
  style95: 0x15,
  style96: 0x16,
  style97: 0x17,
  borderless: 0x18,
} as const

function preset(id: number, selector: number, y: number, width: number, height: number, opcode?: number) {
  const address = 0xF7E900 + (id - 2) * 10
  const target = pointer(address, "canonical")
  return [
    write(0xD2990B + id * 3, ...target),
    write(address, ...openBox(selector, y, width, height, opcode), end),
  ]
}

function say(id: number, selector: number, y: number, width: number, height: number) {
  return [...openBox(selector, y, width, height), 0x51, ...little(id)]
}

// Keep each original call with the expansion slot it owns. Two early
// entries omit $5A, so their payload is one byte shorter.
function relocated(site: number, padding: number, entry: number, id: number,
                   selector: number, y: number, width: number, height: number, prefix = true) {
  return [
    write(site, ...call(entry), ...nop(padding)),
    write(entry, ...(prefix ? [0x5A] : []), ...say(id, selector, y, width, height), end),
  ]
}

export default [
  ...styles.map(([x, pattern, frameSelector], i) =>
    write(0xF7EB00 + i * 8, ...little(x), ...little(pattern), ...little(frameSelector), 0, 0)),

  // Global script ID, X or selector, Y, width, height, optional box opcode.
  ...preset(box.center, 0x04, 10, 24, 8, 0x47),
  ...preset(box.upper, 0x03, 2, 26, 8),
  ...preset(box.lower, 0x84, 18, 30, 6),
  ...preset(box.rightPanel, 0x85, 1, 12, 20),
  ...preset(box.style86, 0x86, 4, 28, 8),
  ...preset(box.style87, 0x87, 3, 24, 8),
  ...preset(box.style88, 0x88, 3, 28, 8),
  ...preset(box.style89, 0x89, 7, 28, 8),
  ...preset(box.style8A, 0x8A, 2, 26, 8),
  ...preset(box.style8B, 0x8B, 2, 24, 8),
  ...preset(box.style8C, 0x8C, 2, 24, 8),
  ...preset(box.style8D, 0x8D, 3, 26, 8),
  ...preset(box.style8E, 0x8E, 2, 24, 8),
  ...preset(box.style8F, 0x8F, 1, 26, 8),
  ...preset(box.style90, 0x90, 3, 26, 8),
  ...preset(box.style91, 0x91, 2, 24, 8),
  ...preset(box.style92, 0x92, 1, 26, 8),
  ...preset(box.style93, 0x93, 2, 28, 8),
  ...preset(box.style94, 0x94, 4, 24, 8),
  ...preset(box.style95, 0x95, 2, 26, 8),
  ...preset(box.style96, 0x96, 4, 24, 8),
  ...preset(box.style97, 0x97, 7, 26, 8),
  ...preset(box.borderless, 0x98, 18, 30, 6),

  // Local scripts, addressed independently by their callers.
  write(0xF7F6C0, ...say(0x1D8B, 0x92, 2, 26, 7), 0x55,
    ...say(0x1F08, 0x84, 18, 30, 6), 0x55, end),
  write(0xF7F700, ...say(0x1D91, 0x92, 2, 26, 7), 0x55, end),
  write(0xF7F740, ...say(0x1D94, 0x92, 2, 26, 7), 0x55, end),
  write(0xF7FA00, 0x5A, ...say(0x2055, 0x92, 2, 26, 7), end),
  ...relocated(0xD8C91E, 1, 0xF7FB00, 0x18E4, 0x02, 2, 20, 5, false),
  ...relocated(0xD8C92A, 1, 0xF7FB0D, 0x18E7, 0x0C, 2, 16, 5, false),
  ...relocated(0xDABFDE, 2, 0xF7FB1A, 0x2025, 0x0C, 2, 18, 5),
  ...relocated(0xDAC011, 2, 0xF7FB28, 0x202B, 0x84, 18, 30, 6),
  ...relocated(0xDAC01C, 2, 0xF7FB36, 0x202E, 0x02, 2, 18, 7),
  ...relocated(0xDAC02B, 2, 0xF7FB44, 0x2031, 0x0C, 2, 18, 5),
  ...relocated(0xDAC040, 2, 0xF7FB52, 0x2034, 0x0C, 2, 18, 7),
  ...relocated(0xDAC08A, 2, 0xF7FB60, 0x2037, 0x92, 2, 26, 7),
  ...relocated(0xDAC0B0, 2, 0xF7FB6E, 0x203A, 0x92, 2, 26, 7),
  ...relocated(0xDAC0BA, 2, 0xF7FB7C, 0x203D, 0x0C, 2, 18, 7),
  ...relocated(0xDAC0C4, 2, 0xF7FB8A, 0x2040, 0x92, 2, 26, 7),
  ...relocated(0xDAC0CB, 2, 0xF7FB98, 0x2043, 0x84, 18, 30, 6),
  ...relocated(0xDAC1BA, 2, 0xF7FBA6, 0x2049, 0x92, 2, 26, 7),
  ...relocated(0xDAC1C4, 2, 0xF7FBB4, 0x204C, 0x84, 18, 30, 6),
  ...relocated(0xDAC1CF, 2, 0xF7FBC2, 0x204F, 0x92, 2, 26, 7),
  ...relocated(0xDAC1D9, 2, 0xF7FBD0, 0x2052, 0x84, 18, 30, 6),
  ...relocated(0xDAC300, 2, 0xF7FBDE, 0x2058, 0x92, 2, 26, 7),
  ...relocated(0xDAC30A, 2, 0xF7FBEC, 0x205B, 0x84, 18, 30, 6),
  ...relocated(0xDAC31F, 2, 0xF7FBFA, 0x205E, 0x92, 2, 26, 7),
  ...relocated(0xDAC34F, 2, 0xF7FC08, 0x2061, 0x0C, 2, 18, 7),
  ...relocated(0xDAC35A, 2, 0xF7FC16, 0x2064, 0x06, 2, 24, 7),
  ...relocated(0xD89EEA, 1, 0xF7FC24, 0x1770, 0x84, 18, 30, 6),
  ...relocated(0xD89F0E, 1, 0xF7FC32, 0x1773, 0x84, 18, 30, 6),
  ...relocated(0xD89F23, 1, 0xF7FC40, 0x1776, 0x84, 18, 30, 6),
  ...relocated(0xD89F2C, 1, 0xF7FC4E, 0x1779, 0x02, 2, 18, 5),
  ...relocated(0xD89AC9, 2, 0xF7FC5C, 0x1755, 0x0C, 2, 18, 5),
  ...relocated(0xD8970D, 1, 0xF7FC6A, 0x1713, 0x92, 2, 26, 7),
  ...relocated(0xD8971F, 1, 0xF7FC78, 0x171C, 0x84, 18, 30, 6),
  ...relocated(0xD8972C, 1, 0xF7FC86, 0x1722, 0x92, 2, 26, 7),
  ...relocated(0xD8976A, 1, 0xF7FC94, 0x173D, 0x84, 18, 30, 6),
  ...relocated(0xD89772, 1, 0xF7FCA2, 0x1740, 0x92, 2, 26, 7),

  // Native entry points
  write(0xDA8CC4, ...call(0xF7F6C0), ...nop(5)),
  write(0xDA9088, ...call(0xF7F700), ...nop(5)),
  write(0xDA9099, ...call(0xF7F740), ...nop(3)),
]
