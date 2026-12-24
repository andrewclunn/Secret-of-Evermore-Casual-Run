import { call, nop } from "../../src/event.ts"
import { write, little } from "../../src/patch.ts"

export default [
  write(0xD98766, 0x0B),
  write(0xD98C1B, 0x14),
  write(0xD98C2C, 0x00),
  write(0xD9B7A1, ...little(0x2FDC)),
  write(0xD9B7B3, ...little(0x2FDF)),
  write(0xD9B7C4, ...little(0x2FE2)),
  write(0xD9B7CF, ...little(0x2FE5)),
  write(0xD9D536, ...call(0xF7FE00), ...nop(1)),
]
