import { line } from "../../src/patch.ts"
import { op } from "../../src/cpu.ts"
import { ref } from "../symbols.ts"

export default [

  // ItemDescription
  op(0xFCD89D, "CPX_imm", 0x000A),
  op(0xFCD8A0, "BEQ", ref.ItemDescription_gourd),
  op(0xFCD8A2, "CPX_imm", 0x000E),
  op(0xFCD8A5, "BEQ", ref.ItemDescription_bone),
  op(0xFCD8A7, "LDA_longX", 0x8CC3D0),
  op(0xFCD8AB, "STA_dp", 0x22),
  op(0xFCD8AD, "LDA_imm", 0x00C4),
  op(0xFCD8B0, "STA_dp", 0x24),
  op(0xFCD8B2, "RTL"),

  // ItemDescription_gourd
  op(0xFCD8B3, "LDA_imm", 0xDC00),
  op(0xFCD8B6, "BRA", ref.ItemDescription_custom),

  // ItemDescription_bone
  op(0xFCD8B8, "LDA_imm", 0xDC3A),

  // ItemDescription_custom
  op(0xFCD8BB, "STA_dp", 0x22),
  op(0xFCD8BD, "LDA_imm", 0x00FC),
  op(0xFCD8C0, "STA_dp", 0x24),
  op(0xFCD8C2, "RTL"),
  line(0xFCDC00, 57, "Player 3: press START to summon or dismiss a shadow copy."),
  line(0xFCDC3A, 53, "Press L to change your dog's form. R makes him sniff."),
]
