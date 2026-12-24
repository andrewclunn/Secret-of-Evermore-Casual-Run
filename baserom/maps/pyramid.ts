import { write, hex } from "../../src/patch.ts"

export default [
  write(0xF014BA, ...hex("73 44")),
]
