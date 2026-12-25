import { little, write } from "../../src/patch.ts"
import { formulas } from "../progression/alchemy.ts"

// Both $D1AE10 and $D1CD02 combine this word with the level factor
// from $C45BA5 before writing the hardware multiplier at $004202.
export const factors = {
  Crush: 61,
  "Double Drain": 32,
  Drain: 32,
}

export default Object.entries(factors).map(([name, factor]) => {
  const index = formulas.findIndex(([label]) => label === name)
  if (index < 0 || !Number.isInteger(factor) || factor < 0 || factor > 255)
    throw Error("Invalid formula factor for " + name)
  return write(0xC45E6B + index * 2, ...little(factor))
})
