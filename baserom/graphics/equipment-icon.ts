import { write } from "../../src/patch.ts"
import { packSprite } from "../../src/tiles.ts"

// US sprite $07DF. The next directory entry points to $E059E0.
export const equipmentIcon = [
  "BB0BBB0B0B0B0BBB",
  "B00B0B0B0B0B0B0B",
  "BB0B0B0B0B0B0BBB",
  "B00B0B0B0B0B0B00",
  "BB0BBB0BBB0B0B00",
  "0000000000000000",
  "0000000000000000",
  "0000008888000000",
  "0008884488880000",
  "0084880000888800",
  "0088000000008800",
  "0088880000888800",
  "0088CC8888C84800",
  "0008884844880000",
  "0000008888000000",
  "0000000000000000",
]

const start = 0xE05990
const next = 0xE059E0
export default [write(start, ...packSprite(equipmentIcon, next - start))]
