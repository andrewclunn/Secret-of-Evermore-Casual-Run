import { little, repeat, write } from "../../src/patch.ts"
import { call, end, setFlag, setWord, when } from "../../src/event.ts"

// Event bit indexes relative to $2258. See docs/mappings.md#events.
const crusaderSword = 0x0413 // $22DA bit 3
const magicGourd = 0x0052    // $2262 bit 2
const swordReward = 0xFCD000
const gourdReward = 0xFCD080

function reward(address: number, owned: number, grant: number[], message: number) {
  const missing = [0x05, ...little(owned), 0x94] // logical NOT of ownership
  const notify = [0x80, 0x52, ...little(message), 0x30, 0x44, 0xA7, 0x80]
  return write(address, ...when(missing, [...grant, ...notify]), end)
}

export default [
  // Footknight checkmate. Queue weapon 6 only if missing, preserving NG+ equipment.
  write(0xF7FE0B, ...call(swordReward), end),
  reward(swordReward, crusaderSword, setWord(0x2441, 6), 0x1C7A),

  // Final Dark Forest copy. Replace the old sword sequence with a charm grant.
  write(0xD9C876, ...call(gourdReward)),
  ...repeat(0xD9C87A, 14, 1, 0x4D),
  reward(gourdReward, magicGourd, setFlag(magicGourd, true), 0x0B61),
]
