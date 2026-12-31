import { branch, byteEquals, nop, setFlag, showText, spawnNpc } from "../../src/event.ts"
import { little, write } from "../../src/patch.ts"

const zeroResponse = [0x09, 0x09, ...little(0x2553 - 0x2258), 0x94]
const unwindowed = (id: number) => [0x52, ...little(id)]

// Native spawn-directory IDs. Names are from the referenced character records.
export const npc = {
  oldWoman: 0x08,
  skelesnail: 0x26,
  legendaryViking: 0x56,
} as const

export default [
  // Remove one Skelesnail spawn in Quicksand desert; leave the other spawns.
  write(0xD3AD75, ...nop(spawnNpc(npc.skelesnail, 0x1B, 0x71).length)),
  // Village hut: replace the Old woman spawn, retaining the coordinates.
  write(0xD4E267, ...spawnNpc(npc.legendaryViking, 0x33, 0x11)),
  // Tiny's gate clears bit 7 at $22E2.
  write(0xD59E12, ...setFlag(0x457, false)),

  // Trigger IDs $F0 and $F3 bypass the original Dog-is-selected expressions.
  write(0xD6BB10, ...branch(0xD6BB10, 0xD6BB17)),
  write(0xD6BB42, ...branch(0xD6BB42, 0xD6BB49)),

  write(0xD98761, ...branch(0xD98761, 0xD98773, zeroResponse)),
  write(0xD98C16, ...branch(0xD98C16, 0xD98C31, zeroResponse)),
  // Tinker's condition retains a zero displacement in 2.6.
  write(0xD98C25, ...branch(0xD98C25, 0xD98C2E, [0x09, ...byteEquals(0x2356, 1)])),
  write(0xD9B7A0, ...showText(0x2FDC)),
  write(0xD9B7B2, ...unwindowed(0x2FDF)),
  write(0xD9B7C3, ...unwindowed(0x2FE2)),
  write(0xD9B7CE, ...unwindowed(0x2FE5)),
  write(0xDAA62B, ...showText(0x1F1D)),
]
