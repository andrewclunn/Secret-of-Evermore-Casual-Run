import { hook, routine, type Instruction } from "../../src/cpu.ts"
import { table, stride } from "./loot.ts"

const threshold = 0xF51000
const lookup = 0xF16000
const chance = 0x12
const maxChance = 112
const weight = { currency: 7, ingredient: 4, trade: 2 }
const statuses = [0x46, 0x4C, 0x52, 0x58]
function checkStatus(offset: number): Instruction[] {
  return [["LDA_Y", offset], ["JSR", "status"]]
}

export default [
  // The caller compares a seven-bit roll against A. Only replace the native 8.
  hook(0xD08567, threshold, 4),
  routine(threshold, 0xF51056, [
    ["LDA_longX", 0x8E0029], ["AND_imm", 255], ["CMP_imm", 8], ["BEQ", "adjust"], ["RTL"],
    "adjust", ["PHX"], ["LDA_imm", 16], ["STA_dp", chance],
    ...statuses.flatMap(checkStatus),
    ["LDA_dp", chance], ["CMP_imm", maxChance], ["BCC", "return"],
    ["LDA_imm", maxChance], ["STA_dp", chance],
    "return", ["LDA_dp", chance], ["PLX"], ["RTL"],
    "status", ["AND_imm", 0x7FFF], ["CMP_imm", 0x98], ["BCS", "next"],
    ["TAX"], ["LDA_longX", 0x91AE37], ["CMP_imm", 2], ["BNE", "next"],
    ["LDA_dp", chance], ["CLC"], ["ADC_imm", 32], ["STA_dp", chance],
    "next", ["RTS"],
  ]),

  // The caller has already rolled for remains. Choose their contents by map.
  hook(0xD0857B, lookup, 12),
  routine(lookup, 0xF16086, [
    ["PHP"], ["REP", 0x30], ["PHX"],
    ["LDA_long", 0x7E0ADB], ["AND_imm", 255], ["PHA"], ["LDX_imm", 0],
    "scan", ["LDA_longX", table], ["CMP_imm", 0xFFFF], ["BEQ", "native"],
    ["CMP_stack", 1], ["BEQ", "found"],
    ["TXA"], ["CLC"], ["ADC_imm", stride], ["TAX"], ["BRA", "scan"],
    "found", ["PLA"],
    ["LDA_imm", weight.currency], ["STA_long", 0x7E239B],
    ["LDA_imm", weight.ingredient], ["STA_long", 0x7E239D],
    ["LDA_imm", weight.trade], ["STA_long", 0x7E239F],
    ["LDA_imm", 1], ["STA_long", 0x7E23A1],
    ["LDA_longX", table + 2], ["STA_long", 0x7E23A7],
    ["LDA_longX", table + 4], ["STA_long", 0x7E23A3],
    ["LDA_imm", 2], ["STA_long", 0x7E23A9],
    ["LDA_longX", table + 6], ["STA_long", 0x7E23A5],
    ["LDA_imm", 1], ["STA_long", 0x7E23AB],
    ["LDA_imm", 0x40], ["STA_Y", 0x68], ["LDA_imm", 0x172B], ["STA_Y", 0x66],
    ["PLX"], ["PLP"], ["RTL"],
    "native", ["PLA"], ["LDA", 0x0EA2], ["STA_Y", 0x68], ["LDA", 0x0EAC], ["STA_Y", 0x66],
    ["PLX"], ["PLP"], ["RTL"],
  ]),
]
