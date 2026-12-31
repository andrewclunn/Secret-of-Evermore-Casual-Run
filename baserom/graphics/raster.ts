import { routine, type Instruction } from "../../src/cpu.ts"

// RETIRED v1.27–1.28 DSP-1 experiment. v1.29 restored native raster and yaw
// after deterministic post-flight Ring/menu rendering corruption.
// These preserved payloads have no active production hook. Do not reconnect
// them or enable DSP-1; see docs/mappings.md#withdrawn-dsp-1-flight-experiment.
// The live minimap initialization is in windwalker.ts, not part of this experiment.
const port = 0x006000
// Historical parameter/raster result workspace (not used by production flight).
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
  // v1.27: Parameter ($02) and Raster ($0A) generate four matrix words per scanline.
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
  // v1.27: half-rate signed yaw integrator. Native yaw restored at $C0CE35.
  routine(0xF7EE00, 0xF7EE26, [
    ["LDA", 0x14B2], ["BMI", "negative"], ["LSR"], ["BRA", "apply"],
    "negative", ["EOR_imm", 0xFFFF], ["INC"], ["LSR"], ["EOR_imm", 0xFFFF], ["INC"],
    "apply", ["CLC"], ["ADC", 0x14B0], ["STA", 0x14B0], ["CLC"], ["ADC_imm", 0x80],
    ["AND_imm", 0xFF00], ["XBA"], ["STA_dp", 0xBB], ["JML", 0xC0CE49],
  ]),
  // v1.28: restored native facing helper before calling the DSP renderer.
  routine(0xF7EF00, 0xF7EF13, [
    ["PHP"], ["REP", 0x20], ["LDA_dp", 0xBB], ["SEC"], ["SBC_imm", 0x40],
    ["AND_imm", 255], ["STA_dp", 0xBD], ["PLP"], ["JML", 0xF7EC00],
  ]),
]
