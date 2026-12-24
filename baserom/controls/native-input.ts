import { routine } from "../../src/cpu.ts"

const boyHeld = 0x0EC6
const dogHeld = 0x00FC
const dogPressed = 0x00FE
const directions = 0x0F00
const rightShoulder = 0x0010
const firstMask = 0x0B23
const secondMask = 0x0B25

function chargeCheck(at: number, held: number) {
  return routine(at, at + 8, [
    ["LDA", held], ["BIT", secondMask], ["BEQ", at + 22],
  ])
}

// Enter immediately after the stamina helper. Its final BIT supplies Z.
function resume(at: number) {
  return routine(at, at + 15, [
    ["BEQ", at + 15], ["BIT", firstMask], ["BEQ", "alternate"],
    ["JML", 0x90824B], "alternate", ["JML", 0x9082A8],
  ])
}

function sniff(at: number, held: number, destination: number) {
  return routine(at, at + 11, [
    ["LDA", held], ["BIT_imm", rightShoulder], ["BEQ", at + 11], ["JMP", destination],
  ])
}

export default [
  // On actor switch, bypass the gauge write and retain the old actor's $98 field.
  routine(0xCCF1D8, 0xCCF1E3, [
    ["LDA_imm", 0x400], ["CMP_Y", 0x2E], ["BRA", 0xCCF1E3], ["STA_Y", 0x2E],
  ]),
  routine(0xCCF1F4, 0xCCF1FA, [["LDA_imm", 0xFFFF], ["NOP"], ["NOP"], ["NOP"]]),

  routine(0xCFCD99, 0xCFCDA1, [["LDA", secondMask], ["BIT", boyHeld], ["BNE", 0xCFCDBC]]),
  chargeCheck(0xCFCE5E, boyHeld),
  chargeCheck(0xCFCF87, dogHeld),
  resume(0xCFCE7A),
  resume(0xCFCFB3),
  // A player-controlled Dog uses its assigned pad. For AI control the Boy commands sniff.
  sniff(0xCFCFA2, dogHeld, 0xCFF0),
  sniff(0xCFD0C7, boyHeld, 0xD018),

  // These two paths read the direction nibble from the high byte instead.
  ...[0xCFCEEF, 0xCFCFF0].map(site => routine(site, site + 6, [
    ["LDA", dogPressed + 1], ["AND_imm", directions >> 8],
  ])),
  routine(0xCFCF40, 0xCFCF48, [
    ["LDA", secondMask], ["TRB", dogPressed], ["BEQ", 0xCFCF7F],
  ]),
  routine(0xCFCFDA, 0xCFCFE6, [
    ["LDA", dogPressed], ["BIT_imm", directions], ["BEQ", 0xCFCFE6], ["JML", 0x90824B],
  ]),
]
