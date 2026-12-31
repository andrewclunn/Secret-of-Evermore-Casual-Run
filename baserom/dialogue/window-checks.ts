import { routine, type Instruction } from "../../src/cpu.ts"
import { legacyClass, legacyLayouts, windowNative, windowRecord, type LegacyClass } from "./window-record.ts"

const clear: Instruction[] = [
  ["JSL", windowNative.clearInterior], ["PHY"], ["JSL", windowNative.commitClear], ["PLY"],
]

// The original Phase 2 dispatcher called these with a presentation class.
// Its reader and display hooks were retired before v1.33; only the close hook
// below is live. The fourth comparison's original return bytes were overwritten.
function check(kind: LegacyClass, partial = false) {
  const { comparison: site, x, y, width, height, flags } = legacyLayouts[kind]
  const fields = [
    [windowRecord.x, x], [windowRecord.y, y], [windowRecord.width, width],
    [windowRecord.height, height], [windowRecord.flags, flags],
  ]
  const code: Instruction[] = []
  for (const [offset, value] of fields) {
    code.push(["LDA", windowRecord.first + offset], ["CMP_imm", value])
    if (!partial || offset !== windowRecord.flags) code.push(["BNE", site + 44])
  }
  if (!partial) code.push(["LDA_imm", 1], ["RTS"], ["LDA_imm", 0], ["RTS"])
  return routine(site, site + (partial ? 38 : 48), code)
}

export default [
  // Both $54 (selected slot) and $55 (slot zero) converge here. Preserve
  // the native clear/commit, then unconditionally erase the owning container.
  routine(0xCCD991, 0xCCD99E, [
    ["JSL", 0xF76900], ["PLB"], ["SEC"], ["RTS"],
    ["NOP"], ["NOP"], ["NOP"], ["NOP"], ["NOP"], ["NOP"],
  ]),
  routine(0xF76900, 0xF7690F, [...clear, ["JSL", windowNative.eraseContainer], ["RTL"]]),

  // Retained local routines from the superseded display-time dispatcher.
  routine(0xF7690F, 0xF7691D, [
    ["LDY", windowRecord.current], ...clear, ["RTS"],
  ]),
  routine(0xF7691D, 0xF76938, [
    ["LDY_imm", windowRecord.first], ...clear,
    ["LDY_imm", windowRecord.first + windowRecord.stride], ...clear, ["RTS"],
  ]),
  routine(0xF76938, 0xF7694B, [
    ["CMP_imm", legacyClass.lowerRightSpeaker], ["BEQ", legacyLayouts[legacyClass.lowerRightSpeaker].comparison],
    ["CMP_imm", legacyClass.upperLeftSpeaker], ["BEQ", legacyLayouts[legacyClass.upperLeftSpeaker].comparison],
    ["CMP_imm", legacyClass.lowerNarration], ["BEQ", legacyLayouts[legacyClass.lowerNarration].comparison],
    ["JSR", legacyLayouts[legacyClass.centerNarration].comparison], ["RTS"],
  ]),
  check(legacyClass.lowerRightSpeaker),
  check(legacyClass.upperLeftSpeaker),
  check(legacyClass.lowerNarration),
  check(legacyClass.centerNarration, true),
]
