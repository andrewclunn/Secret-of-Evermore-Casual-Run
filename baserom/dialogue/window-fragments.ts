import { routine, type Instruction } from "../../src/cpu.ts"
import { little, write } from "../../src/patch.ts"
import { windowNative, windowRecord } from "./window-record.ts"

// $F7EA52–$F7EAA9 are exactly the surviving tail of the v1.22 Theme
// Batch 1 marker bridge, which the shorter table-driven v1.24 bridge replaced.
// Preserve the preceding unidentified fragment and the tail without reconnecting them.
const pattern = windowNative.livePattern
const frameSelector = windowNative.liveFrameSelector
const upload = 0xF7EA9A
function style(tilePattern: number, frame: number): Instruction[] {
  return [["LDA_imm", tilePattern], ["STA_long", pattern], ["LDA_imm", frame], ["STA_long", frameSelector]]
}

// All 43 encoded TEXT operands were classified as upper-left speaker by the
// retired dispatcher. Their separate list's original consumer is still unknown.
const dialogueIds = [
  0x0D11, 0x0D23, 0x10D4, 0x1200, 0x1218, 0x123C, 0x129F, 0x12B4,
  0x12D2, 0x12DE, 0x15F0, 0x1602, 0x1608, 0x162C, 0x164A, 0x1650,
  0x1674, 0x1689, 0x169E, 0x16F2, 0x1701, 0x1704, 0x1770, 0x1AAF,
  0x1B21, 0x1BAE, 0x1BB7, 0x1BBA, 0x1BC0, 0x1BDE, 0x1BFF, 0x1C08,
  0x1C2C, 0x1CBF, 0x1EDE, 0x1FDD, 0x1FE6, 0x2088, 0x208E, 0x20B5,
  0x20C4, 0x20CD, 0x20D3,
]

export default [
  write(0xF7E9E6, 8, 0),
  routine(0xF7E9E8, 0xF7EA00, [
    ["STA_Y", windowRecord.height], ["LDA_imm", 64], ["STA_Y", windowRecord.pixelHeight], ["LDA_imm", 0], ["STA_Y", windowRecord.tileAttributes],
    ["LDA", 0x0B15], ["STA_Y", windowRecord.pattern], ["LDA_imm", 0],
  ]),
  write(0xF7EA52, 0x7E),
  routine(0xF7EA53, 0xF7EAAA, [
    ["LDA_imm", 14], ["STA_long", frameSelector], ["BRA", upload],
    ...style(0x1934, 20), ["BRA", upload],
    ...style(0x19A4, 12), ["BRA", upload],
    ...style(0x19A4, 16), ["BRA", upload],
    ...style(0x19A4, 20),
    ["JSL", windowNative.uploadFrame], ["LDA_long", pattern], ["STA_Y", windowRecord.pattern],
    ["PLB"], ["PLY"], ["PLX"], ["PLP"], ["RTL"],
  ]),
  write(0xF7EAAA, ...dialogueIds.flatMap(id => little(id))),
]
