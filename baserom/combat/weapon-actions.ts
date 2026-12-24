import { hook, routine } from "../../src/cpu.ts"

// Charge in Y selects the multiplier. Preserve the order of shifts, rounding
// and carry. In particular the upper path uses CLC before the subtraction.
const multiplier = 0xC574F0
const ammoType = 0x2349
const ammoCounts = 0x2345
const empty = 0x3EEE
const firstShot = 0x41CA
const afterShots = 0x41FA

export default [
  hook(0xCFC04B, multiplier, 26),
  routine(multiplier, 0xC5751E, [
    ["CPY_imm", 0x200], ["BMI", "quarter"],
    ["CPY_imm", 0x400], ["BMI", "half"],
    ["CPY_imm", 0x800], ["BMI", "full"],
    ["LSR"], ["LSR"], ["STA_dp", 0x12], ["ASL"], ["ASL"], ["ASL"],
    ["CPY_imm", 0xC00], ["BMI", "subtract"],
    ["CLC"], ["ADC_dp", 0x12], ["CLC"], ["ADC_dp", 0x12], ["CLC"], ["ADC_dp", 0x12],
    "full", ["BRA", "finish"],
    "quarter", ["LSR"], "half", ["LSR"], "finish", ["BRA", "done"],
    "subtract", ["CLC"], ["SBC_dp", 0x12], "done", ["RTL"],
  ]),

  // Four JSLs in reflection/record-reads.ts supply the action words.
  // Reuse carry from the last CMP after setting actor bit $0200.
  routine(0xD082E0, 0xD082F8, [
    ["CMP_imm", 0x400], ["BCC", 0xD0830A], ["CMP_imm", 0x800], ["BCC", 0xD08304],
    ["CMP_imm", 0xC00], ["LDA_Y", 0x14], ["ORA_imm", 0x0200], ["STA_Y", 0x14], ["BCC", 0xD082FE],
  ]),
  ...[0xD082FC, 0xD08302, 0xD08308].map(site => routine(site, site + 2, [["BRA", 0xD0830E]])),
  routine(0xD0830E, 0xD08359, [
    ["BEQ", "done"], ["CMP_imm", afterShots], ["BCS", "action"], ["CMP_imm", firstShot], ["BCC", "action"],
    // Only the selected ammunition byte is decremented.
    ["PHA"], ["LDA", ammoType], ["AND_imm", 0xFE], ["LSR"], ["TAX"],
    ["LDA_X", ammoCounts], ["AND_imm", 255], ["BNE", "consume"],
    ["PLA"], ["LDA_imm", empty], ["BRA", "action"],
    "consume", ["SEP", 0x20], ["DEC"], ["STA_X", ammoCounts], ["REP", 0x30], ["PLA"],
    "action", ["TAX"], ["LDA_longX", 0xC40002], ["BIT_imm", 0x4000], ["BEQ", "resume"],
    ["STX_dp", 0x12], ["LDX_Y", 0x22], ["LDA_longX", 0x90815B], ["STA_Y", 0x22], ["LDX_dp", 0x12],
    "resume", ["JMP", 0x811B], "done", ["RTL"], ["NOP"], ["NOP"], ["NOP"],
  ]),
]
