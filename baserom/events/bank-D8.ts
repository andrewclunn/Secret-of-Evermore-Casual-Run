import { call, end, globalScript, nop } from "../../src/event.ts"
import { write, hex } from "../../src/patch.ts"
import { box } from "../dialogue/windows.ts"

export default [
  write(0xD895D9, ...hex("07 FB")),
  write(0xD8970D, ...call(0xF7FC6A), ...nop(1)),
  write(0xD8971F, ...call(0xF7FC78), ...nop(1)),
  write(0xD8972C, ...call(0xF7FC86), ...nop(1)),
  write(0xD8976A, ...call(0xF7FC94), ...nop(1)),
  write(0xD89772, ...call(0xF7FCA2), ...nop(1)),
  write(0xD89AC9, ...call(0xF7FC5C), ...nop(2)),
  write(0xD89EEA, ...call(0xF7FC24), ...nop(1)),
  write(0xD89F0E, ...call(0xF7FC32), ...nop(1)),
  write(0xD89F23, ...call(0xF7FC40), ...nop(1)),
  write(0xD89F2C, ...call(0xF7FC4E), ...nop(1)),
  write(0xD8B44C, ...call(0xF7E600), end, ...nop(1)),
  write(0xD8C91E, ...call(0xF7FB00), ...nop(1)),
  write(0xD8C92A, ...call(0xF7FB0D), ...nop(1)),
  write(0xD8DA50, ...call(0xF7E500), end),
  write(0xD8EA50, ...globalScript(box.lower)),
]
