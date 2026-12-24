import { call, nop } from "../../src/event.ts"
import { write } from "../../src/patch.ts"

export default [
  write(0xD7D9FA, ...call(0xF7E100), ...nop(1)),
  write(0xD7E508, ...call(0xF7F440), ...nop(2)),
  write(0xD7E51C, ...call(0xF7F460), ...nop(2)),
]
