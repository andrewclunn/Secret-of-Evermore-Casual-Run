import { routine, type Instruction } from "../../src/cpu.ts"
import { line } from "../../src/patch.ts"

const assignment = 0xF2
const leader = 0x7E0F42
const unavailable = 0x7E2261
const boy = 0x4E89
const dog = 0x4F37
const start = 0x1000
const select = 0x2000
const boyHeld = 0x0EC6
const boyPressed = 0x0104
const dogHeld = 0xFC // also scratch space for the HUD address and input mask
const dogPressed = 0xFE
const readPad1 = 0xF00250
const readPad2 = 0xF00255

function sample(held: number, previous: number, read: number): Instruction[] {
  const pressed = held + 2
  return [
    ["LDA_dp", held], ["STA_dp", previous], ["EOR_dp", pressed],
    ["EOR_imm", 0xFFFF], ["STA_dp", pressed], ["JSR", read],
    ["STA_dp", held], ["AND_dp", pressed], ["STA_dp", pressed],
  ]
}

// Only replace the tile if the existing HUD tile belongs to the expected set.
function indicator(site: number, hidden: number, base: number, offset: number,
                   pad1: number, pad2: number, idle: number, first: number) {
  return routine(site, site + 53, [
    ["LDA_long", unavailable], ["BIT_imm", hidden], ["BNE", site + 53],
    ["LDA", base], ["CLC"], ["ADC_imm", offset], ["JSR", 0xF00900], ["BEQ", site + 53],
    ["LDA_dp", 0xFC], ["STA", 0x2116], ["TYA"], ["BIT_imm", pad1], ["BNE", "first"],
    ["BIT_imm", pad2], ["BNE", "second"], ["LDA_imm", idle], ["BRA", "draw"],
    "first", ["LDA_imm", first], ["BRA", "draw"], "second", ["LDA_imm", first + 1],
    "draw", ["STA", 0x2118],
  ])
}

export default [
  routine(0xF00000, 0xF00038, [
    ["LDA", 0xFFD9], ["CMP_imm", 0x3301], ["BNE", 0xF00038],
    ...sample(0xF4, 0xEE, readPad1),
    ["LDA", 0xFFCD], ["CMP", 0xFFCD], ["BNE", 0xF00038],
    ...sample(0xF8, 0xF0, readPad2),
  ]),
  // Bits 0/1 select Boy/Dog on pad 1, bits 2/3 on pad 2, bits 4/5 the leader.
  routine(0xF00038, 0xF0008D, [
    ["LDA_dp", assignment], ["TAY"], ["AND_imm", 15], ["BNE", "sync"],
    ["LDA_long", leader], ["CMP_imm", dog], ["BEQ", "startDog"],
    ["LDA_imm", 0x11], ["BRA", "init"], "startDog", ["LDA_imm", 0x22],
    "init", ["STA_dp", assignment], ["TAY"],
    "sync", ["LDA_long", leader], ["CMP_imm", dog], ["BEQ", "dog"],
    ["CMP_imm", boy], ["BNE", "done"], ["TYA"], ["BIT_imm", 0x10], ["BNE", "done"],
    ["BIT_imm", 5], ["BNE", "swapLeader"],
    "swapActor", ["BIT_imm", 3], ["BEQ", "pad2"], ["EOR_imm", 3], ["BRA", "swapLeader"],
    "pad2", ["EOR_imm", 12], ["BRA", "swapLeader"],
    "dog", ["TYA"], ["BIT_imm", 0x20], ["BNE", "done"], ["BIT_imm", 10], ["BEQ", "swapActor"],
    "swapLeader", ["EOR_imm", 0x30], ["STA_dp", assignment], ["TAY"], "done",
  ]),
  routine(0xF0008D, 0xF00129, [
    ["LDA", 0xFFCF], ["CMP", 0xFFCF], ["BNE", "apply"],
    ["LDA_dp", 0xE8], ["BEQ", "available"], ["BIT_imm", 2], ["BNE", "draw"],
    "apply", ["BRL", 0xF00193], "draw", ["BRL", 0xF00129],
    "available", ["LDA_long", unavailable], ["BIT_imm", 3], ["BNE", "draw"],
    // 2.6 jumps directly to pad 2 here. Keep the bypassed pad 1 block intact.
    ["BRA", "pad2"], ["NOP"], ["AND_imm", start], ["BEQ", "pad2"],
    ["LDA", 0xEE], ["AND_imm", start], ["BNE", "pad2"],
    ["TYA"], ["BIT_imm", 3], ["BEQ", "join1"], ["BIT_imm", 12], ["BEQ", "pad2"],
    ["AND_imm", 0xFFCC], ["STA_dp", assignment], ["AND_imm", 12], ["ASL"], ["ASL"],
    ["ORA_dp", assignment], ["STA_dp", assignment], ["TAY"], ["BRA", "pad2"],
    "join1", ["AND_imm", 12], ["LSR"], ["LSR"], ["EOR_imm", 3],
    ["ORA_dp", assignment], ["STA_dp", assignment], ["TAY"],
    "pad2", ["LDA", 0xFFD1], ["CMP", 0xFFD1], ["BNE", "done"],
    ["LDA", 0xF8], ["AND_imm", start], ["BEQ", "done"],
    ["LDA", 0xF0], ["AND_imm", start], ["BNE", "done"],
    ["TYA"], ["BIT_imm", 12], ["BEQ", "join2"], ["BIT_imm", 3], ["BEQ", "done"],
    ["AND_imm", 0xFFC3], ["STA_dp", assignment], ["AND_imm", 3],
    ["ASL"], ["ASL"], ["ASL"], ["ASL"], ["ORA_dp", assignment],
    ["STA_dp", assignment], ["TAY"], ["BRA", "done"],
    "join2", ["AND_imm", 3], ["ASL"], ["ASL"], ["EOR_imm", 12],
    ["ORA_dp", assignment], ["STA_dp", assignment], ["TAY"], "done",
  ]),
  indicator(0xF00129, 2, 0x051D, 0x0B40, 1, 4, 0x2BEB, 0x2BF9),
  indicator(0xF0015E, 1, 0x0561, 0x0B49, 2, 8, 0x6BEB, 0x2BFC),
  routine(0xF00193, 0xF00244, [
    ["TYA"], ["BIT_imm", 3], ["BEQ", "solo"], ["BIT_imm", 12], ["BEQ", "solo"],
    ["LDA_imm", 0xDFBF], ["BRA", "mask"], "solo", ["LDA_imm", 0xDFFF], "mask", ["STA_dp", 0xFC],
    // Route Boy first. Dog's held buttons replace the temporary mask.
    ["TYA"], ["BIT_imm", 1], ["BEQ", "boy2"],
    ["LDA_dp", 0xF6], ["AND_dp", 0xFC], ["STA", boyPressed], ["LDA_dp", 0xF4], ["BRA", "boyInput"],
    "boy2", ["BIT_imm", 4], ["BEQ", "noBoy"],
    ["LDA_dp", 0xFA], ["AND_dp", 0xFC], ["STA", boyPressed], ["LDA_dp", 0xF8],
    "boyInput", ["AND_dp", 0xFC], ["STA", boyHeld], ["LDA_imm", 0], ["BRA", "boyMode"],
    "noBoy", ["STZ", boyPressed], ["STZ", boyHeld], ["LDA_imm", 0xFFFF],
    "boyMode", ["STA_long", 0x7E4FCF],
    ["TYA"], ["BIT_imm", 2], ["BEQ", "dog2"],
    ["LDA_dp", 0xF6], ["AND_dp", 0xFC], ["STA_dp", dogPressed], ["LDA_dp", 0xF4], ["BRA", "dogInput"],
    "dog2", ["BIT_imm", 8], ["BEQ", "noDog"],
    ["LDA_dp", 0xFA], ["AND_dp", 0xFC], ["STA_dp", dogPressed], ["LDA_dp", 0xF8],
    "dogInput", ["AND_dp", 0xFC], ["STA_dp", dogHeld], ["LDA_imm", 0], ["BRA", "dogMode"],
    "noDog", ["STZ_dp", dogPressed], ["STZ_dp", dogHeld], ["LDA_imm", 0xFFFF],
    "dogMode", ["STA_long", 0x7E4F21],
    // Select from either pad takes priority over the Boy's other held buttons.
    ["LDA_dp", 0xF8], ["ORA_dp", 0xF4], ["AND_imm", select], ["BNE", "select"],
    ["ORA", boyHeld], "select", ["STA", boyHeld],
    ["TYA"], ["BIT_imm", 0x10], ["BEQ", "checkDog"], ["LDA_imm", boy], ["BRA", "save"],
    "checkDog", ["BIT_imm", 0x20], ["BEQ", "finish"], ["LDA_imm", dog], "save", ["STA_long", leader],
    "finish", ["LDA_imm", 1], ["STA_dp", 0xE8], ["LDA", 0xFFD9], ["CMP_imm", 0x3301],
    ["BNE", "stop"], ["RTL"], "stop", ["STP"],
  ]),
  line(0xF00244, 5, "EtRnX"),
  routine(0xF00249, 0xF0024A, [["RTS"]]),
  routine(0xF00900, 0xF00922, [
    ["STA", 0x2116], ["STA_dp", 0xFC], ["LDA", 0x2139], ["AND_imm", 0x03FF],
    ["CMP_imm", 0x03EB], ["BEQ", "allow"], ["CMP_imm", 0x03F9], ["BCC", "deny"],
    ["CMP_imm", 0x03FE], ["BCC", "allow"],
    "deny", ["LDA_imm", 0], ["RTS"], "allow", ["LDA_imm", 1], ["RTS"],
  ]),
]
