import { op } from "../../src/cpu.ts"
import { ref } from "../symbols.ts"

export default [

  // SniffGrowth
  op(0xFCD800, "LDX_imm", 0x0004),
  op(0xFCD803, "LDA", 0x2363), // current Dog form
  op(0xFCD806, "CMP_imm", 0x0002),
  op(0xFCD809, "BEQ", ref.SniffGrowth_prehistoric),
  op(0xFCD80B, "CMP_imm", 0x0004),
  op(0xFCD80E, "BEQ", ref.SniffGrowth_prehistoric),
  op(0xFCD810, "CMP_imm", 0x0006),
  op(0xFCD813, "BEQ", ref.SniffGrowth_sacred),
  op(0xFCD815, "CMP_imm", 0x0008),
  op(0xFCD818, "BEQ", ref.SniffGrowth_poodle),
  op(0xFCD81A, "LDA_imm", 0x0032),
  op(0xFCD81D, "BRA", ref.SniffGrowth_award),

  // SniffGrowth_prehistoric
  op(0xFCD81F, "LDA_imm", 0x000A),
  op(0xFCD822, "BRA", ref.SniffGrowth_award),

  // SniffGrowth_sacred
  op(0xFCD824, "LDX_imm", 0x0002),
  op(0xFCD827, "LDA_imm", 0x0064),
  op(0xFCD82A, "BRA", ref.SniffGrowth_award),

  // SniffGrowth_poodle
  op(0xFCD82C, "LDX_imm", 0x0001),
  op(0xFCD82F, "LDA_imm", 0x03E8),

  // SniffGrowth_award
  op(0xFCD832, "PHX"),
  op(0xFCD833, "STA_dp", 0x12),
  op(0xFCD835, "LDA", 0x0A9A), // Dog character level
  op(0xFCD838, "CMP_imm", 0x0063),
  op(0xFCD83B, "BPL", ref.SniffGrowth_skill),
  op(0xFCD83D, "LDA", 0x0A93), // Dog EXP low word
  op(0xFCD840, "CLC"),
  op(0xFCD841, "ADC_dp", 0x12),
  op(0xFCD843, "STA", 0x0A93), // Dog EXP low word
  op(0xFCD846, "LDA", 0x0A95), // Dog EXP high part
  op(0xFCD849, "ADC_imm", 0x0000),
  op(0xFCD84C, "STA", 0x0A95), // Dog EXP high part

  // SniffGrowth_checkLevel
  op(0xFCD84F, "LDA", 0x0A9A), // Dog character level
  op(0xFCD852, "CMP_imm", 0x0063),
  op(0xFCD855, "BPL", ref.SniffGrowth_skill),
  op(0xFCD857, "LDA", 0x0A95), // Dog EXP high part
  op(0xFCD85A, "CMP", 0x4FCD), // next Dog-level threshold high part
  op(0xFCD85D, "BMI", ref.SniffGrowth_skill),
  op(0xFCD85F, "BNE", ref.SniffGrowth_level),
  op(0xFCD861, "LDA", 0x0A93), // Dog EXP low word
  op(0xFCD864, "CMP", 0x4FCB), // next Dog-level threshold low word
  op(0xFCD867, "BMI", ref.SniffGrowth_skill),

  // SniffGrowth_level
  op(0xFCD869, "JSL", 0x8F84F5), // native Dog character-level update
  op(0xFCD86D, "BRA", ref.SniffGrowth_checkLevel),

  // SniffGrowth_skill
  op(0xFCD86F, "PLX"),
  op(0xFCD870, "TXA"),
  op(0xFCD871, "JSL", ref.DogSkillAward),
  op(0xFCD875, "RTL"),

  // DogSkillAward
  op(0xFCD876, "PHA"),
  op(0xFCD877, "LDA", 0x0B07), // Dog attack-skill counter
  op(0xFCD87A, "CMP_imm", 0x0300),
  op(0xFCD87D, "BCS", ref.DogSkillAward_capped),
  op(0xFCD87F, "STA_dp", 0x12),
  op(0xFCD881, "PLA"),
  op(0xFCD882, "CLC"),
  op(0xFCD883, "ADC_dp", 0x12),
  op(0xFCD885, "CMP_imm", 0x0300),
  op(0xFCD888, "BCC", ref.DogSkillAward_store),
  op(0xFCD88A, "LDA_imm", 0x0300),

  // DogSkillAward_store
  op(0xFCD88D, "STA", 0x0B07), // Dog attack-skill counter
  op(0xFCD890, "EOR_dp", 0x12),
  op(0xFCD892, "AND_imm", 0xFF00),
  op(0xFCD895, "BEQ", ref.DogSkillAward_done),
  op(0xFCD897, "JML", 0x8F97D6), // native skill-level notification and max-charge update

  // DogSkillAward_capped
  op(0xFCD89B, "PLA"),

  // DogSkillAward_done
  op(0xFCD89C, "RTL"),
]
