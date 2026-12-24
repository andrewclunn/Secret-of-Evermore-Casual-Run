import { hook, routine } from "../../src/cpu.ts"

const boy = 0x4E89
const dog = 0x4F37
const weapon = 0x0ABA
const bazooka = 0x1A
const charge = boy + 0x2E
const cap = 0x0400
const rate = 0x0A54
const directions = 0x0F00
const boyInput = 0x0EC6
const dogInput = 0x00FC
const metroplex = 0x48

export default [
  hook(0xCFCC77, 0xF50900, 8),
  routine(0xF50900, 0xF50926, [
    ["CPY_imm", boy], ["BNE", "normal"], ["LDA", weapon], ["CMP_imm", bazooka], ["BNE", "normal"],
    ["LDA", charge], ["BMI", "done"], ["CMP_imm", cap], ["BCC", "done"],
    ["LDA_imm", cap], ["STA", charge], "done", ["LDA_imm", 0], ["RTL"],
    "normal", ["JSL", 0xF002D0], ["RTL"],
  ]),
  // The dispatch at $F00B00 jumps here. Other weapons resume six bytes into that routine.
  routine(0xF50940, 0xF509A1, [
    ["LDA", weapon], ["CMP_imm", bazooka], ["BNE", "normal"],
    ["LDA_imm", 0x0800], ["TRB", boy + 0x12], ["LDA", charge], ["BMI", "done"],
    ["CMP_imm", cap], ["BCS", "limit"], ["LDA", boyInput],
    ["BIT", 0x0B23], ["BEQ", "done"], ["BIT", 0x0B25], ["BNE", "done"],
    // Triple the base rate. Actor flags $18 add one more unit of rate.
    ["LDA", rate], ["STA_dp", 0x12], ["ASL"], ["CLC"], ["ADC_dp", 0x12], ["STA_dp", 0x14],
    ["LDA_Y", 0x16], ["BIT_imm", 0x18], ["BEQ", "triple"],
    ["LDA_dp", 0x14], ["CLC"], ["ADC_dp", 0x12], ["BRA", "add"],
    "triple", ["LDA_dp", 0x14], "add", ["CLC"], ["ADC", charge], ["CMP_imm", cap], ["BCC", "store"],
    "limit", ["LDA_imm", cap], "store", ["STA", charge],
    "done", ["LDA", 0x0104], ["BIT_imm", directions], ["RTL"],
    "normal", ["LDA", boyInput], ["BIT", 0x0B25], ["JML", 0xF00B06],
  ]),

  // Metroplex movement test. Only change the returned mask, never the actor field.
  hook(0xCFB078, 0xF50D00, 6),
  routine(0xF50D00, 0xF50D3A, [
    ["PHP"], ["LDA_Y", 0x3C], ["BIT_imm", 0x4000], ["BNE", "test"],
    ["PHA"], ["LDA", 0x0ADB], ["CMP_imm", metroplex], ["BNE", "restore"],
    ["CPY_imm", boy], ["BEQ", "boy"], ["CPY_imm", dog], ["BNE", "restore"],
    ["LDA", dogInput], ["BRA", "input"], "boy", ["LDA", boyInput],
    "input", ["BIT", 0x0B23], ["BEQ", "restore"], ["BIT_imm", directions], ["BEQ", "restore"],
    ["PLA"], ["ORA_imm", 0x4000], ["BRA", "test"], "restore", ["PLA"],
    "test", ["PLP"], ["BIT_imm", 0x4000], ["RTL"],
  ]),
]
