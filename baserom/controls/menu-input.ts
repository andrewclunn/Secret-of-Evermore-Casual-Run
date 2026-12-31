import { routine, type Instruction } from "../../src/cpu.ts"

import { shortcutPad1Override } from "./state.ts"

const assignment = 0xF2
const pad1 = 0xF6
const pad2 = 0xFA
const dog = 0x4F37
const filtered = 0xF00922
const menu = 0xF00939
const event = 0xF00965
const combined = 0xF0097A
const clearMenu = 0xF009A0
const clearEvent = 0xF009CF
const clearBoth = 0xF009E5
const prompt = 0xF51200

// Read paths share exits at $095F/$0962. Consume paths first pop the mask
// saved by PHA, then clear those bits in the chosen pad's pressed word.
function owners(clear = false): Instruction[] {
  return [
    ["LDA_dp", assignment], ["BIT_imm", 12], ["BEQ", clear ? 0xF009C7 : 0xF0095F],
    ["BIT_imm", 3], ["BEQ", clear ? 0xF009CB : 0xF00962],
  ]
}

function choosePad(): Instruction[] {
  return [
    ["LDA", 0x05A7], ["CMP_imm", dog], ["BEQ", "dog"],
    "boy", ["LDA_dp", assignment], ["BIT_imm", 1], ["BNE", "first"], ["BRA", "second"],
    "dog", ["LDA_dp", assignment], ["BIT_imm", 2], ["BNE", "first"], ["BRA", "second"],
  ]
}

function actor(field: number, clear = false): Instruction[] {
  return [
    ...owners(clear), ["LDA_dp", field], ["CMP_imm", dog],
    ["BEQ", clear ? 0xF009BE : 0xF00956], ["BRA", clear ? 0xF009B5 : 0xF0094D],
  ]
}

function mask(site: number, read: number, bits: number, show = false) {
  const draw: Instruction[] = show ? [["JSL", prompt]] : []
  return routine(site, site + 7 + (show ? 4 : 0), [
    ["JSR", read], ["AND_imm", bits], ...draw, ["RTL"],
  ])
}

function dispatch(site: number, read: number, idle: number, pressed: number) {
  return routine(site, site + 13, [
    ["JSR", read], ["BNE", "pressed"], ["JML", idle], "pressed", ["JML", pressed],
  ])
}

export default [
  routine(filtered, menu, [
    ["JSR", menu], ["PHA"], ["LDA_dp", assignment], ["BIT_imm", 12], ["BEQ", "solo"],
    ["BIT_imm", 3], ["BEQ", "solo"], ["PLA"], ["AND_imm", 0xFFBF], ["RTS"],
    "solo", ["PLA"], ["RTS"],
  ]),
  routine(menu, event, [
    ...owners(), ...choosePad(), "first", ["LDA_dp", pad1], ["RTS"], "second", ["JMP", 0x0328],
  ]),
  // Ring shortcuts temporarily override this pad 2 read. Consumption is unchanged.
  routine(0xF00328, 0xF00334, [
    ["LDA", shortcutPad1Override], ["BEQ", "second"], ["LDA_dp", pad1], ["BRA", "done"],
    "second", ["LDA_dp", pad2], "done", ["RTS"],
  ]),
  routine(event, combined, actor(0xEC)),
  routine(combined, 0xF0098B, [...owners(), ["LDA_dp", pad1], ["ORA_dp", pad2], ["RTS"]]),
  routine(0xF0098B, clearMenu, actor(0x4C)),
  routine(clearMenu, clearEvent, [
    ["PHA"], ...owners(true), ...choosePad(),
    "first", ["PLA"], ["TRB_dp", pad1], ["RTS"], "second", ["PLA"], ["TRB_dp", pad2], ["RTS"],
  ]),
  routine(clearEvent, clearBoth, [["PHA"], ...actor(0xEC, true)]),
  routine(clearBoth, 0xF00A00, [
    ["PHA"], ...owners(true), ["LDA_dp", pad1], ["ORA_dp", pad2], ["STA_dp", 0xE6],
    ["PLA"], ["TRB_dp", pad1], ["TRB_dp", pad2], ["TRB_dp", 0xE6], ["RTS"],
  ]),
  routine(0xF00A00, 0xF00A16, [["PHA"], ...actor(0x4C, true)]),

  // Entry points called from the original menu and system banks.
  routine(0xF00300, 0xF00310, [
    ["JSR", filtered], ["BEQ", "idle"], ["BIT_imm", 0x200], ["JML", 0x8EADCB],
    "idle", ["JML", 0x8EADBC],
  ]),
  routine(0xF00320, 0xF00327, [["JSR", filtered], ["BIT_imm", 0x200], ["RTL"]]),
  mask(0xF00338, filtered, 0x2000),
  mask(0xF00340, filtered, 0x1080),
  routine(0xF00350, 0xF0035C, [
    ["JSL", 0x808650], ["LDA_dp", 0xE8], ["ORA_imm", 2], ["STA_dp", 0xE8], ["RTL"],
  ]),
  routine(0xF00360, 0xF00364, [["JSR", clearMenu], ["RTL"]]),
  mask(0xF00370, menu, 0x1090, true),
  mask(0xF00380, menu, 0x9F80, true),
  routine(0xF00390, 0xF00397, [["JSR", menu], ["BIT_imm", 0x0500], ["RTL"]]),
  ...[0x0F00, 0x2000, 0x5000].map((bits, i) => {
    const site = 0xF003A0 + 16 * i
    return routine(site, site + 7, [["LDA_imm", bits], ["JSR", clearMenu], ["RTL"]])
  }),
  mask(0xF003D0, menu, 0x1F80, true),
  mask(0xF003E0, menu, 0x8F80, true),
  mask(0xF003F0, menu, 0x90F0, true),
  dispatch(0xF00400, menu, 0x8D92AC, 0x8D92F1),
  dispatch(0xF00410, menu, 0x8D95A4, 0x8D95E9),
  dispatch(0xF00420, menu, 0x8D988F, 0x8D98D4),
  mask(0xF00430, menu, 0x1090, true),
  dispatch(0xF00440, menu, 0x8CC1BD, 0x8CC1CC),
  mask(0xF00450, menu, 0x1FA0),
  routine(0xF00590, 0xF00594, [["JSR", clearEvent], ["RTL"]]),
  mask(0xF005A0, event, 0xD0C0),
  mask(0xF005B0, event, 0xDF00),
  dispatch(0xF005C0, event, 0x8DBA92, 0x8DBABA),
  mask(0xF00800, combined, 0xBFFF),
  ...[0x0300, 0x0C00, 0x0800].map((bits, i) => {
    const site = 0xF00810 + 16 * i
    return routine(site, site + 7, [["JSR", combined], ["BIT_imm", bits], ["RTL"]])
  }),
  routine(0xF00840, 0xF00844, [["JSR", clearBoth], ["RTL"]]),
  routine(0xF008D0, 0xF008D4, [["JSR", 0xF00A00], ["RTL"]]),
]
