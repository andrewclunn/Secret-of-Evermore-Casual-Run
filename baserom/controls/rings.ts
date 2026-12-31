import { hook, routine, type Instruction } from "../../src/cpu.ts"

import { shortcutPad1Override } from "./state.ts"

const buttons = { start: 0x1000, x: 0x0040, y: 0x4000 }
const ring = { main: 0, item: 8, alchemy: 2 }
const boy = 0x4E89
const dog = 0x4F37
const owner = 0x05A7
const restoreBoy = 0x32F2
const open = 0xF50200

// TRB consumes a pressed bit and sets Z if it was absent. Order gives Start priority.
function shortcut(mask: number, input: number, selection: number, next: string): Instruction[] {
  return [
    ["LDA_imm", mask], ["TRB", input], ["BEQ", next], ["TRB", 0x00F6],
    ["LDA_imm", selection], ["STA_long", 0x7E4F19], ["JSL", open], ["RTL"],
  ]
}

function controller(site: number, entry: number, enabled: number, input: number) {
  return [
    hook(site, entry, 48),
    routine(entry, entry + 0x5D, [
      ["LDA_dp", 0xF2], ["BIT_imm", enabled], ["BEQ", "disabled"], ["STZ", shortcutPad1Override],
      ...shortcut(buttons.start, input, ring.main, "item"),
      "item", ...shortcut(buttons.x, input, ring.item, "alchemy"),
      "alchemy", ...shortcut(buttons.y, input, ring.alchemy, "none"),
      "none", ["RTL"],
      "disabled", ["LDA_imm", buttons.x], ["TRB", input], ["LDA_imm", buttons.y], ["TRB", input], ["RTL"],
    ]),
  ]
}

export default [
  ...controller(0xCFCDDD, 0xF50000, 1, 0x0104),
  ...controller(0xCFCF10, 0xF50100, 2, 0x00FE),
  routine(open, 0xF50233, [
    ["PHP"], ["REP", 0x30], ["PHA"], ["PHX"], ["PHY"], ["PHB"],
    ["LDA_imm", 0x1944], ["STA_long", 0x7E0B15], ["LDA_imm", 0x0E], ["STA_long", 0x7E0B17],
    ["JSL", 0x8CAC16], ["PLB"], ["REP", 0x30], ["PLY"], ["PLX"], ["PLA"], ["PLP"],
    ["LDA_imm", boy], ["STA", owner], ["LDA_imm", 2], ["TSB", 0x05A9],
    ["LDA_imm", 1], ["STA", shortcutPad1Override], ["RTL"],
  ]),

  // Temporarily give the Dog the equipment menu, then restore the Boy on return.
  hook(0xCE94C2, 0xF51320, 14, "JML"),
  routine(0xF51320, 0xF51335, [
    ["LDA_imm", 1], ["STA", restoreBoy], ["LDA_imm", dog], ["STA", owner],
    ["LDA_imm", 0x998C], ["STA_dp", 0x97], ["JML", 0xCE9297],
  ]),
  hook(0xCEAE2C, 0xF51300, 6),
  routine(0xF51300, 0xF51317, [
    ["JSL", 0xF00340], ["PHA"], ["BEQ", "done"], ["LDA", restoreBoy], ["BEQ", "done"],
    ["STZ", restoreBoy], ["LDA_imm", boy], ["STA", owner], "done", ["PLA"], ["RTL"],
  ]),
]
