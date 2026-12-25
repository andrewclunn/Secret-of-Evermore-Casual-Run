import { routine, type Instruction } from "../../src/cpu.ts"

const refresh: Instruction[] = [
  ["JSL", 0x8CADE5], ["PHY"], ["JSL", 0x8CC55D], ["PLY"],
]

// Compare the active window against the dimensions of the four D2 inline boxes.
// Only the first three comparisons have a stored return sequence.
function check(site: number, x: number, y: number, width: number, height: number, mode: number, partial = false) {
  const fields = [[0x363, x], [0x361, y], [0x369, width], [0x36B, height], [0x377, mode]]
  const code: Instruction[] = []
  for (const [address, value] of fields) {
    code.push(["LDA", address], ["CMP_imm", value])
    if (!partial || address !== 0x377) code.push(["BNE", site + 44])
  }
  if (!partial) code.push(["LDA_imm", 1], ["RTS"], ["LDA_imm", 0], ["RTS"])
  return routine(site, site + (partial ? 38 : 48), code)
}

export default [
  routine(0xCCD991, 0xCCD99E, [
    ["JSL", 0xF76900], ["PLB"], ["SEC"], ["RTS"],
    ["NOP"], ["NOP"], ["NOP"], ["NOP"], ["NOP"], ["NOP"],
  ]),
  routine(0xF76900, 0xF7690F, [...refresh, ["JSL", 0x8CADF6], ["RTL"]]),
  routine(0xF7690F, 0xF76938, [
    ["LDY", 0x008E], ...refresh, ["RTS"],
    ["LDY_imm", 0x034D], ...refresh, ["LDY_imm", 0x0379], ...refresh, ["RTS"],
  ]),
  routine(0xF76938, 0xF7694B, [
    ["CMP_imm", 1], ["BEQ", 0xF7694B], ["CMP_imm", 2], ["BEQ", 0xF7697B],
    ["CMP_imm", 3], ["BEQ", 0xF769AB], ["JSR", 0xF769DB], ["RTS"],
  ]),
  check(0xF7694B, 10, 10, 20, 8, 0),
  check(0xF7697B, 2, 2, 20, 8, 0),
  check(0xF769AB, 6, 21, 20, 6, 1),
  check(0xF769DB, 4, 10, 24, 6, 1, true),
]
