import { write, hex } from "../../src/patch.ts"
import { op } from "../../src/cpu.ts"
import { ref } from "../symbols.ts"

export default [
  op(0xFC9000, "CPY_imm", 0x4E89),
  op(0xFC9003, "BNE", ref.ShadowDispatch_other),
  op(0xFC9005, "PHP"),
  op(0xFC9006, "PHA"),
  op(0xFC9007, "PHX"),
  op(0xFC9008, "PHY"),
  op(0xFC9009, "JSR", ref.ShadowTick),
  op(0xFC900C, "PLY"),
  op(0xFC900D, "PLX"),
  op(0xFC900E, "PLA"),
  op(0xFC900F, "PLP"),

  // ShadowDispatch_other
  op(0xFC9010, "CPY_imm", 0x4F37),
  op(0xFC9013, "BNE", ref.ShadowDispatch_checkClone),
  op(0xFC9015, "JSL", ref.DogFormTick),

  // ShadowDispatch_checkClone
  op(0xFC9019, "TYA"),
  op(0xFC901A, "CMP_long", ref.actor), // active reflection actor
  op(0xFC901E, "BNE", ref.ShadowDispatch_native),
  op(0xFC9020, "LDA_long", ref.magic), // initialization cookie
  op(0xFC9024, "CMP_imm", 0x5348),
  op(0xFC9027, "BNE", ref.ShadowDispatch_native),
  op(0xFC9029, "JML", ref.ShadowThink),

  // ShadowDispatch_native
  op(0xFC902D, "LDA_Y", 0x0010),
  op(0xFC9030, "STA", 0x0EB6),
  op(0xFC9033, "JML", 0xCFCC24),

  // ShadowMapReset
  op(0xFC9037, "PHP"),
  op(0xFC9038, "PHA"),
  op(0xFC9039, "LDA_long", ref.magic), // initialization cookie
  op(0xFC903D, "CMP_imm", 0x5348),
  op(0xFC9040, "BEQ", ref.ShadowMapReset_known),
  op(0xFC9042, "LDA_imm", 0x0000),
  op(0xFC9045, "STA_long", ref.cool), // remaining cooldown frames
  op(0xFC9049, "STA_long", ref.ticks), // reflection update counter
  op(0xFC904D, "BRA", ref.ShadowMapReset_init),

  // ShadowMapReset_known
  op(0xFC904F, "LDA_long", ref.actor), // active reflection actor
  op(0xFC9053, "BEQ", ref.ShadowMapReset_init),
  op(0xFC9055, "LDA_long", ref.cool), // remaining cooldown frames
  op(0xFC9059, "CMP_imm", 0x0078),
  op(0xFC905C, "BCS", ref.ShadowMapReset_init),
  op(0xFC905E, "LDA_imm", 0x0078),
  op(0xFC9061, "STA_long", ref.cool), // remaining cooldown frames

  // ShadowMapReset_init
  op(0xFC9065, "LDA_imm", 0x5348),
  op(0xFC9068, "STA_long", ref.magic), // initialization cookie
  op(0xFC906C, "LDA_imm", 0x0000),
  op(0xFC906F, "STA_long", ref.actor), // active reflection actor
  op(0xFC9073, "STA_long", ref.prev), // previous controller-3 buttons
  op(0xFC9077, "STA_long", ref.palette), // borrowed palette active flag
  op(0xFC907B, "STA_long", 0x307DA0),
  op(0xFC907F, "STA_long", 0x307DA2),
  op(0xFC9083, "PLA"),
  op(0xFC9084, "PLP"),
  op(0xFC9085, "LDA_imm", 0x0002),
  op(0xFC9088, "STA", 0x1074),
  op(0xFC908B, "RTL"),

  // ShadowTick
  op(0xFC908C, "LDA_long", ref.magic), // initialization cookie
  op(0xFC9090, "CMP_imm", 0x5348),
  op(0xFC9093, "BEQ", ref.ShadowTick_ready),
  op(0xFC9095, "LDA_imm", 0x5348),
  op(0xFC9098, "STA_long", ref.magic), // initialization cookie
  op(0xFC909C, "LDA_imm", 0x0000),
  op(0xFC909F, "STA_long", ref.actor), // active reflection actor
  op(0xFC90A3, "STA_long", ref.cool), // remaining cooldown frames
  op(0xFC90A7, "STA_long", ref.prev), // previous controller-3 buttons
  op(0xFC90AB, "STA_long", ref.palette), // borrowed palette active flag

  // ShadowTick_ready
  op(0xFC90AF, "LDA_long", 0x00421E),
  op(0xFC90B3, "BIT_imm", 0x000F),
  op(0xFC90B6, "BEQ", ref.ShadowTick_valid),
  op(0xFC90B8, "LDA_imm", 0x0000),

  // ShadowTick_valid
  op(0xFC90BB, "STA_long", ref.held), // current controller-3 buttons
  op(0xFC90BF, "EOR_imm", 0xFFFF),
  op(0xFC90C2, "ORA_long", ref.prev), // previous controller-3 buttons
  op(0xFC90C6, "EOR_imm", 0xFFFF),
  op(0xFC90C9, "STA_long", ref.edge), // new controller-3 button presses
  op(0xFC90CD, "LDA_long", ref.held), // current controller-3 buttons
  op(0xFC90D1, "STA_long", ref.prev), // previous controller-3 buttons
  op(0xFC90D5, "LDA_long", ref.cool), // remaining cooldown frames
  op(0xFC90D9, "BEQ", ref.ShadowTick_notCooling),
  op(0xFC90DB, "DEC"),
  op(0xFC90DC, "STA_long", ref.cool), // remaining cooldown frames

  // ShadowTick_notCooling
  op(0xFC90E0, "LDA", 0x2262), // charm inventory flags
  op(0xFC90E3, "BIT_imm", 0x0004),
  op(0xFC90E6, "BEQ", ref.ShadowTick_unavailable),
  op(0xFC90E8, "LDA", 0x2261), // party-absence / inventory flags
  op(0xFC90EB, "AND_imm", 0x0003),
  op(0xFC90EE, "BNE", ref.ShadowTick_unavailable),
  op(0xFC90F0, "LDA", 0x23BF), // unarmed-area flag
  op(0xFC90F3, "BNE", ref.ShadowTick_unavailable),
  op(0xFC90F5, "LDA", 0x0ABA), // Boy equipped weapon
  op(0xFC90F8, "BEQ", ref.ShadowTick_unavailable),
  op(0xFC90FA, "LDA", 0x4E99), // Boy native halt/control flags
  op(0xFC90FD, "ORA", 0x4F47), // Dog native halt/control flags
  op(0xFC9100, "BIT_imm", 0x0020),
  op(0xFC9103, "BNE", ref.ShadowTick_unavailable),
  op(0xFC9105, "LDA", 0x4EB3), // Boy current HP
  op(0xFC9108, "BEQ", ref.ShadowTick_unavailable),
  op(0xFC910A, "LDA", 0x4F61), // Dog current HP
  op(0xFC910D, "BEQ", ref.ShadowTick_unavailable),
  op(0xFC910F, "LDA_long", ref.actor), // active reflection actor
  op(0xFC9113, "BEQ", ref.ShadowTick_join),
  op(0xFC9115, "TAY"),
  op(0xFC9116, "LDA_Y", 0x002A),
  op(0xFC9119, "BEQ", ref.ShadowTick_killed),
  op(0xFC911B, "LDA_long", ref.edge), // new controller-3 button presses
  op(0xFC911F, "BIT_imm", 0x1000),
  op(0xFC9122, "BEQ", ref.ShadowTick_done),
  op(0xFC9124, "JSR", ref.ShadowRemove),
  op(0xFC9127, "LDA_imm", 0x0078),
  op(0xFC912A, "STA_long", ref.cool), // remaining cooldown frames
  op(0xFC912E, "RTS"),

  // ShadowTick_killed
  op(0xFC912F, "JSR", ref.ShadowRemove),
  op(0xFC9132, "LDA_imm", 0x0E10),
  op(0xFC9135, "STA_long", ref.cool), // remaining cooldown frames
  op(0xFC9139, "RTS"),

  // ShadowTick_unavailable
  op(0xFC913A, "LDA_long", ref.actor), // active reflection actor
  op(0xFC913E, "BEQ", ref.ShadowTick_done),
  op(0xFC9140, "JSR", ref.ShadowRemove),
  op(0xFC9143, "LDA_long", ref.cool), // remaining cooldown frames
  op(0xFC9147, "CMP_imm", 0x0078),
  op(0xFC914A, "BCS", ref.ShadowTick_done),
  op(0xFC914C, "LDA_imm", 0x0078),
  op(0xFC914F, "STA_long", ref.cool), // remaining cooldown frames

  // ShadowTick_done
  op(0xFC9153, "RTS"),

  // ShadowTick_join
  op(0xFC9154, "LDA_long", ref.cool), // remaining cooldown frames
  op(0xFC9158, "BNE", ref.ShadowTick_done),
  op(0xFC915A, "LDA_long", ref.edge), // new controller-3 button presses
  op(0xFC915E, "BIT_imm", 0x1000),
  op(0xFC9161, "BEQ", ref.ShadowTick_done),
  op(0xFC9163, "JSR", ref.ShadowSpawn),
  op(0xFC9166, "RTS"),

  // ShadowSpawn
  op(0xFC9167, "LDY", 0x3DE3), // free actor-list head
  op(0xFC916A, "BEQ", ref.ShadowSpawn_fail),
  op(0xFC916C, "CPY_imm", 0x3DE5),
  op(0xFC916F, "BCC", ref.ShadowSpawn_fail),
  op(0xFC9171, "CPY_imm", 0x4E89),
  op(0xFC9174, "BCC", ref.ShadowSpawn_allocated),

  // ShadowSpawn_fail
  op(0xFC9176, "RTS"),

  // ShadowSpawn_allocated
  op(0xFC9177, "LDA_Y", 0x005E),
  op(0xFC917A, "STA", 0x3DE3), // free actor-list head
  op(0xFC917D, "TYA"),
  op(0xFC917E, "STA_long", ref.actor), // active reflection actor
  op(0xFC9182, "TAX"),
  op(0xFC9183, "LDY_imm", 0x0000),

  // ShadowSpawn_copy
  op(0xFC9186, "LDA_Y", 0x4E89),
  op(0xFC9189, "STA_X", 0x0000),
  op(0xFC918C, "INX"),
  op(0xFC918D, "INX"),
  op(0xFC918E, "INY"),
  op(0xFC918F, "INY"),
  op(0xFC9190, "CPY_imm", 0x008E),
  op(0xFC9193, "BCC", ref.ShadowSpawn_copy),
  op(0xFC9195, "LDA_long", ref.actor), // active reflection actor
  op(0xFC9199, "TAY"),
  op(0xFC919A, "LDA", 0x3DDF), // active actor-list head
  op(0xFC919D, "STA_Y", 0x005E),
  op(0xFC91A0, "TYA"),
  op(0xFC91A1, "STA", 0x3DDF), // active actor-list head
  op(0xFC91A4, "LDA_imm", 0x0104),
  op(0xFC91A7, "STA_Y", 0x0010),
  op(0xFC91AA, "LDA_imm", 0x0800),
  op(0xFC91AD, "STA_Y", 0x0012),
  op(0xFC91B0, "LDA_imm", 0x0000),
  op(0xFC91B3, "STA_Y", 0x0014),
  op(0xFC91B6, "STA_Y", 0x0016),
  op(0xFC91B9, "STA_Y", 0x0024),
  op(0xFC91BC, "STA_Y", 0x0036),
  op(0xFC91BF, "STA_Y", 0x0038),
  op(0xFC91C2, "STA_Y", 0x0066),
  op(0xFC91C5, "STA_Y", 0x0068),
  op(0xFC91C8, "STA_Y", 0x0080),
  op(0xFC91CB, "STA_Y", 0x008C),
  op(0xFC91CE, "STA_Y", 0x0088),
  op(0xFC91D1, "STA_Y", 0x008A),
  op(0xFC91D4, "LDA_imm", 0x8000),
  op(0xFC91D7, "STA_Y", 0x006C),
  op(0xFC91DA, "LDA_imm", 0x0400),
  op(0xFC91DD, "STA_Y", 0x002E),
  op(0xFC91E0, "LDA", 0x4EA3),
  op(0xFC91E3, "CLC"),
  op(0xFC91E4, "ADC_imm", 0x0018),
  op(0xFC91E7, "STA_Y", 0x001A),
  op(0xFC91EA, "PHY"),
  op(0xFC91EB, "LDX_imm", 0x0000),

  // ShadowSpawn_record
  op(0xFC91EE, "LDA_X", 0x0A26),
  op(0xFC91F1, "STA_longX", ref.record), // formation-time combat/animation record
  op(0xFC91F5, "INX"),
  op(0xFC91F6, "INX"),
  op(0xFC91F7, "CPX_imm", 0x004A),
  op(0xFC91FA, "BCC", ref.ShadowSpawn_record),
  op(0xFC91FC, "PLY"),
  op(0xFC91FD, "LDA", 0x0ABA), // Boy equipped weapon
  op(0xFC9200, "STA_long", ref.weapon), // formation-time weapon
  op(0xFC9204, "LDA_Y", 0x002A),
  op(0xFC9207, "STA_long", ref.hp), // reflection HP ceiling / latest HP
  op(0xFC920B, "LDA_imm", 0x7E00),
  op(0xFC920E, "STA_Y", 0x0060),
  op(0xFC9211, "JSR", ref.ShadowPalette),
  op(0xFC9214, "RTS"),

  // ShadowRemove
  op(0xFC9215, "LDA_long", ref.actor), // active reflection actor
  op(0xFC9219, "BEQ", ref.ShadowRemove_done),
  op(0xFC921B, "STA_long", ref.tmp),
  op(0xFC921F, "LDX", 0x3DDF), // active actor-list head
  op(0xFC9222, "CMP", 0x3DDF), // active actor-list head
  op(0xFC9225, "BNE", ref.ShadowRemove_find),
  op(0xFC9227, "LDA_X", 0x005E),
  op(0xFC922A, "STA", 0x3DDF), // active actor-list head
  op(0xFC922D, "BRA", ref.ShadowRemove_release),

  // ShadowRemove_find
  op(0xFC922F, "CPX_imm", 0x0000),
  op(0xFC9232, "BEQ", ref.ShadowRemove_clear),
  op(0xFC9234, "LDA_X", 0x005E),
  op(0xFC9237, "CMP_long", ref.tmp),
  op(0xFC923B, "BEQ", ref.ShadowRemove_found),
  op(0xFC923D, "TAX"),
  op(0xFC923E, "BRA", ref.ShadowRemove_find),

  // ShadowRemove_found
  op(0xFC9240, "LDA_long", ref.tmp),
  op(0xFC9244, "TAY"),
  op(0xFC9245, "LDA_Y", 0x005E),
  op(0xFC9248, "STA_X", 0x005E),
  op(0xFC924B, "TYX"),

  // ShadowRemove_release
  op(0xFC924C, "PHX"),
  op(0xFC924D, "JSR", ref.ShadowPaletteRestore),
  op(0xFC9250, "PLX"),
  op(0xFC9251, "LDA", 0x3DE3), // free actor-list head
  op(0xFC9254, "STA_X", 0x005E),
  op(0xFC9257, "STZ_X", 0x0010),
  op(0xFC925A, "STX", 0x3DE3), // free actor-list head

  // ShadowRemove_clear
  op(0xFC925D, "LDA_imm", 0x0000),
  op(0xFC9260, "STA_long", ref.actor), // active reflection actor

  // ShadowRemove_done
  op(0xFC9264, "RTS"),

  // ShadowThink
  op(0xFC9265, "LDA_long", ref.ticks), // reflection update counter
  op(0xFC9269, "INC"),
  op(0xFC926A, "STA_long", ref.ticks), // reflection update counter
  op(0xFC926E, "LDA_Y", 0x0010),
  op(0xFC9271, "STA", 0x0EB6),
  op(0xFC9274, "BIT_imm", 0x0040),
  op(0xFC9277, "BEQ", ref.ShadowThink_free),
  op(0xFC9279, "RTL"),

  // ShadowThink_free
  op(0xFC927A, "LDA_Y", 0x0012),
  op(0xFC927D, "STA", 0x0EB8),
  op(0xFC9280, "LDA_Y", 0x0016),
  op(0xFC9283, "AND_imm", 0xC000),
  op(0xFC9286, "STA_Y", 0x0016),
  op(0xFC9289, "LDA_imm", 0x0000),
  op(0xFC928C, "STA_Y", 0x0068),
  op(0xFC928F, "LDA_Y", 0x002A),
  op(0xFC9292, "CMP_long", ref.hp), // reflection HP ceiling / latest HP
  op(0xFC9296, "BCC", ref.ShadowThink_hpOK),
  op(0xFC9298, "LDA_long", ref.hp), // reflection HP ceiling / latest HP
  op(0xFC929C, "STA_Y", 0x002A),

  // ShadowThink_hpOK
  op(0xFC929F, "STA_long", ref.hp), // reflection HP ceiling / latest HP
  op(0xFC92A3, "LDA_Y", 0x002A),
  op(0xFC92A6, "BEQ", ref.ShadowThink_idle),
  op(0xFC92A8, "LDA_long", ref.held), // current controller-3 buttons
  op(0xFC92AC, "AND_imm", 0x0F00),
  op(0xFC92AF, "BEQ", ref.ShadowThink_charge),
  op(0xFC92B1, "XBA"),
  op(0xFC92B2, "AND_imm", 0x000F),
  op(0xFC92B5, "TAX"),
  op(0xFC92B6, "LDA_longX", 0x8FCBFE),
  op(0xFC92BA, "AND_imm", 0x00FF),
  op(0xFC92BD, "STA_Y", 0x0022),

  // ShadowThink_charge
  op(0xFC92C0, "LDA_Y", 0x002E),
  op(0xFC92C3, "CLC"),
  op(0xFC92C4, "ADC_imm", 0x000A),
  op(0xFC92C7, "CMP_long", ref.record + 0x2C), // formation-time combat/animation record
  op(0xFC92CB, "BCC", ref.ShadowThink_baseCharge),
  op(0xFC92CD, "LDA_long", ref.record + 0x2C), // formation-time combat/animation record

  // ShadowThink_baseCharge
  op(0xFC92D1, "STA_Y", 0x002E),
  op(0xFC92D4, "LDA_long", ref.held), // current controller-3 buttons
  op(0xFC92D8, "BIT_imm", 0x8000),
  op(0xFC92DB, "BEQ", ref.ShadowThink_attack),
  op(0xFC92DD, "LDA_Y", 0x002E),
  op(0xFC92E0, "CLC"),
  op(0xFC92E1, "ADC_imm", 0x0007),
  op(0xFC92E4, "CMP_long", ref.record + 0x2C), // formation-time combat/animation record
  op(0xFC92E8, "BCC", ref.ShadowThink_walkCharge),
  op(0xFC92EA, "LDA_long", ref.record + 0x2C), // formation-time combat/animation record

  // ShadowThink_walkCharge
  op(0xFC92EE, "STA_Y", 0x002E),

  // ShadowThink_attack
  op(0xFC92F1, "LDA_long", ref.edge), // new controller-3 button presses
  op(0xFC92F5, "BIT_imm", 0x0080),
  op(0xFC92F8, "BEQ", ref.ShadowThink_move),
  op(0xFC92FA, "LDA", 0x23BF), // unarmed-area flag
  op(0xFC92FD, "BNE", ref.ShadowThink_move),
  op(0xFC92FF, "JML", 0x9082D8),

  // ShadowThink_move
  op(0xFC9303, "LDA_long", ref.held), // current controller-3 buttons
  op(0xFC9307, "AND_imm", 0x0F00),
  op(0xFC930A, "BEQ", ref.ShadowThink_idle),
  op(0xFC930C, "LDA_long", ref.held), // current controller-3 buttons
  op(0xFC9310, "BIT_imm", 0x8000),
  op(0xFC9313, "BNE", ref.ShadowThink_walk),
  op(0xFC9315, "JML", 0x9082A8),

  // ShadowThink_walk
  op(0xFC9319, "JML", 0x90824B),

  // ShadowThink_idle
  op(0xFC931D, "JML", 0x90828E),

  // ShadowDamage
  op(0xFC9321, "LDY_dp", 0x4C),
  op(0xFC9323, "TYA"),
  op(0xFC9324, "CMP_long", ref.actor), // active reflection actor
  op(0xFC9328, "BEQ", ref.ShadowDamage_clone),
  op(0xFC932A, "LDA_Y", 0x002A),
  op(0xFC932D, "JML", 0xCFC1F5),

  // ShadowDamage_clone
  op(0xFC9331, "LDA_Y", 0x002A),
  op(0xFC9334, "SEC"),
  op(0xFC9335, "SBC_Y", 0x0076),
  op(0xFC9338, "BCS", ref.ShadowDamage_keep),
  op(0xFC933A, "LDA_imm", 0x0000),

  // ShadowDamage_keep
  op(0xFC933D, "STA_Y", 0x002A),
  op(0xFC9340, "STA_long", ref.hp), // reflection HP ceiling / latest HP
  op(0xFC9344, "LDA_imm", 0x0000),
  op(0xFC9347, "STA_Y", 0x0076),
  op(0xFC934A, "STA_Y", 0x0014),
  op(0xFC934D, "LDA_Y", 0x0012),
  op(0xFC9350, "AND_imm", 0xFB87),
  op(0xFC9353, "STA_Y", 0x0012),
  op(0xFC9356, "RTL"),
  op(0xFC9357, "LDA_dp", 0x4C),
  op(0xFC9359, "CMP_long", ref.actor), // active reflection actor
  op(0xFC935D, "BEQ", ref.ShadowWeaponExp_clone),
  op(0xFC935F, "JML", 0xC57410),

  // ShadowWeaponExp_clone
  op(0xFC9363, "LDA", 0x0ABA), // Boy equipped weapon
  op(0xFC9366, "PHA"),
  op(0xFC9367, "LDA", 0x0A52),
  op(0xFC936A, "PHA"),
  op(0xFC936B, "LDA_long", ref.weapon), // formation-time weapon
  op(0xFC936F, "STA", 0x0ABA), // Boy equipped weapon
  op(0xFC9372, "JSL", 0xC57410),
  op(0xFC9376, "PLA"),
  op(0xFC9377, "STA", 0x0A52),
  op(0xFC937A, "PLA"),
  op(0xFC937B, "STA", 0x0ABA), // Boy equipped weapon
  op(0xFC937E, "RTL"),

  // ShadowPalette
  op(0xFC937F, "PHY"),
  op(0xFC9380, "LDA_imm", 0x000A),
  op(0xFC9383, "STA_long", ref.palIndex), // borrowed palette selector

  // ShadowPalette_candidate
  op(0xFC9387, "LDX", 0x3DDF), // active actor-list head

  // ShadowPalette_scan
  op(0xFC938A, "CPX_imm", 0x0000),
  op(0xFC938D, "BEQ", ref.ShadowPalette_available),
  op(0xFC938F, "LDA_X", 0x000C),
  op(0xFC9392, "AND_imm", 0x000E),
  op(0xFC9395, "CMP_long", ref.palIndex), // borrowed palette selector
  op(0xFC9399, "BEQ", ref.ShadowPalette_next),
  op(0xFC939B, "LDA_X", 0x005E),
  op(0xFC939E, "TAX"),
  op(0xFC939F, "BRA", ref.ShadowPalette_scan),

  // ShadowPalette_next
  op(0xFC93A1, "LDA_long", ref.palIndex), // borrowed palette selector
  op(0xFC93A5, "DEC"),
  op(0xFC93A6, "DEC"),
  op(0xFC93A7, "CMP_imm", 0x0006),
  op(0xFC93AA, "BNE", ref.ShadowPalette_notReserved),
  op(0xFC93AC, "DEC"),
  op(0xFC93AD, "DEC"),

  // ShadowPalette_notReserved
  op(0xFC93AE, "STA_long", ref.palIndex), // borrowed palette selector
  op(0xFC93B2, "BPL", ref.ShadowPalette_candidate),
  op(0xFC93B4, "BRA", ref.ShadowPalette_end),

  // ShadowPalette_available
  op(0xFC93B6, "LDA_long", ref.palIndex), // borrowed palette selector
  write(0xFC93BA, ...hex("0A 0A 0A 0A")),
  op(0xFC93BE, "CLC"),
  op(0xFC93BF, "ADC_imm", 0x6289),
  op(0xFC93C2, "STA_long", ref.palBuffer), // borrowed palette-buffer address
  op(0xFC93C6, "STA_dp", 0x26),
  op(0xFC93C8, "LDX_imm", 0x0000),

  // ShadowPalette_copy
  op(0xFC93CB, "TXY"),
  op(0xFC93CC, "LDA_indirectY", 0x26),
  op(0xFC93CE, "STA_longX", 0x307D40),
  op(0xFC93D2, "LDA_longX", ref.ShadowBlueSources),
  op(0xFC93D6, "TAX"),
  op(0xFC93D7, "LDA_X", 0x0000),
  op(0xFC93DA, "TYX"),
  op(0xFC93DB, "STA_indirectY", 0x26),
  op(0xFC93DD, "INX"),
  op(0xFC93DE, "INX"),
  op(0xFC93DF, "CPX_imm", 0x001E),
  op(0xFC93E2, "BCC", ref.ShadowPalette_copy),
  op(0xFC93E4, "PLY"),
  op(0xFC93E5, "LDA_long", ref.palIndex), // borrowed palette selector
  op(0xFC93E9, "STA_Y", 0x000C),
  op(0xFC93EC, "XBA"),
  op(0xFC93ED, "ORA_long", ref.palIndex), // borrowed palette selector
  op(0xFC93F1, "STA_Y", 0x0074),
  op(0xFC93F4, "LDA_imm", 0x0001),
  op(0xFC93F7, "STA_long", ref.palette), // borrowed palette active flag
  op(0xFC93FB, "PHY"),
  op(0xFC93FC, "JSR", ref.ShadowPaletteUpload),

  // ShadowPalette_end
  op(0xFC93FF, "PLY"),
  op(0xFC9400, "RTS"),

  // ShadowPaletteRestore
  op(0xFC9401, "LDA_long", ref.palette), // borrowed palette active flag
  op(0xFC9405, "BEQ", ref.ShadowPaletteRestore_end),
  op(0xFC9407, "LDA_long", ref.palBuffer), // borrowed palette-buffer address
  op(0xFC940B, "STA_dp", 0x26),
  op(0xFC940D, "LDX_imm", 0x0000),

  // ShadowPaletteRestore_copy
  op(0xFC9410, "TXY"),
  op(0xFC9411, "LDA_longX", 0x307D40),
  op(0xFC9415, "STA_indirectY", 0x26),
  op(0xFC9417, "INX"),
  op(0xFC9418, "INX"),
  op(0xFC9419, "CPX_imm", 0x001E),
  op(0xFC941C, "BCC", ref.ShadowPaletteRestore_copy),
  op(0xFC941E, "LDA_imm", 0x0000),
  op(0xFC9421, "STA_long", ref.palette), // borrowed palette active flag
  op(0xFC9425, "JSR", ref.ShadowPaletteUpload),

  // ShadowPaletteRestore_end
  op(0xFC9428, "RTS"),

  // ShadowPaletteUpload
  op(0xFC9429, "PHB"),
  op(0xFC942A, "PEA", 0x8080),
  op(0xFC942D, "PLB"),
  op(0xFC942E, "PLB"),
  op(0xFC942F, "LDA_long", ref.palBuffer), // borrowed palette-buffer address
  op(0xFC9433, "STA_dp", 0x26),
  op(0xFC9435, "LDA_imm", 0x007E),
  op(0xFC9438, "STA_dp", 0x28),
  op(0xFC943A, "LDA_long", ref.palIndex), // borrowed palette selector
  write(0xFC943E, ...hex("0A 0A 0A")),
  op(0xFC9441, "CLC"),
  op(0xFC9442, "ADC_imm", 0x0081),
  op(0xFC9445, "STA_dp", 0x2E),
  op(0xFC9447, "LDX_imm", 0x001E),
  op(0xFC944A, "JSL", 0x8085FA), // queue/upload palette through native DMA
  op(0xFC944E, "PLB"),
  op(0xFC944F, "RTS"),

  // ShadowBlueSources
  write(0xFC9450, ...hex("53 63 53 63 55 63 57 63 57 63")),
  write(0xFC945A, ...hex("53 63 55 63 57 63")),
  write(0xFC9460, ...hex("53 63 55 63 57 63")),
  write(0xFC9466, ...hex("53 63 55 63 57 63 57 63")),

  // ShadowTargetEligible
  op(0xFC946E, "PHP"),
  op(0xFC946F, "PHA"),
  op(0xFC9470, "TYA"),
  op(0xFC9471, "CMP_long", ref.actor), // active reflection actor
  op(0xFC9475, "BNE", ref.ShadowTargetEligible_native),
  op(0xFC9477, "LDA_long", ref.magic), // initialization cookie
  op(0xFC947B, "CMP_imm", 0x5348),
  op(0xFC947E, "BNE", ref.ShadowTargetEligible_native),
  op(0xFC9480, "PLA"),
  op(0xFC9481, "PLP"),
  op(0xFC9482, "SEC"),
  op(0xFC9483, "RTL"),

  // ShadowTargetEligible_native
  op(0xFC9484, "PLA"),
  op(0xFC9485, "PLP"),
  op(0xFC9486, "LDA", 0x05AD),
  op(0xFC9489, "BIT_imm", 0x0004),
  op(0xFC948C, "JML", 0xCC865E),

  // Read_0F8292
  write(0xFCB000, ...hex("08 E0")),
  write(0xFCB003, ...hex("7E F0 06 28 BF 23")),
  write(0xFCB00A, ...hex("8E 6B 28 AF 23 7E 30 6B")),

  // Read_0F829D
  write(0xFCB012, ...hex("08 E0")),
  write(0xFCB015, ...hex("7E F0 06 28 BF 25")),
  write(0xFCB01C, ...hex("8E 6B 28 AF 25 7E 30 6B")),

  // Read_0F82D4
  write(0xFCB024, ...hex("08 E0")),
  write(0xFCB027, ...hex("7E F0 06 28 BF 23")),
  write(0xFCB02E, ...hex("8E 6B 28 AF 23 7E 30 6B")),

  // Read_0F82DF
  write(0xFCB036, ...hex("08 E0")),
  write(0xFCB039, ...hex("7E F0 06 28 BF 25")),
  write(0xFCB040, ...hex("8E 6B 28 AF 25 7E 30 6B")),

  // Read_0F868E
  write(0xFCB048, ...hex("08 E0")),
  write(0xFCB04B, ...hex("7E F0 06 28 BF 27")),
  write(0xFCB052, ...hex("8E 6B 28 AF 27 7E 30 6B")),

  // Read_0F91E0
  write(0xFCB05A, ...hex("08 E0")),
  write(0xFCB05D, ...hex("7E F0 06 28 BF 0F")),
  write(0xFCB064, ...hex("8E 6B 28 AF 0F 7E 30 6B")),

  // Read_0FB0C3
  write(0xFCB06C, ...hex("08 E0")),
  write(0xFCB06F, ...hex("7E F0 06 28 1F 05")),
  write(0xFCB076, ...hex("8E 6B 28 0F 05 7E 30 6B")),

  // Read_0FB15B
  write(0xFCB07E, ...hex("08 E0")),
  write(0xFCB081, ...hex("7E F0 06 28 BF 0F")),
  write(0xFCB088, ...hex("8E 6B 28 AF 0F 7E 30 6B")),

  // Read_0FB162
  write(0xFCB090, ...hex("08 E0")),
  write(0xFCB093, ...hex("7E F0 06 28 BF 11")),
  write(0xFCB09A, ...hex("8E 6B 28 AF 11 7E 30 6B")),

  // Read_0FB169
  write(0xFCB0A2, ...hex("08 E0")),
  write(0xFCB0A5, ...hex("7E F0 06 28 BF 17")),
  write(0xFCB0AC, ...hex("8E 6B 28 AF 17 7E 30 6B")),

  // Read_0FB463
  write(0xFCB0B4, ...hex("08 E0")),
  write(0xFCB0B7, ...hex("7E F0 06 28 BF 32")),
  write(0xFCB0BE, ...hex("8E 6B 28 AF 32 7E 30 6B")),

  // Read_0FB472
  write(0xFCB0C6, ...hex("08 E0")),
  write(0xFCB0C9, ...hex("7E F0 06 28 BF 0D")),
  write(0xFCB0D0, ...hex("8E 6B 28 AF 0D 7E 30 6B")),

  // Read_0FB4AE
  write(0xFCB0D8, ...hex("08 E0")),
  write(0xFCB0DB, ...hex("7E F0 06 28 BF 0D")),
  write(0xFCB0E2, ...hex("8E 6B 28 AF 0D 7E 30 6B")),

  // Read_0FB575
  write(0xFCB0EA, ...hex("08 E0")),
  write(0xFCB0ED, ...hex("7E F0 06 28 BF 30")),
  write(0xFCB0F4, ...hex("8E 6B 28 AF 30 7E 30 6B")),

  // Read_0FB5D3
  write(0xFCB0FC, ...hex("08 E0")),
  write(0xFCB0FF, ...hex("7E F0 06 28 BF 30")),
  write(0xFCB106, ...hex("8E 6B 28 AF 30 7E 30 6B")),

  // Read_0FB5EB
  write(0xFCB10E, ...hex("08 E0")),
  write(0xFCB111, ...hex("7E F0 06 28 BF 30")),
  write(0xFCB118, ...hex("8E 6B 28 AF 30 7E 30 6B")),

  // Read_0FB651
  write(0xFCB120, ...hex("08 E0")),
  write(0xFCB123, ...hex("7E F0 06 28 FF 0D")),
  write(0xFCB12A, ...hex("8E 6B 28 EF 0D 7E 30 6B")),

  // Read_0FB66B
  write(0xFCB132, ...hex("08 E0")),
  write(0xFCB135, ...hex("7E F0 06 28 FF 0D")),
  write(0xFCB13C, ...hex("8E 6B 28 EF 0D 7E 30 6B")),

  // Read_0FB9FB
  write(0xFCB144, ...hex("08 E0")),
  write(0xFCB147, ...hex("7E F0 06 28 BF 07")),
  write(0xFCB14E, ...hex("8E 6B 28 AF 07 7E 30 6B")),

  // Read_0FBA27
  write(0xFCB156, ...hex("08 E0")),
  write(0xFCB159, ...hex("7E F0 06 28 BF 1F")),
  write(0xFCB160, ...hex("8E 6B 28 AF 1F 7E 30 6B")),

  // Read_0FBA46
  write(0xFCB168, ...hex("08 E0")),
  write(0xFCB16B, ...hex("7E F0 06 28 BF 07")),
  write(0xFCB172, ...hex("8E 6B 28 AF 07 7E 30 6B")),

  // Read_0FBA53
  write(0xFCB17A, ...hex("08 E0")),
  write(0xFCB17D, ...hex("7E F0 06 28 7F 21")),
  write(0xFCB184, ...hex("8E 6B 28 6F 21 7E 30 6B")),

  // Read_0FBA59
  write(0xFCB18C, ...hex("08 E0")),
  write(0xFCB18F, ...hex("7E F0 06 28 BF 21")),
  write(0xFCB196, ...hex("8E 6B 28 AF 21 7E 30 6B")),

  // Read_0FC042
  write(0xFCB19E, ...hex("08 E0")),
  write(0xFCB1A1, ...hex("7E F0 06 28 BF 19")),
  write(0xFCB1A8, ...hex("8E 6B 28 AF 19 7E 30 6B")),

  // Read_0FC072
  write(0xFCB1B0, ...hex("08 E0")),
  write(0xFCB1B3, ...hex("7E F0 06 28 BF 1B")),
  write(0xFCB1BA, ...hex("8E 6B 28 AF 1B 7E 30 6B")),

  // Read_0FC0AC
  write(0xFCB1C2, ...hex("08 E0")),
  write(0xFCB1C5, ...hex("7E F0 06 28 DF 0F")),
  write(0xFCB1CC, ...hex("8E 6B 28 CF 0F 7E 30 6B")),

  // Read_0FC0B2
  write(0xFCB1D4, ...hex("08 E0")),
  write(0xFCB1D7, ...hex("7E F0 06 28 BF 0F")),
  write(0xFCB1DE, ...hex("8E 6B 28 AF 0F 7E 30 6B")),

  // Read_0FC1D6
  write(0xFCB1E6, ...hex("08 E0")),
  write(0xFCB1E9, ...hex("7E F0 06 28 BF 48")),
  write(0xFCB1F0, ...hex("8E 6B 28 AF 48 7E 30 6B")),

  // Read_0FC2C4
  write(0xFCB1F8, ...hex("08 E0")),
  write(0xFCB1FB, ...hex("7E F0 06 28 BF 40")),
  write(0xFCB202, ...hex("8E 6B 28 AF 40 7E 30 6B")),

  // Read_0FC4BA
  write(0xFCB20A, ...hex("08 E0")),
  write(0xFCB20D, ...hex("7E F0 06 28 BF 07")),
  write(0xFCB214, ...hex("8E 6B 28 AF 07 7E 30 6B")),

  // Read_0FC50A
  write(0xFCB21C, ...hex("08 E0")),
  write(0xFCB21F, ...hex("7E F0 06 28 BF 32")),
  write(0xFCB226, ...hex("8E 6B 28 AF 32 7E 30 6B")),

  // Read_0FCC5D
  write(0xFCB22E, ...hex("08 E0")),
  write(0xFCB231, ...hex("7E F0 06 28 7F 2E")),
  write(0xFCB238, ...hex("8E 6B 28 6F 2E 7E 30 6B")),

  // Read_0FCD1A
  write(0xFCB240, ...hex("08 E0")),
  write(0xFCB243, ...hex("7E F0 06 28 BF 03")),
  write(0xFCB24A, ...hex("8E 6B 28 AF 03 7E 30 6B")),

  // Read_0FD322
  write(0xFCB252, ...hex("08 E0")),
  write(0xFCB255, ...hex("7E F0 06 28 BF 34")),
  write(0xFCB25C, ...hex("8E 6B 28 AF 34 7E 30 6B")),

  // Read_0FD337
  write(0xFCB264, ...hex("08 E0")),
  write(0xFCB267, ...hex("7E F0 06 28 BF 3A")),
  write(0xFCB26E, ...hex("8E 6B 28 AF 3A 7E 30 6B")),

  // Read_0FD4BB
  write(0xFCB276, ...hex("08 E0")),
  write(0xFCB279, ...hex("7E F0 06 28 BF 3E")),
  write(0xFCB280, ...hex("8E 6B 28 AF 3E 7E 30 6B")),

  // Read_0FD4D9
  write(0xFCB288, ...hex("08 E0")),
  write(0xFCB28B, ...hex("7E F0 06 28 BF 3E")),
  write(0xFCB292, ...hex("8E 6B 28 AF 3E 7E 30 6B")),

  // Read_0FD6AD
  write(0xFCB29A, ...hex("08 E0")),
  write(0xFCB29D, ...hex("7E F0 06 28 DF 15")),
  write(0xFCB2A4, ...hex("8E 6B 28 CF 15 7E 30 6B")),

  // Read_0FD6B3
  write(0xFCB2AC, ...hex("08 E0")),
  write(0xFCB2AF, ...hex("7E F0 06 28 BF 13")),
  write(0xFCB2B6, ...hex("8E 6B 28 AF 13 7E 30 6B")),

  // Read_0FD727
  write(0xFCB2BE, ...hex("08 E0")),
  write(0xFCB2C1, ...hex("7E F0 06 28 DF 15")),
  write(0xFCB2C8, ...hex("8E 6B 28 CF 15 7E 30 6B")),

  // Read_0FD72D
  write(0xFCB2D0, ...hex("08 E0")),
  write(0xFCB2D3, ...hex("7E F0 06 28 BF 13")),
  write(0xFCB2DA, ...hex("8E 6B 28 AF 13 7E 30 6B")),

  // Read_0FDA10
  write(0xFCB2E2, ...hex("08 E0")),
  write(0xFCB2E5, ...hex("7E F0 06 28 BF 0D")),
  write(0xFCB2EC, ...hex("8E 6B 28 AF 0D 7E 30 6B")),

  // Read_0FDA25
  write(0xFCB2F4, ...hex("08 E0")),
  write(0xFCB2F7, ...hex("7E F0 06 28 DF 13")),
  write(0xFCB2FE, ...hex("8E 6B 28 CF 13 7E 30 6B")),

  // Read_0FDA37
  write(0xFCB306, ...hex("08 E0")),
  write(0xFCB309, ...hex("7E F0 06 28 DF 13")),
  write(0xFCB310, ...hex("8E 6B 28 CF 13 7E 30 6B")),

  // Read_0FDBDF
  write(0xFCB318, ...hex("08 E0")),
  write(0xFCB31B, ...hex("7E F0 06 28 BF 34")),
  write(0xFCB322, ...hex("8E 6B 28 AF 34 7E 30 6B")),

  // Read_0FDEAB
  write(0xFCB32A, ...hex("08 E0")),
  write(0xFCB32D, ...hex("7E F0 06 28 BF 17")),
  write(0xFCB334, ...hex("8E 6B 28 AF 17 7E 30 6B")),

  // Read_108258
  write(0xFCB33C, ...hex("08 E0")),
  write(0xFCB33F, ...hex("7E F0 06 28 BF 34")),
  write(0xFCB346, ...hex("8E 6B 28 AF 34 7E 30 6B")),

  // Read_108286
  write(0xFCB34E, ...hex("08 E0")),
  write(0xFCB351, ...hex("7E F0 06 28 BF 36")),
  write(0xFCB358, ...hex("8E 6B 28 AF 36 7E 30 6B")),

  // Read_108293
  write(0xFCB360, ...hex("08 E0")),
  write(0xFCB363, ...hex("7E F0 06 28 BF 32")),
  write(0xFCB36A, ...hex("8E 6B 28 AF 32 7E 30 6B")),

  // Read_1082A0
  write(0xFCB372, ...hex("08 E0")),
  write(0xFCB375, ...hex("7E F0 06 28 BF 46")),
  write(0xFCB37C, ...hex("8E 6B 28 AF 46 7E 30 6B")),

  // Read_1082F8
  write(0xFCB384, ...hex("08 E0")),
  write(0xFCB387, ...hex("7E F0 06 28 BF 3E")),
  write(0xFCB38E, ...hex("8E 6B 28 AF 3E 7E 30 6B")),
  write(0xFCB396, ...hex("08 E0")),
  write(0xFCB399, ...hex("7E F0 06 28 BF 3C")),
  write(0xFCB3A0, ...hex("8E 6B 28 AF 3C 7E 30 6B")),
  write(0xFCB3A8, ...hex("08 E0")),
  write(0xFCB3AB, ...hex("7E F0 06 28 BF 3A")),
  write(0xFCB3B2, ...hex("8E 6B 28 AF 3A 7E 30 6B")),
  write(0xFCB3BA, ...hex("08 E0")),
  write(0xFCB3BD, ...hex("7E F0 06 28 BF 38")),
  write(0xFCB3C4, ...hex("8E 6B 28 AF 38 7E 30 6B")),

  // Read_108587
  write(0xFCB3CC, ...hex("08 E0")),
  write(0xFCB3CF, ...hex("7E F0 06 28 BF 44")),
  write(0xFCB3D6, ...hex("8E 6B 28 AF 44 7E 30 6B")),

  // Read_10858D
  write(0xFCB3DE, ...hex("08 E0")),
  write(0xFCB3E1, ...hex("7E F0 06 28 BF 42")),
  write(0xFCB3E8, ...hex("8E 6B 28 AF 42 7E 30 6B")),

  // Read_10CD01
  write(0xFCB3F0, ...hex("08 E0")),
  write(0xFCB3F3, ...hex("7E F0 06 28 BF 0B")),
  write(0xFCB3FA, ...hex("8E 6B 28 AF 0B 7E 30 6B")),

  // Read_10CD1B
  write(0xFCB402, ...hex("08 E0")),
  write(0xFCB405, ...hex("7E F0 06 28 BF 09")),
  write(0xFCB40C, ...hex("8E 6B 28 AF 09 7E 30 6B")),

  // Read_10CD44
  write(0xFCB414, ...hex("08 E0")),
  write(0xFCB417, ...hex("7E F0 06 28 BF 09")),
  write(0xFCB41E, ...hex("8E 6B 28 AF 09 7E 30 6B")),
]
