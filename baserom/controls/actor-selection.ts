import { routine, type Instruction } from "../../src/cpu.ts"

const boy = 0x4E89
const dog = 0x4F37
const boyMode = 0x4FCF
const dogMode = 0x4F21
const leader = 0x0F42
const pending = 0xEA
const current = 0xEC
const script = 0x82
const resolvePending = 0xF00580
const resolveCurrent = 0xF0072D

// The VM has advanced past opcode $BE (disable Dog) when these native
// shuttle/fire-pit events reach the actor hook. Keep the low-word-only match.
export const leaderScriptExceptions = [
  { scene: "Desert of Doom south shuttle", map: 0x1B, trigger: 0x03FF, entry: 0xD6EC38, next: 0xD6EC6C },
  { scene: "Desert of Doom north shuttle", map: 0x1B, trigger: 0x03FC, entry: 0xD6ED74, next: 0xD6EDA8 },
  { scene: "Ebon Keep fire pit", map: 0x39, trigger: 0x0840, entry: 0xDAC43F, next: 0xDAC4F0 },
  { scene: "Prehistoria fire pits", map: 0x36, trigger: 0x0777, entry: 0xD7C7E2, next: 0xD7C881 },
  { scene: "Nobilia fire pit", map: 0x3A, trigger: 0x0846, entry: 0xD7C220, next: 0xD7C2C7 },
  { scene: "Crustacia fire pit", map: 0x04, trigger: 0x002A, entry: 0xD7BFE8, next: 0xD7C08F },
] as const

const exceptionChecks: Instruction[] = leaderScriptExceptions.flatMap(({next}, i): Instruction[] =>
  i === leaderScriptExceptions.length - 1
    ? [["CMP_imm", next & 0xFFFF]]
    : [["CMP_imm", next & 0xFFFF], ["BEQ", "done"]])

function consume(site: number, mode: number, owner: number, player: number, automatic: number) {
  return routine(site, site + 46, [
    ["PHA"], ["STZ_dp", 0xE8], ["LDA", mode], ["CMP_imm", 0xFFFF], ["BEQ", "automatic"],
    ["LDA_dp", 0xF2], ["BIT_imm", owner], ["BNE", "first"],
    ["LDA_imm", 0x4040], ["ORA", 0x0B25], ["TRB_dp", 0xFA], ["BRA", "resume"],
    "first", ["LDA_imm", 0x4040], ["ORA", 0x0B25], ["TRB_dp", 0xF6],
    "resume", ["PLA"], ["JML", player], "automatic", ["PLA"], ["JML", automatic],
  ])
}

function request(site: number, actor: number, resume: number, selected: number) {
  return routine(site, site + 44, [
    ["LDA", 0x28FF], ["BEQ", "check"], ["LDA", 0x294E], ["BEQ", "check"],
    ["LDA", 0x299D], ["BNE", "resume"],
    // Stack two return addresses. RTL increments the saved PC before execution.
    "check", ["PHK"], ["PER", site + 25], ["PEA", 0xB08E], ["JML", 0x8FABED],
    ["BCC", "select"], "resume", ["JML", resume],
    "select", ["PHA"], ["LDA_imm", actor], ["STA_dp", pending], ["PLA"], ["CLC"], ["JML", selected],
  ])
}

// The engine dispatches on twice the script byte. Save bit 7 in $8A.
// The second reader accepts $A0 as well as $A4 after the shift.
function operand(site: number, resolver: number, end: number) {
  const extra: Instruction[] = resolver === resolveCurrent ? [["CMP_imm8", 0xA0], ["BEQ", "resolve"]] : []
  return routine(site, end, [
    ["JSL", site + 8], ["STA_dp", 0x4C], ["TAY"], ["RTL"],
    ["SEP", 0x30], ["STZ_dp", 0x8A], ["LDA_indirectLong", script],
    ["INC_dp", script], ["BNE", "shift"], ["INC_dp", script + 1],
    "shift", ["ASL"], ["ROL_dp", 0x8A], ["CMP_imm8", 0xA4], ["BEQ", "resolve"],
    ...extra, ["JML", 0x8CEA5A],
    "resolve", ["TAX"], ["REP", 0x30], ["JSR", resolver], ["JML", 0x8CEF39],
  ])
}

export default [
  consume(0xF00270, boyMode, 1, 0x8FCD88, 0x8FD066),
  consume(0xF002A0, dogMode, 2, 0x8FCECC, 0x8FD0B0),
  routine(0xF002D0, 0xF002F4, [
    ["CPY_imm", boy], ["BCC", "no"], ["CPY_imm", boy], ["BEQ", "boy"],
    ["CPY_imm", dog], ["BNE", "no"], ["LDA", dogMode], ["BRA", "test"],
    "boy", ["LDA", boyMode], "test", ["CMP_imm", 0xFFFF], ["BNE", "no"],
    ["LDA_imm", 1], ["RTL"], "no", ["LDA_imm", 0], ["RTL"],
  ]),
  routine(0xF004E0, 0xF004F3, [
    ["STZ_dp", 2], ["LDA_dp", 0xE6], ["CMP_imm", 0x4242], ["BEQ", "leader"],
    ["LDA_dp", current], ["BNE", "done"], "leader", ["STZ_dp", 0xE6], ["LDA", leader], "done", ["RTL"],
  ]),
  request(0xF00500, boy, 0x8FCE1A, 0x8FCE89),
  request(0xF00540, dog, 0x8FCF4D, 0x8FCFC2),
  routine(0xF00530, 0xF00539, [["LDA_dp", 0x4C], ["STA_dp", pending], ["JSL", 0x8FAC84], ["RTL"]]),
  routine(0xF00570, 0xF00579, [["LDA_imm", 0x4242], ["STA_dp", 0xE6], ["JML", 0x8CCE5C]]),
  routine(resolvePending, 0xF0058C, [
    ["LDA_dp", pending], ["BNE", "save"], ["LDA", leader],
    "save", ["STA_dp", current], ["STA_dp", 2], ["RTS"],
  ]),
  routine(0xF005D0, 0xF005DD, [
    ["LDA_dp", pending], ["BNE", "save"], ["LDA", leader], "save", ["STA_dp", current], ["JML", 0x8FCD78],
  ]),
  operand(0xF00640, resolvePending, 0xF00669),
  operand(0xF00700, resolveCurrent, resolveCurrent),
  routine(resolveCurrent, 0xF00737, [
    ["LDA_dp", current], ["BNE", "save"], ["LDA", leader], "save", ["STA_dp", 2], ["RTS"],
  ]),
  routine(0xF00680, 0xF006C4, [
    ["PHA"], ["JSR", 0xF00790], ["BEQ", "exception"], ["PLA"], ["AND_imm", 3],
    ["CMP_imm", 3], ["BEQ", "leader"], ["BIT_imm", 1], ["BEQ", "checkDog"],
    ["LDA_long", 0x7E2261], ["BIT_imm", 2], ["BNE", "leader"], ["LDA_imm", boy], ["BRA", "save"],
    "checkDog", ["BIT_imm", 2], ["BEQ", "save"], ["LDA_long", 0x7E2261],
    ["BIT_imm", 1], ["BNE", "leader"], ["LDA_imm", dog], ["BRA", "save"],
    "leader", ["LDA", leader], "save", ["STA_dp", pending], ["STA_dp", current], ["JSL", 0x8FCD78], ["RTL"],
    "exception", ["PLA"], ["BRA", "leader"],
  ]),
  routine(0xF006D0, 0xF006E5, [
    ["CMP_imm", dog], ["BEQ", "remember"], ["CMP_imm", boy], ["BEQ", "remember"],
    "save", ["STA_dp", 2], ["STZ_dp", 4], ["RTL"],
    "remember", ["STA_dp", pending], ["STA_dp", current], ["BRA", "save"],
  ]),
  routine(0xF00740, 0xF0074F, [
    ["CPX_imm", 0xA4], ["BEQ", "pending"], ["LDA", leader], ["STA_dp", 2], ["RTL"],
    "pending", ["JSR", resolvePending], ["RTL"],
  ]),
  routine(0xF00780, 0xF0078D, [
    ["CPX_imm", 0x2DEC], ["BCC", "index"], ["LDX_imm", 0x2D9D],
    "index", ["LDA_dp", 0x26], ["ASL"], ["TAY"], ["RTL"],
  ]),
  // Compare only the low word of the script pointer. The caller tests Z.
  routine(0xF00790, 0xF007AF, [
    ["LDA_dp", script], ...exceptionChecks, "done", ["RTS"],
  ]),
  routine(0xF008E0, 0xF008EB, [
    ["CMP_imm", 0x238D], ["BNE", "resume"], ["STZ_dp", current], "resume", ["JML", 0x8CEA43],
  ]),
]
