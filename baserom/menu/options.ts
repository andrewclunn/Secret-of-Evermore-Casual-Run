import { inventoryLimit } from "../events/inventory-limits.ts"
import { routine } from "../../src/cpu.ts"
import { little, write } from "../../src/patch.ts"

// $0814 holds the initial list. The native tail conditionally adds entries
// for alchemy and equipment, then always appends Targeting.
const playerStatus = 0x16
const action = 0x1A
const relabeled = 0x1C
export const initial = [playerStatus, action, relabeled] as const
const equipmentName = 0x67CD // bank $C4, shared with the $20 entry

export default [
  // Shop purchases increment first. Accept 9, reject 10 before storing the byte.
  routine(0xCE8E98, 0xCE8EA0, [
    ["LDA_X", 0x2315], ["INC"], ["CMP_imm8", inventoryLimit + 1], ["BMI", 0xCE8EAC],
  ]),
  // Change only the label pointer. The record's other fields remain intact.
  write(0xCE81BC, ...little(equipmentName)),
  routine(0xCE9A86, 0xCE9AA7, [
    ["LDA_imm", initial[0]], ["STA", 0x0814],
    ["LDA_imm", initial[1]], ["STA", 0x0816],
    ["LDA_imm", initial[2]], ["STA", 0x0818],
    // Skip the two fixed insertions for Window Edit ($1E) and Targeting ($22).
    ["NOP"], ["NOP"], ["NOP"], ["NOP"], ["NOP"], ["NOP"],
    ["NOP"], ["NOP"], ["NOP"], ["NOP"], ["NOP"], ["NOP"],
    ["LDY_imm", initial.length * 2],
  ]),
  // Supply zero to the following BEQ in place of the pressed-button test.
  routine(0xCEAE71, 0xCEAE77, [["LDA_imm", 0], ["NOP"], ["NOP"], ["NOP"]]),
]
