import { op, routine } from "../../src/cpu.ts"

const attack = 0x0A3F
const amount = 0x12

// Both character paths add one eighth, rounded down. Keep the fourth shift disabled.
function armorPolish(site: number) {
  return routine(site, site + 21, [
    ["LDA", 0x2261], ["BIT_imm", 0x20], ["BEQ", "plain"],
    ["LDA_dp", amount], ["LSR"], ["LSR"], ["LSR"], ["NOP"],
    ["CLC"], ["ADC_dp", amount], ["BRA", site + 21],
    "plain", ["LDA_dp", amount],
  ])
}

export default [
  // Ruby Heart. Reduce the stack value by 15 with the original negative-result fallback.
  routine(0xCFBA69, 0xCFBA7C, [
    ["LDA", 0x2262], ["BIT_imm", 0x20], ["BEQ", "done"],
    ["LDA_stack", 1], ["SEC"], ["SBC_imm", 15], ["BPL", "save"], ["TDC"],
    "save", ["STA_stack", 1], "done",
  ]),
  routine(0xCF845B, 0xCF84B4, [
    ["LDX", 0x0ABA], ["BEQ", 0xCF84B4], ["CPX_imm", 0x1A], ["BNE", "weapon"],
    // Bazooka uses the selected ammunition record in place of the normal sum.
    ["LDA", attack], ["CLC"], ["ADC_imm", 18], ["STA", 0x1468],
    ["LDA_long", 0x7E2349], ["AND_imm", 255], ["TAX"],
    ["LDA_longX", 0xC4388E], ["TAX"], ["LDA_longX", 0xC40000], ["BRA", "store"],
    "weapon", ["PHX"], ["LDA_longX", 0xC43874], ["TAX"],
    ["LDA_longX", 0xC40000], ["STA_dp", amount], ["CLC"], ["ADC", attack],
    ["STA", attack], ["PLX"],
    // Silver Sheath adds a quarter of weapon power for group zero.
    ["LDA_longX", 0xC459DC], ["CMP_imm", 0], ["BNE", 0xCF84B4],
    ["LDA", 0x2262], ["BIT_imm", 0x40], ["BEQ", 0xCF84B4],
    ["LDA_dp", amount], ["LSR"], ["LSR"], ["CLC"], ["ADC", attack],
    "store", ["STA", attack], ["NOP"], ["NOP"],
  ]),
  armorPolish(0xCF84D7), armorPolish(0xCF864F),
  routine(0xCF866B, 0xCF8687, [
    ["LDX", 0x2363], ["CPX_imm", 12], ["BNE", 0xCF8687],
    ["LDA_imm", 70], ["CLC"], ["ADC", 0x0A89], ["STA", 0x0A89],
    ["LDA_imm", 180], ["CLC"], ["ADC", 0x0A8B], ["STA", 0x0A8B],
  ]),
  // Moxa Stick adds half the original amount, discarding the low bit.
  routine(0xD19DC8, 0xD19DD1, [
    ["LDA_dp", 10], ["LSR"], ["NOP"], ["CLC"], ["ADC_dp", 10], ["STA_dp", 10],
  ]),
  op(0xD1AF6C, "CMP_imm", 3600), // Atlas
  op(0xD1AFD2, "CMP_imm", 1800), // Barrier
]
