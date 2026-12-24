import { nop } from "../../src/event.ts"
import { write } from "../../src/patch.ts"

export default [
  write(0xD3AD75, ...nop(4)),
]
