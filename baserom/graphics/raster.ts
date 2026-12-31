import { hook, routine, type Instruction } from "../../src/cpu.ts"

// The $006000 stream resembles DSP-1 commands 02 and 0A. See docs/mappings.md.
// A static long-call scan finds only $F7EF0F -> $F7EC00 and
// $C0C9CE -> $F7EF40. No entry to $F7EF00 or $F7EE00 was found;
// indirect calls or actual hardware execution still require a runtime trace.
const port = 0x006000
const firstLine = 0x7E32F6
const rows = 224
const rowBytes = 4
const firstPair = 0x7FD000
const secondPair = firstPair + rows * rowBytes
const send = (byte: number): Instruction[] => [["LDA_imm8", byte], ["STA_long", port]]
const read: Instruction = ["LDA_long", port]
function copyPair(base: number): Instruction[] {
  return [0, 1, 2, 3].flatMap((i): Instruction[] => [read, ["STA_longX", base + i]])
}

export default [
  routine(0xF7EC00, 0xF7ED3C, [
    ["PHP"], ["REP", 0x30], ["PHA"], ["PHX"], ["PHY"], ["SEP", 0x20],
    ...[2, 0, 0, 0, 0, 0x50, 0, 0x60, 0, 0, 2, 0].flatMap(send),
    ["LDA_imm8", 0], ["SEC"], ["SBC_dp", 0xBB], ["CLC"], ["ADC_imm8", 0x40], ["STA_long", port],
    ...send(0x71), ...send(0x3D),
    read, read, read, ["STA_long", firstLine], read, ["STA_long", firstLine + 1], read, read, read, read,
    ["REP", 0x20], ["LDA_long", firstLine], ["CLC"], ["ADC_imm", rows], ["STA_long", firstLine],
    ["SEP", 0x20], ...send(0x0A),
    ["LDA_long", firstLine], ["STA_long", port], ["LDA_long", firstLine + 1], ["STA_long", port],
    ["LDX_imm", 0], "row", ...copyPair(firstPair), ...copyPair(secondPair),
    ["INX"], ["INX"], ["INX"], ["INX"], ["CPX_imm", rows * rowBytes], ["BNE", "row"],
    ...Array<number>(8).fill(0x80).flatMap(send),
    ["REP", 0x30], ["PLY"], ["PLX"], ["PLA"], ["PLP"], ["JML", 0xC0D9F4],
  ]),
  routine(0xF7EE00, 0xF7EE26, [
    ["LDA", 0x14B2], ["BMI", "negative"], ["LSR"], ["BRA", "apply"],
    "negative", ["EOR_imm", 0xFFFF], ["INC"], ["LSR"], ["EOR_imm", 0xFFFF], ["INC"],
    "apply", ["CLC"], ["ADC", 0x14B0], ["STA", 0x14B0], ["CLC"], ["ADC_imm", 0x80],
    ["AND_imm", 0xFF00], ["XBA"], ["STA_dp", 0xBB], ["JML", 0xC0CE49],
  ]),
  routine(0xF7EF00, 0xF7EF13, [
    ["PHP"], ["REP", 0x20], ["LDA_dp", 0xBB], ["SEC"], ["SBC_imm", 0x40],
    ["AND_imm", 255], ["STA_dp", 0xBD], ["PLP"], ["JML", 0xF7EC00],
  ]),
  hook(0xC0C9CE, 0xF7EF40, 4),
  routine(0xF7EF40, 0xF7EF51, [
    ["JSL", 0x808F85], ["PHP"], ["REP", 0x20], ["PHA"], ["LDA_imm", 1],
    ["STA", 0x0B1D], ["PLA"], ["PLP"], ["RTL"],
  ]),
]
