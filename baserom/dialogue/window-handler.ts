import { hook, routine } from "../../src/cpu.ts"
import { windowNative, windowRecord, windowFlags } from "./window-record.ts"

const handler = 0xF7EBA8
const resolve = 0xF7EA00
const styleTable = 0xF7EB00
const firstSelector = 0x84
const borderlessSelector = 0x98

export default [
  hook(0xCCD8EF, handler, 7),

  // Check the synthetic X before resolving it to a real screen position.
  // The native continuation stores the returned flag in record +$2A.
  routine(handler, 0xF7EBCE, [
    ["PHP"], ["REP", 0x30], ["LDA_Y", windowRecord.x],
    ["CMP_imm", borderlessSelector], ["BNE", "ordinary"],
    ["JSL", resolve], ["LDA_imm", 0],
    ["STA_Y", windowRecord.marginX], ["STA_Y", windowRecord.marginY],
    ["LDA_imm", windowFlags.borderless], ["PLP"], ["RTL"],
    "ordinary", ["JSL", resolve], ["LDA_imm", 0], ["PLP"], ["RTL"],
  ]),

  // Eight bytes per style: X, background tile pattern, frame selector, reserved.
  // Leave literal X positions intact on the fallback path.
  routine(resolve, 0xF7EA52, [
    ["PHP"], ["REP", 0x30], ["PHX"], ["PHY"],
    ["LDA_Y", windowRecord.x], ["CMP_imm", firstSelector], ["BCC", "fallback"],
    ["CMP_imm", borderlessSelector + 1], ["BCS", "fallback"], ["SEC"],
    ["SBC_imm", firstSelector], ["ASL"], ["ASL"], ["ASL"], ["TAX"],
    ["LDA_longX", styleTable], ["STA_Y", windowRecord.x],
    ["LDA_longX", styleTable + 2], ["STA_long", windowNative.livePattern],
    ["LDA_longX", styleTable + 4], ["STA_long", windowNative.liveFrameSelector],
    ["BRA", "upload"],
    "fallback", ["LDA_imm", 0x19A4], ["STA_long", windowNative.livePattern],
    ["LDA_imm", 0x0E], ["STA_long", windowNative.liveFrameSelector],
    "upload", ["PHY"], ["JSL", windowNative.uploadFrame], ["PLY"],
    ["LDA_long", windowNative.livePattern], ["STA_Y", windowRecord.pattern],
    ["PLY"], ["PLX"], ["PLP"], ["RTL"],
  ]),
]
