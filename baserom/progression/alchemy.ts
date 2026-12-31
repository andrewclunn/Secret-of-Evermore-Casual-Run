import { routine, type Instruction } from "../../src/cpu.ts"
import { little, write } from "../../src/patch.ts"

// Formula offsets are byte indices into three parallel word tables.
// Family IDs select both a match word and a bit at $253D.
export const families = [
  [0x0000, 0x20], [0xA100, 1], [0xA200, 2], [0xA300, 4], [0xA400, 8], [0xA500, 16],
] as const
export const formulas: [name: string, family: 0 | 1 | 2 | 3 | 4 | 5][] = [
  ["Acid Rain", 2], // $00
  ["Atlas", 1], // $02
  ["Barrier", 1], // $04
  ["Call Up", 4], // $06
  ["Corrosion", 5], // $08
  ["Crush", 5], // $0A
  ["Cure", 3], // $0C
  ["Defend", 1], // $0E
  ["Double Drain", 5], // $10
  ["Drain", 5], // $12
  ["Energize", 1], // $14
  ["Escape", 4], // $16
  ["Explosion", 5], // $18
  ["Fireball", 2], // $1A
  ["Fire Power", 2], // $1C
  ["Flash", 2], // $1E
  ["Force Field", 1], // $20
  ["Hard Ball", 5], // $22
  ["Heal", 3], // $24
  ["Lance", 5], // $26
  ["Laser (unused formula slot)", 0], // $28; native name pointer $C45D31
  ["Levitate", 4], // $2A
  ["Lightning Storm", 2], // $2C
  ["Miracle Cure", 3], // $2E
  ["Nitro", 5], // $30
  ["One Up", 3], // $32
  ["Reflect", 1], // $34
  ["Regrowth", 3], // $36
  ["Revealer", 4], // $38
  ["Revive", 3], // $3A
  ["Slow Burn", 2], // $3C
  ["Speed", 1], // $3E
  ["Sting", 5], // $40
  ["Stop", 4], // $42
  ["Super Heal", 3], // $44
]
const tags = 0xC57530
const level = 0x2F98
const xp = 0x2F52
const scratch = 0xBF20
const ticks = 0xC45B9C
const phase = 0x253D
const award = 0xC57680

function scan(): Instruction[] {
  return [
    ["LDX_imm", 0], "scan", ["LDA_longX", tags], ["CMP", scratch], ["BNE", "next"],
    ["JSL", award], "next", ["INX"], ["INX"], ["CPX_imm", formulas.length * 2], ["BNE", "scan"],
  ]
}

export default [
  write(tags, ...formulas.flatMap(([, id]) => little(families[id][0]))),
  // The US level-up path reaches 10 before its store. Keep A intact
  // when branching to the shared award hook. The store is bypassed.
  routine(0xD1CD8D, 0xD1CD99, [
    ["LDA_X", level], ["INC"], ["CMP_imm", 10], ["BEQ", 0xD1CDC6], ["STA_X", level],
  ]),
  routine(0xD1CDC6, 0xD1CDCC, [["JSL", 0xF60000], ["PLY"], ["NOP"]]),
  routine(0xF60000, 0xF6009F, [
    ["CMP_imm", 0], ["BNE", "cast"], ["JML", 0xC57610],
    "cast", ["TAY"], ["LDA", scratch], ["PHA"], ["PHX"],
    ["LDA_longX", 0x7E0000 + level], ["CMP_imm", 9], ["BEQ", "restore"],
    ["TYA"], ["STA_X", xp], ["LDA_longX", tags], ["PHA"],
    ...families.flatMap(([tag], i): Instruction[] => [["CMP_imm", tag], ["BEQ", "family" + i]]),
    ["BRA", "unknown"],
    ...families.flatMap(([, mask], i): Instruction[] => ["family" + i, ["LDA_imm", mask], ["BRA", "toggle"]]),
    "toggle", ["STA", scratch], ["SEP", 0x20], ["LDA", phase], ["EOR", scratch], ["STA", phase],
    ["AND", scratch], ["BNE", "wait"],
    // Only the transition back to zero runs the shared award loop.
    ["REP", 0x20], ["PLA"], ["STA", scratch], ...scan(), ["BRA", "restore"],
    "wait", ["REP", 0x20], ["PLA"], ["BRA", "restore"], "unknown", ["PLA"],
    "restore", ["PLX"], ["PLA"], ["STA", scratch], ["REP", 0x20], ["RTL"],
  ]),
  // Retain the older entry and its full comparison path.
  routine(0xC57610, 0xC5766A, [
    ["TAY"], ["LDA", scratch], ["PHA"], ["CPY_imm", 0], ["BEQ", "store"],
    ["LDA_longX", 0x7E0000 + level], ["CMP_imm", 9], ["BEQ", "leave"],
    ["PHX"], ["TAX"], ["LDA_longX", ticks], ["PLX"], ["AND_imm", 255],
    "double", ["ASL"], ["STA", scratch], ["CPY", scratch], ["BEQ", "share"],
    ["CMP_imm", 99], ["BPL", "store"], ["BRA", "double"],
    "store", ["TYA"], ["STA_X", xp], "leave", ["BRA", "restore"],
    "share", ["LDA_longX", tags], ["STA", scratch], ["PHX"], ...scan(), ["PLX"],
    "restore", ["PLA"], ["STA", scratch], ["REP", 0x20], ["RTL"],
  ]),
  routine(award, 0xC576A4, [
    ["LDY_X", level], ["CPY_imm", 9], ["BEQ", "done"],
    ["PHX"], ["TYX"], ["LDA_longX", ticks], ["PLX"], ["AND_imm", 255],
    ["ADC_X", xp], ["CMP_imm", 100], ["BMI", "store"],
    ["INY"], ["TYA"], ["STA_X", level], ["TDC"],
    "store", ["STA_X", xp], "done", ["RTL"],
  ]),
]
