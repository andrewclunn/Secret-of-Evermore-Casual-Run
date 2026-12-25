import { op } from "../../src/cpu.ts"
import { ref } from "../symbols.ts"

const cursor = 0x82
const marker = 0xFE
const dogHP = 0x4F61
const partyFlags = 0x2261
const dogAbsent = 1
const finish = 0xF60558
const normalReward = 0xF60560

export default [
  // Read one reward byte through the long indirect script pointer.
  op(0xF60500, "REP", 0x30),
  op(0xF60502, "LDA_indirectLong", cursor),
  op(0xF60504, "INC_dp", cursor),
  op(0xF60506, "AND_imm", 0xFF),
  op(0xF60509, "CMP_imm", marker),
  op(0xF6050C, "BNE", normalReward),

  // Save X and DB, then select WRAM bank $7E.
  op(0xF6050E, "PHX"),
  op(0xF6050F, "PHB"),
  op(0xF60510, "PEA", 0x7E7E),
  op(0xF60513, "PLB"),
  op(0xF60514, "PLB"),
  op(0xF60515, "LDA", dogHP),
  op(0xF60518, "BEQ", finish),
  op(0xF6051A, "LDA", partyFlags),
  op(0xF6051D, "BIT_imm", dogAbsent),
  op(0xF60520, "BNE", finish),
  op(0xF60522, "JSL", ref.SniffGrowth),
  op(0xF60526, "JML", finish),

  // The dispatch above bypasses this earlier fixed award. Preserve its bytes
  // for 2.6 parity. Edit growth.ts for the live form-dependent awards.
  op(0xF6052A, "LDA", 0x0A93),
  op(0xF6052D, "CLC"),
  op(0xF6052E, "ADC_imm", 50),
  op(0xF60531, "STA", 0x0A93),
  op(0xF60534, "LDA", 0x0A95),
  op(0xF60537, "ADC_imm", 0),
  op(0xF6053A, "STA", 0x0A95),
  op(0xF6053D, "CMP", 0x4FCD),
  op(0xF60540, "BMI", 0xF60550),
  op(0xF60542, "BNE", 0xF6054C),
  op(0xF60544, "LDA", 0x0A93),
  op(0xF60547, "CMP", 0x4FCB),
  op(0xF6054A, "BMI", 0xF60550),
  op(0xF6054C, "JSL", 0x8F84F5),
  op(0xF60550, "JSL", 0x8F97C0),
  op(0xF60554, "JSL", 0x8F97C0),

  op(finish, "PLB"),
  op(0xF60559, "PLX"),
  op(0xF6055A, "REP", 0x30),
  op(0xF6055C, "JML", 0x8CD6D4),
  op(normalReward, "JML", 0x8CD6C4),
]
