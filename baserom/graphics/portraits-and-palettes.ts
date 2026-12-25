import { write } from "../../src/patch.ts"
import { bitplanes } from "../../src/tiles.ts"
import { op, routine } from "../../src/cpu.ts"
import { ref } from "../symbols.ts"

const normal = 0xFCD600
const ready = 0xFCD680

// Palette index zero is transparent. Keep both DMA sources in bank FC.
export const portrait = [
  "0000000000000000",
  "00000EE55EE00000",
  "000EAB9119BABE00",
  "00E1A11AA111AAE0",
  "00B9E1AA111919E0",
  "0EABF9E9A199EEE0",
  "0E9AFFBE9AAEAE00",
  "0EAE54EB9BEFBE00",
  "0EBF54FEBF54E000",
  "00E256F34F654000",
  "00F341E22E145000",
  "00F442213225E000",
  "00EF53244235FE00",
  "0EAF54222345FAB0",
  "07AABEE45EEAB780",
  "0000000000000000",
]

// Test only the original four neighbors. Diagonals and newly painted
// pixels must not extend the one-pixel outline.
export function outline(rows: string[]) {
  const solid = (x: number, y: number) => (rows[y]?.[x] ?? "0") !== "0"
  return rows.map((row, y) => Array.from(row, (pixel, x) => {
    if (pixel !== "0") return pixel
    return solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1) ? "6" : "0"
  }).join(""))
}

export default [

  // VisualDispatch
  op(0xFCD200, "CPY_imm", 0x4E89),
  op(0xFCD203, "BNE", ref.VisualDispatch_other),
  op(0xFCD205, "PHP"),
  op(0xFCD206, "PHA"),
  op(0xFCD207, "PHX"),
  op(0xFCD208, "PHY"),
  op(0xFCD209, "JSR", ref.ShadowTick),
  op(0xFCD20C, "JSL", ref.ReadyPortrait),
  op(0xFCD210, "PLY"),
  op(0xFCD211, "PLX"),
  op(0xFCD212, "PLA"),
  op(0xFCD213, "PLP"),

  // VisualDispatch_other
  op(0xFCD214, "CPY_imm", 0x4F37),
  op(0xFCD217, "BNE", ref.VisualDispatch_clone),
  op(0xFCD219, "JSL", ref.DogVisualTick),

  // VisualDispatch_clone
  op(0xFCD21D, "TYA"),
  op(0xFCD21E, "CMP_long", ref.actor), // active reflection actor
  op(0xFCD222, "BNE", ref.VisualDispatch_native),
  op(0xFCD224, "LDA_long", ref.magic), // initialization cookie
  op(0xFCD228, "CMP_imm", 0x5348),
  op(0xFCD22B, "BNE", ref.VisualDispatch_native),
  op(0xFCD22D, "JML", ref.ShadowThink),

  // VisualDispatch_native
  op(0xFCD231, "LDA_Y", 0x0010),
  op(0xFCD234, "STA", 0x0EB6),
  op(0xFCD237, "JML", 0xCFCC24),

  // VisualMapReset
  op(0xFCD23B, "JSL", ref.ShadowMapReset),
  op(0xFCD23F, "PHP"),
  op(0xFCD240, "PHA"),
  op(0xFCD241, "LDA_imm", 0x0000),
  op(0xFCD244, "STA_long", 0x307DA8),
  op(0xFCD248, "PLA"),
  op(0xFCD249, "PLP"),
  op(0xFCD24A, "RTL"),

  // ReadyPortrait
  op(0xFCD24B, "LDX_imm", normal & 0xFFFF),
  op(0xFCD24E, "LDA_long", ref.actor), // active reflection actor
  op(0xFCD252, "BNE", ref.ReadyPortrait_upload),
  op(0xFCD254, "LDA_long", ref.cool), // remaining cooldown frames
  op(0xFCD258, "BNE", ref.ReadyPortrait_upload),
  op(0xFCD25A, "LDA", 0x2262), // charm inventory flags
  op(0xFCD25D, "BIT_imm", 0x0004),
  op(0xFCD260, "BEQ", ref.ReadyPortrait_upload),
  op(0xFCD262, "LDA", 0x2261), // party-absence / inventory flags
  op(0xFCD265, "BIT_imm", 0x0003),
  op(0xFCD268, "BNE", ref.ReadyPortrait_upload),
  op(0xFCD26A, "LDA", 0x23BF), // unarmed-area flag
  op(0xFCD26D, "BNE", ref.ReadyPortrait_upload),
  op(0xFCD26F, "LDA", 0x0ABA), // Boy equipped weapon
  op(0xFCD272, "BEQ", ref.ReadyPortrait_upload),
  op(0xFCD274, "LDA", 0x4E99), // Boy native halt/control flags
  op(0xFCD277, "ORA", 0x4F47), // Dog native halt/control flags
  op(0xFCD27A, "BIT_imm", 0x0020),
  op(0xFCD27D, "BNE", ref.ReadyPortrait_upload),
  op(0xFCD27F, "LDA", 0x4EB3), // Boy current HP
  op(0xFCD282, "BEQ", ref.ReadyPortrait_upload),
  op(0xFCD284, "LDA", 0x4F61), // Dog current HP
  op(0xFCD287, "BEQ", ref.ReadyPortrait_upload),
  op(0xFCD289, "LDA", 0x3DE3), // free actor-list head
  op(0xFCD28C, "CMP_imm", 0x3DE5),
  op(0xFCD28F, "BCC", ref.ReadyPortrait_upload),
  op(0xFCD291, "CMP_imm", 0x4E89),
  op(0xFCD294, "BCS", ref.ReadyPortrait_upload),
  op(0xFCD296, "LDX_imm", ready & 0xFFFF),

  // ReadyPortrait_upload
  op(0xFCD299, "PHB"),
  op(0xFCD29A, "PEA", 0x8080),
  op(0xFCD29D, "PLB"),
  op(0xFCD29E, "PLB"),
  op(0xFCD29F, "STX_dp", 0x26),
  op(0xFCD2A1, "LDA_imm", 0x00FC),
  op(0xFCD2A4, "STA_dp", 0x28),
  op(0xFCD2A6, "LDA_imm", 0x6800),
  op(0xFCD2A9, "STA_dp", 0x2E),
  op(0xFCD2AB, "LDX_imm", 0x0040),
  op(0xFCD2AE, "JSL", 0x808650), // queue/upload portrait tiles through native DMA
  op(0xFCD2B2, "LDA_dp", 0x26),
  op(0xFCD2B4, "CLC"),
  op(0xFCD2B5, "ADC_imm", 0x0040),
  op(0xFCD2B8, "STA_dp", 0x26),
  op(0xFCD2BA, "LDA_imm", 0x6900),
  op(0xFCD2BD, "STA_dp", 0x2E),
  op(0xFCD2BF, "LDX_imm", 0x0040),
  op(0xFCD2C2, "JSL", 0x808650), // queue/upload portrait tiles through native DMA
  op(0xFCD2C6, "PLB"),
  op(0xFCD2C7, "RTL"),

  // DogVisualTick
  op(0xFCD2C8, "PHP"),
  op(0xFCD2C9, "PHA"),
  op(0xFCD2CA, "PHX"),
  op(0xFCD2CB, "PHY"),
  op(0xFCD2CC, "LDA", 0x2363), // current Dog form
  op(0xFCD2CF, "PHA"),
  op(0xFCD2D0, "JSL", ref.DogFormTick),
  op(0xFCD2D4, "PLA"),
  op(0xFCD2D5, "CMP", 0x2363), // current Dog form
  op(0xFCD2D8, "BEQ", ref.DogVisualTick_advance),
  op(0xFCD2DA, "LDA_imm", 0x000C),
  op(0xFCD2DD, "STA_long", 0x307DA8),
  op(0xFCD2E1, "LDA", 0x2363), // current Dog form
  op(0xFCD2E4, "STA_long", 0x307DAA),
  op(0xFCD2E8, "LDA", 0x4F43), // Dog palette selector
  op(0xFCD2EB, "AND_imm", 0x000E),
  op(0xFCD2EE, "STA_long", 0x307DAC),
  routine(0xFCD2F2, 0xFCD2F6, [["ASL"], ["ASL"], ["ASL"], ["ASL"]]), // palette buffer byte offset
  op(0xFCD2F6, "CLC"),
  op(0xFCD2F7, "ADC_imm", 0x6289),
  op(0xFCD2FA, "STA_dp", 0x26),
  op(0xFCD2FC, "LDX_imm", 0x0000),

  // DogVisualTick_copy
  op(0xFCD2FF, "TXY"),
  op(0xFCD300, "LDA_indirectY", 0x26),
  op(0xFCD302, "STA_longX", 0x307DB0),
  op(0xFCD306, "LSR"),
  op(0xFCD307, "AND_imm", 0x3DEF),
  op(0xFCD30A, "CLC"),
  op(0xFCD30B, "ADC_imm", 0x4210),
  op(0xFCD30E, "STA_longX", 0x307DD0),
  op(0xFCD312, "INX"),
  op(0xFCD313, "INX"),
  op(0xFCD314, "CPX_imm", 0x001E),
  op(0xFCD317, "BCC", ref.DogVisualTick_copy),
  op(0xFCD319, "LDA_imm", 0x7DD0),
  op(0xFCD31C, "JSR", ref.DogVisualTick_palette),
  op(0xFCD31F, "BRA", ref.DogVisualTick_done),

  // DogVisualTick_advance
  op(0xFCD321, "LDA_long", 0x307DA8),
  op(0xFCD325, "BEQ", ref.DogVisualTick_done),
  op(0xFCD327, "LDA", 0x2363), // current Dog form
  op(0xFCD32A, "CMP_long", 0x307DAA),
  op(0xFCD32E, "BNE", ref.DogVisualTick_cancel),
  op(0xFCD330, "LDA_long", 0x307DA8),
  op(0xFCD334, "DEC"),
  op(0xFCD335, "STA_long", 0x307DA8),
  op(0xFCD339, "BNE", ref.DogVisualTick_done),
  op(0xFCD33B, "LDA_imm", 0x7DB0),
  op(0xFCD33E, "JSR", ref.DogVisualTick_palette),
  op(0xFCD341, "BRA", ref.DogVisualTick_done),

  // DogVisualTick_cancel
  op(0xFCD343, "LDA_imm", 0x0000),
  op(0xFCD346, "STA_long", 0x307DA8),

  // DogVisualTick_done
  op(0xFCD34A, "PLY"),
  op(0xFCD34B, "PLX"),
  op(0xFCD34C, "PLA"),
  op(0xFCD34D, "PLP"),
  op(0xFCD34E, "RTL"),

  // DogVisualTick_palette
  op(0xFCD34F, "PHB"),
  op(0xFCD350, "PEA", 0x8080),
  op(0xFCD353, "PLB"),
  op(0xFCD354, "PLB"),
  op(0xFCD355, "STA_dp", 0x26),
  op(0xFCD357, "LDA_imm", 0x0030),
  op(0xFCD35A, "STA_dp", 0x28),
  op(0xFCD35C, "LDA_long", 0x307DAC),
  routine(0xFCD360, 0xFCD363, [["ASL"], ["ASL"], ["ASL"]]), // CGRAM color offset
  op(0xFCD363, "CLC"),
  op(0xFCD364, "ADC_imm", 0x0081),
  op(0xFCD367, "STA_dp", 0x2E),
  op(0xFCD369, "LDX_imm", 0x001E),
  op(0xFCD36C, "JSL", 0x8085FA), // queue/upload palette through native DMA
  op(0xFCD370, "PLB"),
  op(0xFCD371, "RTS"),
  write(normal, ...bitplanes(portrait)),
  write(ready, ...bitplanes(outline(portrait))),
]
