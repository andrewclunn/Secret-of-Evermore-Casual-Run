import { hook, routine } from "../../src/cpu.ts"
import { write } from "../../src/patch.ts"

const boy = 0x4E89
const dog = 0x4F37
const apply = 0x8FC09A
const splitScript = 0x9446
const moxaStick = 0x0008
const cap = 999

export default [
  hook(0xD19D0C, 0xF51100, 4),
  write(0xD19D10, 0x60), // RTS from the original caller
  routine(0xF51100, 0xF5118D, [
    ["PHX"], ["PHY"], ["LDA_Y", 0x14], ["CMP_imm", splitScript], ["BEQ", "shared"],
    ["LDX_imm", 0x12], ["BRA", "advance"], "shared", ["LDX_imm", 0x10],
    "advance", ["LDA_Y", 0x14], ["INC"], ["INC"], ["STA_Y", 0x14],
    ["LDA_longX", 0x7E2F98], ["AND_imm", 255], ["TAX"],
    ["LDA_longX", 0xC45BA5], ["AND_imm", 255],
    // Multiply the table value by eight using 16x - 8x, then add the native result.
    ["ASL"], ["ASL"], ["ASL"], ["ASL"], ["STA_dp", 0x12], ["LSR"], ["STA_dp", 2],
    ["LDA_dp", 0x12], ["SEC"], ["SBC_dp", 2], ["STA_dp", 0x12],
    ["PHX"], ["PHY"], ["JSL", 0x80AD62], ["PLY"], ["PLX"], ["CLC"], ["ADC_dp", 0x12], ["PHA"],
    ["LDA_long", 0x7E2262], ["BIT_imm", moxaStick], ["BEQ", "plain"],
    ["PLA"], ["PHA"], ["LSR"], ["STA_dp", 10], ["PLA"], ["CLC"], ["ADC_dp", 10], ["BRA", "clamp"],
    "plain", ["PLA"], "clamp", ["CMP_imm", cap + 1], ["BCC", "target"], ["LDA_imm", cap],
    "target", ["PHA"], ["LDA_Y", 0x14], ["CMP_imm", splitScript + 2], ["BEQ", "split"],
    ["PLA"], ["LDY_imm", boy], ["JSL", apply], ["BRA", "done"],
    // For an odd amount the Boy receives the extra point.
    "split", ["PLA"], ["PHA"], ["INC"], ["LSR"], ["LDY_imm", boy], ["JSL", apply],
    ["PLA"], ["LSR"], ["LDY_imm", dog], ["JSL", apply],
    "done", ["PLY"], ["PLX"], ["SEC"], ["RTL"],
  ]),
]
