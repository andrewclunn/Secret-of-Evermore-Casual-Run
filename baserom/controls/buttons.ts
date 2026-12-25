import { op } from "../../src/cpu.ts"

const pad1 = 0x4218
const pad2 = 0x421A
const joy4 = 0x00421E // third player through the port-2 Multitap
const readBoy = 0xFCE500
const unchanged = readBoy + 0x18
const start = 0x1000
const swapBoy = 0xF50800
const swapDog = 0xF50820

// A and B occupy bit 7 in opposite bytes of the 16-bit joypad word.
// Save the original input, swap only the masked bits and merge on the stack.
function swapButtons(at: number, port: number) {
  const mask = 0x8080
  return [
    op(at, "LDA", port),
    op(at + 3, "PHA"),
    op(at + 4, "AND_imm", mask),
    op(at + 7, "XBA"),
    op(at + 8, "PHA"),
    op(at + 9, "LDA_stack", 3),
    op(at + 11, "AND_imm", 0xFFFF ^ mask),
    op(at + 14, "ORA_stack", 1),
    op(at + 16, "STA_stack", 3),
    op(at + 18, "PLA"),
    op(at + 19, "PLA"),
    op(at + 20, "RTL"),
  ]
}

export default [
  op(0xF00250, "JSL", readBoy),
  op(0xF00254, "RTS"),
  op(0xF00255, "JSL", swapDog),
  op(0xF00259, "RTS"),
  ...swapButtons(swapBoy, pad1),
  ...swapButtons(swapDog, pad2),

  // A valid controller 3 owns simultaneous Start. Preserve all other Boy inputs.
  op(readBoy, "JSL", swapBoy),
  op(0xFCE504, "PHA"),
  op(0xFCE505, "LDA_long", joy4),
  op(0xFCE509, "BIT_imm", 0x000F),
  op(0xFCE50C, "BNE", unchanged),
  op(0xFCE50E, "BIT_imm", start),
  op(0xFCE511, "BEQ", unchanged),
  op(0xFCE513, "PLA"),
  op(0xFCE514, "AND_imm", 0xFFFF ^ start),
  op(0xFCE517, "RTL"),
  op(unchanged, "PLA"),
  op(0xFCE519, "RTL"),
]
