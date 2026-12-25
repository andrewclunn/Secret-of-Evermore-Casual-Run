import { hook, routine, type Instruction } from "../../src/cpu.ts"

const actor = 0x4C
const x = 0x46
const y = 0x48
const length = 0x12
const list = 0x26
const last = 0x2429
const active = 0xFFFE
const idle = 0xFFFF
const resume = 0x8FACB1
const launch = 0xF5A1BE
const facing = 0xF5A0F4

const coordinates: Instruction[] = [
  ["LDA_Y", 0x1A], ["STA_dp", x], ["LDA_Y", 0x1C], ["STA_dp", y],
]
const divideBy16: Instruction[] = [["LSR"], ["LSR"], ["LSR"], ["LSR"]]
const context: Instruction[] = [
  ["LDA_Y", 0x1C], ["STA", 0x2423], ["LDA_Y", 0x18], ["AND_imm", 0x30],
  ...divideBy16, ["STA", 0x2425], ["LDA_Y", 0x18], ["AND_imm", 0x40], ["STA", 0x2427],
  ["JML", 0x8CCE5C],
]

// Both passes read six-byte rectangles. Each miss lands at the correct
// number of INYs to reach the next row, regardless of which edge failed.
function scan(): Instruction[] {
  return [
    "probe", ["LDA_dp", x], ...divideBy16, ["CLC"], ["ADC", 0x0F86], ["STA_dp", x],
    ["LDA_dp", y], ...divideBy16, ["CLC"], ["ADC", 0x0F88], ["STA_dp", y],
    ["LDY_imm", 0], ["SEP", 0x20],
    "row", ["CPY_dp", length], ["BCS", "exhausted"],
    ["LDA_dp", y], ["CMP_indirectLongY", list], ["BCC", "top"], ["INY"],
    ["LDA_dp", x], ["CMP_indirectLongY", list], ["BCC", "left"], ["INY"],
    ["LDA_dp", y], ["CMP_indirectLongY", list], ["BCS", "bottom"], ["INY"],
    ["LDA_dp", x], ["CMP_indirectLongY", list], ["BCS", "right"],
    ["REP", 0x20], ["INY"], ["LDA_indirectLongY", list], ["TAX"], ["LDY_dp", actor],
    ["LDA_dp", 0x14], ["BNE", "dispatch"], ["CPX", last], ["BEQ", "miss"], ["STX", last],
    "dispatch", ["JML", launch], ["NOP"], ["NOP"],
    // Preserve the trailing context writes at their original addresses.
    ...context,
    "top", ["INY"], "left", ["INY"], "bottom", ["INY"], "right", ["INY"], ["INY"], ["INY"],
    ["CPY_dp", length], ["BCC", "row"], "exhausted", ["REP", 0x20], "miss",
  ]
}

export default [
  hook(0xCFB08A, 0xF5A000, 4),
  routine(0xF5A000, facing, [
    ["LDA", 0x0ADB], ["CMP_imm", 0x48], ["BNE", "release"],
    ["LDY_dp", actor], ["CPY_imm", 0x4E89], ["BEQ", "boy"], ["CPY_imm", 0x4F37], ["BNE", "release"],
    ["LDA", 0x00FC], ["BRA", "check"], "boy", ["LDA", 0x0EC6],
    "check", ["BIT", 0x0B23], ["BEQ", "release"], ["LDA", 0x2834], ["BIT_imm", 2], ["BNE", "done"],
    ["CPY_imm", 0x4E89], ["BEQ", "boyDirection"], ["LDA", 0x00FC], ["BRA", "direction"],
    "boyDirection", ["LDA", 0x0EC6], "direction", ["BIT_imm", 0x0F00], ["BEQ", "release"],
    ...coordinates, ["LDA", 0x1069], ["STA_dp", list], ["LDA", 0x106A], ["STA_dp", list + 1],
    ["LDA", 0x1067], ["STA_dp", length], ["LDA_imm", 1], ["STA_dp", 0x14], ["BRA", "probe"],
    "done", ["RTL"], "release", ["LDA", last], ["CMP_imm", active], ["BNE", "resume"],
    ["LDA_imm", idle], ["STA", last], "resume", ["JML", resume],
    ...scan(), ["JML", facing],
  ]),
  routine(facing, launch, [
    ["LDY_dp", actor], ...coordinates, ["LDA_Y", 0x22], ["BEQ", "north"],
    ["CMP_imm", 8], ["BEQ", "south"], ["BCC", "east"],
    ["LDA_dp", x], ["SEC"], ["SBC_imm", 16], ["STA_dp", x], ["BRA", "probe"],
    "north", ["LDA_dp", y], ["SEC"], ["SBC_imm", 16], ["STA_dp", y], ["BRA", "probe"],
    "south", ["LDA_dp", y], ["CLC"], ["ADC_imm", 16], ["STA_dp", y], ["BRA", "probe"],
    "east", ["LDA_dp", x], ["CLC"], ["ADC_imm", 16], ["STA_dp", x],
    ...scan(), ["LDA_imm", idle], ["STA", last], ["JML", resume],
  ]),
  routine(launch, 0xF5A1F7, [
    ["LDA", last], ["CMP_imm", active], ["BEQ", "done"], ["LDA_imm", active], ["STA", last],
    ["LDA_dp", actor], ["STA_dp", 0xEA], ["LDA_Y", 0x1A], ["STA", 0x2421], ...context,
    "done", ["RTL"],
  ]),
]
