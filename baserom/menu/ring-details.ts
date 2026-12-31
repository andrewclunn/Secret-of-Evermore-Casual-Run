// Experimental two-line ring labels. Opt-in only; not part of the 2.7 release.
import { boundedRoutine, hook } from "../../src/cpu.ts"
import { little, write, type Patch } from "../../src/patch.ts"

const drawText = 0x8c9e03
const entry = 0xf57000
const weapon = 0xf57100
const formula = 0xf57180
const format = 0xf57200
const armorComparison = 0xf57300
const pointers = 0xf57800
const strings = 0xf57a00
const detailTable = new Uint8Array(0x200)
const textPatches: Patch[] = []
let nextText = strings

function detail(ids: number[], text: string) {
  const address = nextText
  const bytes = [...Buffer.from(text, "ascii"), 0]
  textPatches.push(write(address, ...bytes))
  nextText += bytes.length
  for (const id of ids) detailTable.set(little(address & 0xffff), id)
}

// Player Status ($16/$18) and Weapon Skill ($26) intentionally have no second line.
detail([0x1a], "CPU behavior")
detail([0x1c], "Dog's equipment")
detail([0x1e], "Window appearance")
detail([0x22], "Targeting settings")
detail([0x40], "Bazooka")
detail([0x42, 0x44, 0x46], "Ammunition")
detail([0x20], "Boy's equipment")
detail([0x24], "Formulas and ingredients")
detail([0x8e], "Restores 80 HP")
detail([0x90], "Restores 200 HP")
detail([0x92], "Restores HP")
detail([0x94], "For the dog")
detail([0x96], "Return to area entrance")
detail([0x98], "Cures status ailments")
detail([0x9a], "Grants automatic revival")
detail([0x9c], "Summon an ally")
detail([0x9e], "Goods, charms and rare items")
detail([0xf0, 0xf2, 0xf4, 0xf6], "Call bead ally")
detail(Array.from({length: 16}, (_, i) => 0xf8 + i * 2), "Summon ability")
detail(Array.from({length: 40}, (_, i) => 0xa0 + i * 2), "Defense")

export default [
  // Slot zero has only $500 bytes of tile storage. 26*3*16 = $4E0.
  // Center the narrower 208px window; 24px high instead of 16.
  write(0xcea15e, ...little(3)),
  write(0xcea16a, ...little(26)),
  write(0xcea170, ...little(3)),
  write(0xcea176, ...little(24)),
  ...[0xcea417, 0xcea483, 0xcea54a, 0xcea633, 0xcea6fa, 0xcea7ec, 0xcea8b1, 0xcead18].map(site => hook(site, entry, 4)),
  hook(0xcea6ac, armorComparison, 4),
  // Call the original name renderer, then preserve its cursor, flags,
  // string pointer and registers while rendering the supplemental line.
  boundedRoutine(entry, weapon, [
    ["JSL", drawText],
    ["PHP"], ["REP", 0x30], ["PHA"], ["PHX"], ["PHY"],
    ["LDA", 0x034d], ["PHA"], ["LDA", 0x034f], ["PHA"],
    ["LDA", 0x035f], ["PHA"], ["LDA_dp", 0x22], ["PHA"],
    ["LDA_dp", 0x24], ["PHA"],
    // Selected icon = ring state [$95] + 4 + 2*selection.
    ["LDY_dp", 0x95], ["LDA_Y", 2], ["ASL"], ["CLC"], ["ADC_imm", 4],
    ["TAY"], ["LDA_indirectY", 0x95], ["TAX"],
    ["CMP_imm", 0x28], ["BCC", "static"], ["CMP_imm", 0x40], ["BCC", "weapon"],
    ["CMP_imm", 0x48], ["BCC", "static"], ["CMP_imm", 0x8e], ["BCC", "formula"],
    "static", ["CPX_imm", 0x200], ["BCS", "restore"],
    ["LDA_longX", pointers], ["BEQ", "restore"], ["STA_dp", 0x22],
    ["LDA_imm", 0xf5], ["STA_dp", 0x24], ["BRA", "draw"],
    "weapon", ["JSL", weapon], ["BRA", "draw"],
    "formula", ["JSL", formula],
    "draw", ["LDA_imm", 4], ["STA", 0x034d],
    ["LDA_imm", 12], ["STA", 0x034f],
    ["LDA_imm", 0x00b0], ["TRB", 0x035f],
    ["LDY_imm", 0x034d], ["JSL", drawText],
    "restore", ["PLA"], ["STA_dp", 0x24], ["PLA"], ["STA_dp", 0x22],
    ["PLA"], ["STA", 0x035f], ["PLA"], ["STA", 0x034f],
    ["PLA"], ["STA", 0x034d], ["PLY"], ["PLX"], ["PLA"], ["PLP"], ["RTL"],
  ]),
  boundedRoutine(weapon, formula, [
    ["LDA_longX", 0x8e8000], ["TAX"], ["LDA_longX", 0x8e0006], ["TAX"],
    ["LDA_longX", 0x7e0add], ["PHA"],
    ["AND_imm", 0xff], ["ORA_imm", 0x6400], ["STA_long", 0x004202],
    ["NOP"], ["NOP"], ["NOP"], ["NOP"],
    ["LDA_long", 0x004216], ["XBA"], ["AND_imm", 0xff], ["TAX"],
    ["PLA"], ["XBA"], ["AND_imm", 0xff], ["CMP_imm", 3], ["BCC", "leave"], ["LDX_imm", 100],
    "leave", ["JML", format],
  ]),
  boundedRoutine(formula, format, [
    ["LDA_longX", 0x8e8000], ["TAX"], ["LDA_longX", 0x8e0006], ["TAX"],
    ["LDA_longX", 0x7e2f98], ["PHA"], ["LDA_longX", 0x7e2f52],
    ["TAX"], ["PLA"], ["CMP_imm", 9], ["BCC", "leave"], ["LDX_imm", 100],
    "leave", ["JML", format],
  ]),
  // A = level; X = progress percent. A compact ASCII buffer in existing menu scratch.
  boundedRoutine(format, armorComparison, [
    ["AND_imm", 0xff], ["CMP_imm", 10], ["BCC", "level"], ["LDA_imm", 9],
    "level", ["ORA_imm", 0x30], ["XBA"], ["ORA_imm", 0x20], ["STA_long", 0x7e2ff6],
    ["LDA_imm", 0x764c], ["STA_long", 0x7e2ff4],
    ["LDA_imm", 0x2020], ["STA_long", 0x7e2ff8],
    ["TXA"], ["CMP_imm", 100], ["BCC", "percent"],
    ["LDA_imm", 0x414d], ["STA_long", 0x7e2ffa], ["LDA_imm", 0x0058],
    ["STA_long", 0x7e2ffc], ["BRA", "pointer"],
    "percent", ["LDX_imm", 0], "tens", ["CMP_imm", 10], ["BCC", "digits"],
    ["SEC"], ["SBC_imm", 10], ["INX"], ["BRA", "tens"],
    "digits", ["ORA_imm", 0x30], ["XBA"], ["STA_long", 0x7e2ffa],
    ["TXA"], ["ORA_imm", 0x30], ["SEP", 0x20], ["STA_long", 0x7e2ffa], ["REP", 0x20],
    ["LDA_imm", 0x0025], ["STA_long", 0x7e2ffc],
    "pointer", ["LDA_imm", 0x2ff4], ["STA_dp", 0x22], ["LDA_imm", 0x7e], ["STA_dp", 0x24], ["RTL"],
  ]),
  // Preserve native right-aligned armor comparison, but put it on row two.
  boundedRoutine(armorComparison, pointers, [
    ["PHA"], ["LDA_imm", 12], ["STA", 0x034f], ["PLA"], ["JML", drawText],
  ]),
  write(pointers, ...detailTable),
  ...textPatches,
]
