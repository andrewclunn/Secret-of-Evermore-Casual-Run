import { op } from "../../src/cpu.ts"

// Y is the active actor. Accumulator and index registers are 16-bit here.
const charge = 0x002E
const cap = 0x0400
const dog = 0x4F37
const boyRate = 0x0A54
const dogRate = 0x0A9E
const clamp = 0xF00BA2
const store = 0xF00BAA
const stamina = 0xF00BAD
const resume = 0xF00BBC

export default [
  op(0xF00B80, "LDA_Y", charge),
  op(0xF00B83, "CMP_imm", cap),
  op(0xF00B86, "BCS", resume),
  op(0xF00B88, "LDA_Y", 0x0016),
  op(0xF00B8B, "BIT_imm", 0x0018),
  op(0xF00B8E, "BEQ", resume),

  op(0xF00B90, "LDA_Y", charge),
  op(0xF00B93, "CPY_imm", dog),
  op(0xF00B96, "BEQ", 0xF00B9E),
  op(0xF00B98, "CLC"),
  op(0xF00B99, "ADC", boyRate),
  op(0xF00B9C, "BRA", clamp),
  op(0xF00B9E, "CLC"),
  op(0xF00B9F, "ADC", dogRate),
  op(clamp, "CMP_imm", cap),
  op(0xF00BA5, "BCC", store),
  op(0xF00BA7, "LDA_imm", cap),
  op(store, "STA_Y", charge),

  op(stamina, "CPY_imm", dog),
  op(0xF00BB0, "BEQ", 0xF00BB8),
  op(0xF00BB2, "JSL", 0xF00B00),
  op(0xF00BB6, "BRA", resume),
  op(0xF00BB8, "JSL", 0xF00B40),
  op(resume, "JML", 0xD08279),
]
