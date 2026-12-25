import { little, repeat, write } from "../../src/patch.ts"
import { call, end, globalScript, nop, setFlag, setWord, skip, when } from "../../src/event.ts"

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

// Village hut. An owner always gets the explanation. A late visitor without
// the charm gets the jungle warning. The grant falls through to the explanation.
const explain = [0x51, ...little(0x08A9), end]
const grant = [0x51, ...little(0x08A6), ...setFlag(magicGourd, true), 0x80, 0x30, 0x44]
const eligible = when([0x05, ...little(0x46D), 0x94], [...grant, ...explain])
const warning = [0x51, ...little(0x08AF), end]

export default [
  write(0xFCE400, ...globalScript(3),
    0x09, 0x05, ...little(magicGourd), 0x94, ...little(eligible.length - explain.length),
    ...eligible, ...warning),

  // Footknight checkmate. Queue weapon 6 only if missing, preserving NG+ equipment.
  write(0xF7FE00, 0x33, 0x60, ...globalScript(1), ...globalScript(4), 0x51, ...little(0x2211), 0x55, 0xC1),
  write(0xF7FE0B, ...call(swordReward), end),
  reward(swordReward, crusaderSword, setWord(0x2441, 6), 0x1C7A),

  // Final Dark Forest copy. Replace the old sword sequence with a charm grant.
  write(0xD9C876, ...call(gourdReward)),
  ...repeat(0xD9C87A, 14, 1, 0x4D),
  reward(gourdReward, magicGourd, setFlag(magicGourd, true), 0x0B61),

  // Native entry points
  write(0xD4D54A, ...call(0xFCE400), ...skip(0x005F)),
  write(0xD9D536, ...call(0xF7FE00), ...nop(1)),
  write(0xD4D551, 0x03), // retained operand after the unconditional skip at $D4D54E
]
