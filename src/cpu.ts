import { little, write } from "./patch.ts"

// 65816 subset used by the recovered routines. Immediates default to 16 bits. Use _imm8 when M is set.
// Suffixes select direct page, long, indexed, indirect or immediate addressing.
const modes = {
  CMP_Y: [0xD9, 2],
  CMP_imm8: [0xC9, 1],
  AND_dp: [0x25, 1],
  ORA_dp: [0x05, 1],
  STZ_dp: [0x64, 1],
  TRB_dp: [0x14, 1],
  ROL_dp: [0x26, 1],
  STP: [0xDB, 0],
  PHK: [0x4B, 0],
  PER: [0x62, 2],
  BRL: [0x82, 2],
  LDX_dp: [0xA6, 1],
  CMP_longX: [0xDF, 3],
  ORA_longX: [0x1F, 3],
  ADC_longX: [0x7F, 3],
  ADC_long: [0x6F, 3],
  SBC_longX: [0xFF, 3],
  SBC_long: [0xEF, 3],
  JMP: [0x4C, 2],
  LDX_Y: [0xBE, 2],
  STY_dp: [0x84, 1],
  TDC: [0x7B, 0],
  EOR: [0x4D, 2],
  AND: [0x2D, 2],
  CPY: [0xCC, 2],
  LDY_X: [0xBC, 2],
  ADC_X: [0x7D, 2],
  LDA_imm8: [0xA9, 1],
  ADC_imm8: [0x69, 1],
  SEP: [0xE2, 1],
  CPY_dp: [0xC4, 1],
  CPX: [0xEC, 2],
  CMP_indirectLongY: [0xD7, 1],
  LDA_indirectLongY: [0xB7, 1],
  NOP: [0xEA, 0],
  CMP_stack: [0xC3, 1],
  TSB: [0x0C, 2],
  TRB: [0x1C, 2],
  BIT: [0x2C, 2],
  ORA_imm: [0x09, 2],
  STZ: [0x9C, 2],
  SBC_dp: [0xE5, 1],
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
  if (branches.has(name) || name === "JSR" || name === "BRL" || name === "PER") {
    if ((address >>> 16) !== (operand >>> 16)) throw Error("Cross-bank " + name)
    if (name === "JSR") operand &= 0xffff
    else if (width === 2) operand = (operand - address - 3) & 0xFFFF
    else {
      const delta = operand - address - 2
      if (delta < -128 || delta > 127) throw Error("Branch out of range at " + address.toString(16))
      operand = delta & 255
    }
  }
  return write(address, opcode, ...little(operand, width))
}

// Local labels resolve after layout. A fixed end protects the next ROM slot.
export type Instruction = string | [keyof typeof modes, (number | string)?]
export function routine(start: number, end: number, code: Instruction[]) {
  const labels = new Map<string, number>()
  let pc = start
  for (const line of code) {
    if (typeof line === "string") {
      if (labels.has(line)) throw Error("Duplicate label " + line)
      labels.set(line, pc)
    } else pc += 1 + modes[line[0]][1]
  }
  if (pc !== end || start >>> 16 !== (end - 1) >>> 16)
    throw Error("Routine boundary changed at $" + start.toString(16))
  const bytes: number[] = []
  for (const line of code) {
    if (typeof line === "string") continue
    const [name, target] = line
    const value = typeof target === "string" ? labels.get(target) : target
    if (typeof target === "string" && value === undefined) throw Error("Unknown label " + target)
    bytes.push(...op(start + bytes.length, name, value).data)
  }
  return write(start, ...bytes)
}

// For new expansion-bank routines: enforce an explicit maximum reserved extent.
export function boundedRoutine(start: number, limit: number, code: Instruction[]) {
  const end = start + code.reduce((n, line) => n + (typeof line === "string" ? 0 : 1 + modes[line[0]][1]), 0)
  if (end > limit) throw Error("Expansion routine exceeds reserved slot")
  return routine(start, end, code)
}

export function hook(site: number, target: number, size: number, jump: "JSL" | "JML" = "JSL") {
  const bytes = op(site, jump, target).data
  if (!Number.isInteger(size) || size < bytes.length || (site >>> 16) !== ((site + size - 1) >>> 16))
    throw Error("Invalid hook span")
  return write(site, ...bytes, ...Array(size - bytes.length).fill(0xEA))
}
