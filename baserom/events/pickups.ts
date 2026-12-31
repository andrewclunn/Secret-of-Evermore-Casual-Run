import { little, write } from "../../src/patch.ts"
import { call, end, globalScript, setFlag, setWord, skip, when } from "../../src/event.ts"
import { goods, ingredients } from "../combat/loot.ts"

const award = 0xF19000
const message = 0xF19200
const container = 0xF98000
const enemy = 0xF98053
const success = 0x0490
const prize = 0x2391
const amount = 0x2393
const extra = 0x2461
const offset = (address: number) => little(address - 0x2258)
const readWord = (address: number) => [0x09, ...offset(address)]
const push = 0x29
const unwindowed = (id: number) => [0x52, ...little(id), end]

// Each failed comparison skips to the next good. A full stack skips only the increment and still sets success.
const tradeGoods = Object.values(goods)
const isPrize = (id: number) => [0x08, ...offset(prize), push, 0x04, ...little(id), 0xA2]
function addOne(counter: number) {
  const read = [0x07, ...offset(counter)]
  const belowLimit = [...read, push, 0x02, 99, 0x9E]
  const increment = [0x14, ...offset(counter), ...read, push, 0x31, 0x9A]
  return [...when(belowLimit, increment), ...setFlag(success, true)]
}

// The VM sets the high bit on the last operation in each expression.
function isIngredient(check?: number[]) {
  const item = [...readWord(prize), push, 0x04]
  const range = [...item, ...little(ingredients.wax), 0x21, push, ...item, ...little(ingredients.acorns), 0x20]
  return check ? [...range, 0x28, push, ...check, 0xA8] : [...range, 0xA8]
}
const noExtra = [...readWord(extra), push, 0x30, 0x22]
const single = [...readWord(amount), push, 0x31, 0x22]

// $D2AA3A redirects a separate byte counter to this quantity check.
const count = [0x07, ...offset(0x2305)]
const bonus = [0x08, ...offset(extra)]
export default [
  write(0xF7F300, ...when([...count, push, ...bonus, 0x1A, push, 2, 99, 0x9E], [
    0x14, ...offset(0x2305), ...count, push, 0x31, push, ...bonus, 0x1A, 0x9A,
    ...setFlag(success, true),
  ]), end),
  write(0xD2A5C6, ...call(award), end),
  write(award, ...tradeGoods.flatMap(([id, counter]) =>
    when(isPrize(id), [...addOne(counter), end])), end),
  write(0xD2B154, ...call(message), end),
  write(message, ...tradeGoods.flatMap(([id, , display]) =>
    when(isPrize(id), unwindowed(display))), ...unwindowed(0x001B)),

  write(0xD2A461, ...call(container), end),
  write(container,
    ...when(isIngredient(noExtra), setWord(extra, 1)),
    ...globalScript(0x3E),
    ...when([0x85, ...little(success)], [
      ...globalScript(0x3F), ...when(isIngredient(), [0x30, 0xFE]),
      // Skip the failure script AND its source-object state update, as at $D2A46B.
      ...skip(7), // #7: do not reactivate a collected sniff target
    ]),
    ...globalScript(0x41),
    0x5C, 0x88, ...offset(0x2395), 0xB0, // update the source object on failure
    0xBD, // restore Boy control on both paths
    ...setWord(extra, 0), end),

  write(0xD2A538, ...call(enemy), end),
  write(enemy,
    ...when(isIngredient(single), setWord(amount, 2)),
    0x18, ...offset(extra), ...readWord(amount), push, 0x31, 0x9B, // extra = amount - 1
    ...globalScript(0x3D), ...setWord(extra, 0), ...setWord(amount, 1), end),

  // Native entry points
  write(0xD2AA3A, ...call(0xF7F300), ...skip(0x0145)),
]
