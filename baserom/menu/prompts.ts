import { routine } from "../../src/cpu.ts"
import { little, write } from "../../src/patch.ts"

// The menu loads a 16-bit offset into $26 and the bank into $28.
// Only the operands change. Preserve the intervening STA and LDA.
function readers(target: number, ...operands: number[]) {
  return operands.flatMap(site => [
    write(site, ...little(target & 0xFFFF)), write(site + 5, target >>> 16),
  ])
}

// Sprite resource IDs, not VRAM tile numbers. See docs/mappings.md#menu-prompt-sprites.
// The native renderer at $809033 selects the 8x8 ($D80000) or 16x16 ($EC0000)
// directory from record flag bit 0. These glyphs and icons were checked in the US ROM.
export const glyphIds = {
  A: 0x0B40, C: 0x0B3F, E: 0x0B39, I: 0x0B43, L: 0x0B6C,
  N: 0x0B38, S: 0x0B44, T: 0x0B41, X: 0x0B6F,
} as const
export const buttonIds = { A: 0x079B, B: 0x079A, Y: 0x079C } as const

function sprite(attributes: number, x: number, y: number, id: number) {
  return [attributes, x, y, ...little(id)]
}

// Header: sprite count, first record offset, clipping X/Y, width and height.
// Keep the original drawing order (rightmost letter first, then button).
export function prompt(site: number, width: number, button: keyof typeof buttonIds, label: string, positions: number[]) {
  if (label.length !== positions.length || label.length > 7)
    throw Error("Prompt exceeds its 48-byte slot or has mismatched positions")
  const letters = [...label].map((letter, i) => {
    const id = glyphIds[letter as keyof typeof glyphIds]
    if (id === undefined) throw Error("Unknown prompt glyph " + letter)
    return sprite(0x10, positions[i], 3, id)
  })
  return write(site, label.length + 1, 6, 0, 0, width, 16,
    ...letters.reverse().flat(), ...sprite(0x11, 0, 0, buttonIds[button]))
}

const exitPositions = [15, 20, 26, 30]
const first = 0xF51220
const second = 0xF51250
const third = 0xF51280
const fourth = 0xF512B0

export default [
  // Toggle bits 7 and 14 when bit 7 is set for the six menu readers in bank F0.
  routine(0xF51200, 0xF5120C, [
    ["BIT_imm", 0x80], ["BEQ", "done"], ["EOR_imm", 0x4080], "done", ["ORA_imm", 0], ["RTL"],
  ]),
  ...readers(first, 0xCD88BE, 0xCDBD73, 0xCDD4B6),
  ...readers(second, 0xCD88DB, 0xCD948B, 0xCD9776, 0xCD9A62, 0xCDBD90),
  ...readers(third, 0xCDD4D3),
  ...readers(fourth, 0xCDD933),
  prompt(first, 47, "A", "SELECT", [15, 20, 25, 30, 35, 39]),
  prompt(second, 38, "B", "EXIT", exitPositions),
  prompt(third, 50, "B", "CANCEL", [17, 22, 27, 32, 37, 42]),
  prompt(fourth, 38, "A", "EXIT", exitPositions),
]
