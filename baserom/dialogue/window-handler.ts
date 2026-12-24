import { op } from "../../src/cpu.ts"
import { repeat } from "../../src/patch.ts"

const handler = 0xF7EBA8
const ordinary = 0xF7EBC5
const resolve = 0xF7EA00
const fallback = 0xF7EA33
const upload = 0xF7EA41
const styleTable = 0xF7EB00
const border = 0x7E0B15
const palette = 0x7E0B17
const xField = 0x16
const borderless = 0x98

export default [
  op(0xCCD8EF, "JSL", handler),
  ...repeat(0xCCD8F3, 3, 1, 0xEA),

  // Check the synthetic X before resolving it to a real screen position.
  op(handler, "PHP"),
  op(0xF7EBA9, "REP", 0x30),
  op(0xF7EBAB, "LDA_Y", xField),
  op(0xF7EBAE, "CMP_imm", borderless),
  op(0xF7EBB1, "BNE", ordinary),
  op(0xF7EBB3, "JSL", resolve),
  op(0xF7EBB7, "LDA_imm", 0),
  op(0xF7EBBA, "STA_Y", 0x0A),
  op(0xF7EBBD, "STA_Y", 0x0C),
  op(0xF7EBC0, "LDA_imm", 1),
  op(0xF7EBC3, "PLP"),
  op(0xF7EBC4, "RTL"),
  op(ordinary, "JSL", resolve),
  op(0xF7EBC9, "LDA_imm", 0),
  op(0xF7EBCC, "PLP"),
  op(0xF7EBCD, "RTL"),

  // Eight bytes per style. Leave literal X positions intact on the fallback path.
  op(resolve, "PHP"),
  op(0xF7EA01, "REP", 0x30),
  op(0xF7EA03, "PHX"),
  op(0xF7EA04, "PHY"),
  op(0xF7EA05, "LDA_Y", xField),
  op(0xF7EA08, "CMP_imm", 0x84),
  op(0xF7EA0B, "BCC", fallback),
  op(0xF7EA0D, "CMP_imm", 0x99),
  op(0xF7EA10, "BCS", fallback),
  op(0xF7EA12, "SEC"),
  op(0xF7EA13, "SBC_imm", 0x84),
  op(0xF7EA16, "ASL"),
  op(0xF7EA17, "ASL"),
  op(0xF7EA18, "ASL"),
  op(0xF7EA19, "TAX"),
  op(0xF7EA1A, "LDA_longX", styleTable),
  op(0xF7EA1E, "STA_Y", xField),
  op(0xF7EA21, "LDA_longX", styleTable + 2),
  op(0xF7EA25, "STA_long", border),
  op(0xF7EA29, "LDA_longX", styleTable + 4),
  op(0xF7EA2D, "STA_long", palette),
  op(0xF7EA31, "BRA", upload),
  op(fallback, "LDA_imm", 0x19A4),
  op(0xF7EA36, "STA_long", border),
  op(0xF7EA3A, "LDA_imm", 0x0E),
  op(0xF7EA3D, "STA_long", palette),
  op(upload, "PHY"),
  op(0xF7EA42, "JSL", 0x8CAC16),
  op(0xF7EA46, "PLY"),
  op(0xF7EA47, "LDA_long", border),
  op(0xF7EA4B, "STA_Y", 0x26),
  op(0xF7EA4E, "PLY"),
  op(0xF7EA4F, "PLX"),
  op(0xF7EA50, "PLP"),
  op(0xF7EA51, "RTL"),
]
