import { routine } from "../../src/cpu.ts"
import { little, write } from "../../src/patch.ts"

// The menu loads a 16-bit offset into $26 and the bank into $28.
// Only the operands change. Preserve the intervening STA and LDA.
function readers(target: number, ...operands: number[]) {
  return operands.flatMap(site => [
    write(site, ...little(target & 0xFFFF)), write(site + 5, target >>> 16),
  ])
}

// Keep glyph numbers explicit until the font lookup is traced.
type Glyph = [x: number, tile: number]
function prompt(site: number, width: number, button: number, glyphs: Glyph[]) {
  if (glyphs.length > 7) throw Error("Prompt exceeds its 48-byte slot")
  return write(site, glyphs.length + 1, 6, 0, 0, width, 16,
    ...glyphs.flatMap(([x, tile]) => [0x10, x, 3, tile, 0x0B]),
    0x11, 0, 0, button, 7)
}

const short: Glyph[] = [[30, 0x41], [26, 0x43], [20, 0x6F], [15, 0x39]]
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
  prompt(first, 47, 0x9B, [[39, 0x41], [35, 0x3F], [30, 0x39], [25, 0x6C], [20, 0x39], [15, 0x44]]),
  prompt(second, 38, 0x9A, short),
  prompt(third, 50, 0x9A, [[42, 0x6C], [37, 0x39], [32, 0x3F], [27, 0x38], [22, 0x40], [17, 0x3F]]),
  prompt(fourth, 38, 0x9B, short),
]
