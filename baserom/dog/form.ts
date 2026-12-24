import { op } from "../../src/cpu.ts"
import { ref } from "../symbols.ts"

export default [

  // DogFormTick
  op(0xFCD100, "PHP"),
  op(0xFCD101, "PHA"),
  op(0xFCD102, "PHX"),
  op(0xFCD103, "PHY"),
  op(0xFCD104, "LDA", 0x00F4), // controller 1 held buttons
  op(0xFCD107, "EOR_imm", 0xFFFF),
  op(0xFCD10A, "ORA_long", 0x307DA0),
  op(0xFCD10E, "EOR_imm", 0xFFFF),
  op(0xFCD111, "STA_long", 0x307DA4),
  op(0xFCD115, "LDA", 0x00F4), // controller 1 held buttons
  op(0xFCD118, "STA_long", 0x307DA0),
  op(0xFCD11C, "LDA", 0x00F8), // controller 2 held buttons
  op(0xFCD11F, "EOR_imm", 0xFFFF),
  op(0xFCD122, "ORA_long", 0x307DA2),
  op(0xFCD126, "EOR_imm", 0xFFFF),
  op(0xFCD129, "STA_long", 0x307DA6),
  op(0xFCD12D, "LDA", 0x00F8), // controller 2 held buttons
  op(0xFCD130, "STA_long", 0x307DA2),
  op(0xFCD134, "LDA", 0x2262), // charm inventory flags
  op(0xFCD137, "BIT_imm", 0x0010), // Oracle Bone ownership
  op(0xFCD13A, "BEQ", ref.DogFormTick_done),
  op(0xFCD13C, "LDA", 0x2261), // party-absence / inventory flags
  op(0xFCD13F, "BIT_imm", 0x0001), // Dog absent
  op(0xFCD142, "BNE", ref.DogFormTick_done),
  op(0xFCD144, "LDA", 0x4F61), // Never revive a dead Dog  [Dog current HP
  op(0xFCD147, "BEQ", ref.DogFormTick_done),
  op(0xFCD149, "LDA", 0x4F47), // Dog native halt/control flags
  op(0xFCD14C, "BIT_imm", 0x0020), // Native scripted halt
  op(0xFCD14F, "BNE", ref.DogFormTick_done),
  op(0xFCD151, "LDA", 0x2443), // Give native story/map changes priority  [pending native Dog form
  op(0xFCD154, "BNE", ref.DogFormTick_done),
  op(0xFCD156, "LDA", 0x00F2), // native controller assignment
  op(0xFCD159, "BIT_imm", 0x000C),
  op(0xFCD15C, "BEQ", ref.DogFormTick_single),
  op(0xFCD15E, "BIT_imm", 0x0008),
  op(0xFCD161, "BEQ", ref.DogFormTick_done),
  op(0xFCD163, "LDA_long", 0x307DA6),
  op(0xFCD167, "BRA", ref.DogFormTick_button),

  // DogFormTick_single
  op(0xFCD169, "LDA_long", 0x307DA4),

  // DogFormTick_button
  op(0xFCD16D, "BIT_imm", 0x0020), // Newly pressed L, never repeat while held
  op(0xFCD170, "BEQ", ref.DogFormTick_done),
  op(0xFCD172, "LDA", 0x2363), // current Dog form
  op(0xFCD175, "CMP_imm", 0x0002), // Both native prehistoric variants
  op(0xFCD178, "BEQ", ref.DogFormTick_sacred),
  op(0xFCD17A, "CMP_imm", 0x0004),
  op(0xFCD17D, "BEQ", ref.DogFormTick_sacred),
  op(0xFCD17F, "CMP_imm", 0x0006),
  op(0xFCD182, "BEQ", ref.DogFormTick_poodle),
  op(0xFCD184, "CMP_imm", 0x0008),
  op(0xFCD187, "BEQ", ref.DogFormTick_prehistoric),
  op(0xFCD189, "CMP_imm", 0x000A), // Ordinary Podunk Dog, if unlocked
  op(0xFCD18C, "BNE", ref.DogFormTick_done), // Includes toaster ($0C)

  // DogFormTick_prehistoric
  op(0xFCD18E, "LDA_imm", 0x0002),
  op(0xFCD191, "BRA", ref.DogFormTick_change),

  // DogFormTick_sacred
  op(0xFCD193, "LDA_imm", 0x0006),
  op(0xFCD196, "BRA", ref.DogFormTick_change),

  // DogFormTick_poodle
  op(0xFCD198, "LDA_imm", 0x0008),

  // DogFormTick_change
  op(0xFCD19B, "STA", 0x2443), // pending native Dog form
  op(0xFCD19E, "JSL", 0x8F946B), // Native form data, portrait, palette, stats
  op(0xFCD1A2, "LDY_imm", 0x4F37),
  op(0xFCD1A5, "STY", 0x004C),
  op(0xFCD1A8, "JSL", 0x90828E), // Restart idle animation using new form record

  // DogFormTick_done
  op(0xFCD1AC, "PLY"),
  op(0xFCD1AD, "PLX"),
  op(0xFCD1AE, "PLA"),
  op(0xFCD1AF, "PLP"),
  op(0xFCD1B0, "RTL"),
]
