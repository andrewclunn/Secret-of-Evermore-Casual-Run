import { hook, routine } from "../../src/cpu.ts"
import { write } from "../../src/patch.ts"

const chooseBank = 0xF40000
const alternate = 0x10

function reader(site: number) {
  return [hook(site, chooseBank, 4), write(site + 4, 0x6B, ...Array(6).fill(0xEA))]
}

// Both readers redirect only bank F2. Matching offsets in F3 hold the alternate text.
export default [
  ...reader(0xCCCD0C), ...reader(0xCCCD4A),
  routine(chooseBank, 0xF4001F, [
    ["XBA"], ["AND_imm", 0xFF], ["CLC"], ["ADC_imm", 0xC0],
    ["CMP_imm", 0xF2], ["BNE", "store"], ["PHA"],
    ["LDA_long", 0x7E22E9], ["AND_imm", alternate], ["BEQ", "original"],
    ["PLA"], ["INC"], ["BRA", "store"], "original", ["PLA"],
    "store", ["STA_dp", 0x24], ["RTL"],
  ]),
]
