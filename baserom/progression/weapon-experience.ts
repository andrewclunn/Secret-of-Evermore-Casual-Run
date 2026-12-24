import { hook, routine, type Instruction } from "../../src/cpu.ts"

const award = 0x8F973E
const equipped = 0x0ABA
const saved = 0xBF20
const entry = 0xC57410
const reflection = 0xFC9357

// IDs index the same pointer table as combat/equipment.ts.
// The original code temporarily equips each weapon during the native award.
function family(...ids: number[]): Instruction[] {
  return ids.flatMap((id): Instruction[] => [
    ["LDA_imm", id], ["STA", equipped], ["JSL", award],
  ])
}

export default [
  ...[0xCFB716, 0xCFB71C, 0xCFB79A].map(site => hook(site, entry, 4)),
  hook(0xCFB777, reflection, 4),
  routine(entry, 0xC574DA, [
    ["LDA", saved], ["PHA"], ["LDX", equipped], ["STX", saved],
    // The Bazooka branch reuses the zero flag at the second BEQ.
    ["CPX_imm", 0x1A], ["BEQ", "checkLevel"],
    ["LDA_X", 0x0ADD], ["AND_imm", 0xFF00], ["CMP_imm", 0x0300],
    "checkLevel", ["BEQ", "skipAward"],
    ["LDA_X", 0x0ADD], ["AND_imm", 0x000C], ["CMP_imm", 0], ["BEQ", "group"],
    ["JSL", award], "skipAward", ["BRA", "finishSword"],
    "group", ["LDA", saved], ["DEC"], ["AND_imm", 0x18], ["CMP_imm", 0], ["BNE", "next"],
    ...family(2, 4, 6, 8), // swords
    "finishSword", ["BRA", "restore"],
    "next", ["LDA", saved], ["DEC"], ["AND_imm", 0x10], ["CMP_imm", 0], ["BNE", "spears"],
    ...family(10, 12, 14, 16), // axes
    ["BRA", "restore"],
    "spears", ...family(18, 20, 22, 24),
    "restore", ["LDA", saved], ["STA", equipped], ["PLA"], ["STA", saved], ["RTL"],
  ]),
]
