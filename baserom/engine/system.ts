import { hook, op, routine } from "../../src/cpu.ts"
import { write, line } from "../../src/patch.ts"

export default [
  hook(0xC0847A, 0xF00000, 4),
  op(0xC0847E, "BRA", 0xC084A9),
  write(0xC08480, 0x84), // Bypassed by BRA above. Replaces the original EOR opcode.
  hook(0xC08597, 0xF00360, 4, "JML"),
  routine(0xC0BEB7, 0xC0BEC0, [
    ["LDX_imm", 0x8000], ["STX_dp", 0x26], ["LDA_imm8", 0xF6], ["STA_dp", 0x28],
  ]),
  hook(0xC0C56A, 0xF00800, 6),
  hook(0xC0C5E9, 0xF00840, 4),
  hook(0xC0CCFE, 0xF00800, 6),
  hook(0xC0CD72, 0xF00840, 4),
  hook(0xC0CE49, 0xF00810, 6),
  hook(0xC0CE54, 0xF00820, 6),
  hook(0xC0CE5F, 0xF00830, 6),
  line(0xC0FFC0, 21, "SoE Casual Run".padEnd(21)),
]
