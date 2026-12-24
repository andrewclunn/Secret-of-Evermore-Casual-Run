import { hook, routine } from "../../src/cpu.ts"

const full = 0x400
const charging = 0x800
const dog = 0x4F37
const boyRate = 0x0A54
const dogRate = 0x0A9E

function charge(actor: number, input: number, pressed: number, rate: number, entry: number, tick: number) {
  const maximum = rate - 2
  const gauge = actor + 0x2E
  const flags = actor + 0x12
  return [
    // The Boy first checks the bazooka. The normal path resumes at entry + 6.
    actor === dog
      ? routine(entry, entry + 6, [["LDA", input], ["BIT", 0x0B25]])
      : hook(entry, 0xF50940, 6, "JML"),
    routine(entry + 6, entry + 37, [
      ["BNE", "go"], ["LDA", maximum], ["CMP_imm", full + 1], ["BCC", "go"],
      ["LDA", gauge], ["CMP_imm", full], ["BCC", "go"],
      ["LDA_imm", charging], ["TSB", flags],
      "go", ["JML", tick], ["NOP"], ["NOP"], ["NOP"],
    ]),
    routine(tick, tick + 130, [
      ["LDA", input], ["BIT", 0x0B23], ["BEQ", "finish"], ["BIT", 0x0B25], ["BNE", "finish"],
      ["LDA", gauge], ["BMI", "finish"], ["CMP_imm", full], ["BCS", "aboveFull"],
      // Below full, add three times the rate, or four times with either flag set.
      ["LDA", rate], ["STA_dp", 0x12], ["ASL"], ["CLC"], ["ADC_dp", 0x12], ["STA_dp", 0x14],
      ["LDA_Y", 0x16], ["BIT_imm", 0x18], ["BEQ", "triple"],
      ["LDA_dp", 0x14], ["CLC"], ["ADC_dp", 0x12], ["BRA", "apply"],
      "triple", ["LDA_dp", 0x14],
      "apply", ["CLC"], ["ADC", gauge], ["CMP_imm", full], ["BCC", "store"], ["LDA_imm", full],
      "store", ["STA", gauge], ["CMP_imm", full], ["BCC", "finish"],
      ["LDA", maximum], ["CMP_imm", full + 1], ["BCC", "finish"],
      ["LDA_imm", charging], ["TSB", flags], ["BRA", "finish"],
      // Above full the increment becomes 3 × (rate - 3).
      "aboveFull", ["LDA", maximum], ["CMP_imm", full + 1], ["BCC", "finish"],
      ["LDA", rate], ["SEC"], ["SBC_imm", 3], ["STA_dp", 0x12],
      ["ASL"], ["CLC"], ["ADC_dp", 0x12], ["CLC"], ["ADC", gauge],
      ["CMP", maximum], ["BCC", "save"], ["LDA", maximum], "save", ["STA", gauge],
      "finish", ["LDA", pressed], ["BIT_imm", 0x0F00], ["RTL"],
    ]),
  ]
}

export default [
  hook(0xCFCE74, 0xF00B00, 6),
  hook(0xCFCFAD, 0xF00B40, 6),
  ...charge(0x4E89, 0x0EC6, 0x0104, boyRate, 0xF00B00, 0xF00C00),
  ...charge(dog, 0x00FC, 0x00FE, dogRate, 0xF00B40, 0xF00C90),

  hook(0xD082B2, 0xF00B80, 4, "JML"),
  // Preserve the 2.6 fall-through bytes, bypassed by the jump above.
  routine(0xD082B6, 0xD082D8, [
    ["CPY_imm", dog], ["BEQ", "dog"], ["ADC", boyRate], ["BRA", "adjust"],
    "dog", ["ADC", dogRate], "adjust", ["CLC"], ["ADC_imm", 0xFFFD],
    ["CMP_imm", full], ["BCC", "store"], ["LDA_imm", full],
    "store", ["STA_Y", 0x2E], ["JMP", 0x8279], ["NOP"], ["NOP"], ["NOP"],
  ]),
]
