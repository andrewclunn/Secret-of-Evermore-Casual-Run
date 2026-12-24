import { little, write } from "./patch.ts"

// 65816 subset used by the recovered routines. Arithmetic and load immediates here are 16-bit.
// Suffixes select direct page, long, indexed, indirect or immediate addressing.
const modes = {
  LDA_stack: [0xA3, 1],
  ORA_stack: [0x03, 1],
  STA_stack: [0x83, 1],
  SBC_imm: [0xE9, 2],
  ASL: [0x0A, 0],
  REP: [0xC2, 1],
  LDA_indirectLong: [0xA7, 1],
  INC_dp: [0xE6, 1],
  ADC: [0x6D, 2],
  PHP: [0x08, 0],
  CLC: [0x18, 0],
  INC: [0x1A, 0],
  PLP: [0x28, 0],
  SEC: [0x38, 0],
  DEC: [0x3A, 0],
  PHA: [0x48, 0],
  LSR: [0x4A, 0],
  PHY: [0x5A, 0],
  RTS: [0x60, 0],
  PLA: [0x68, 0],
  RTL: [0x6B, 0],
  PLY: [0x7A, 0],
  TXA: [0x8A, 0],
  PHB: [0x8B, 0],
  TYA: [0x98, 0],
  TXY: [0x9B, 0],
  TAY: [0xA8, 0],
  TAX: [0xAA, 0],
  PLB: [0xAB, 0],
  TYX: [0xBB, 0],
  INY: [0xC8, 0],
  PHX: [0xDA, 0],
  INX: [0xE8, 0],
  XBA: [0xEB, 0],
  PLX: [0xFA, 0],
  BPL: [0x10, 1],
  BMI: [0x30, 1],
  EOR_dp: [0x45, 1],
  ADC_dp: [0x65, 1],
  BRA: [0x80, 1],
  STA_dp: [0x85, 1],
  STX_dp: [0x86, 1],
  BCC: [0x90, 1],
  STA_indirectY: [0x91, 1],
  LDY_dp: [0xA4, 1],
  LDA_dp: [0xA5, 1],
  BCS: [0xB0, 1],
  LDA_indirectY: [0xB1, 1],
  BNE: [0xD0, 1],
  BEQ: [0xF0, 1],
  ORA: [0x0D, 2],
  JSR: [0x20, 2],
  AND_imm: [0x29, 2],
  EOR_imm: [0x49, 2],
  ADC_imm: [0x69, 2],
  BIT_imm: [0x89, 2],
  STY: [0x8C, 2],
  STA: [0x8D, 2],
  STX: [0x8E, 2],
  STA_Y: [0x99, 2],
  STA_X: [0x9D, 2],
  STZ_X: [0x9E, 2],
  LDY_imm: [0xA0, 2],
  LDX_imm: [0xA2, 2],
  LDA_imm: [0xA9, 2],
  LDY: [0xAC, 2],
  LDA: [0xAD, 2],
  LDX: [0xAE, 2],
  LDA_Y: [0xB9, 2],
  LDA_X: [0xBD, 2],
  CPY_imm: [0xC0, 2],
  CMP_imm: [0xC9, 2],
  CMP: [0xCD, 2],
  CPX_imm: [0xE0, 2],
  PEA: [0xF4, 2],
  SBC_Y: [0xF9, 2],
  ORA_long: [0x0F, 3],
  JSL: [0x22, 3],
  JML: [0x5C, 3],
  STA_long: [0x8F, 3],
  STA_longX: [0x9F, 3],
  LDA_long: [0xAF, 3],
  LDA_longX: [0xBF, 3],
  CMP_long: [0xCF, 3],
}
const branches = new Set(["BPL", "BMI", "BRA", "BCC", "BCS", "BNE", "BEQ"])

export function op(address: number, name: keyof typeof modes, operand?: number) {
  const [opcode, width] = modes[name]
  if ((width === 0) !== (operand === undefined)) throw Error("Invalid operand for " + name)
  if (operand === undefined) return write(address, opcode)
  if (branches.has(name) || name === "JSR") {
    if ((address >>> 16) !== (operand >>> 16)) throw Error("Cross-bank " + name)
    if (name === "JSR") operand &= 0xffff
    else {
      const delta = operand - address - 2
      if (delta < -128 || delta > 127) throw Error("Branch out of range at " + address.toString(16))
      operand = delta & 255
    }
  }
  return write(address, opcode, ...little(operand, width))
}
