import { call, skip, end, nop } from "../../src/event.ts"
import { write, hex, repeat } from "../../src/patch.ts"

function inlineWindow(site: number, opcode: 0x44 | 0x47, x: number, y: number, width: number, height: number) {
  return [write(site, opcode, 0, x, y, width, height, end, ...nop(3))]
}

export default [
  write(0xD28E25, ...hex("00 15 32")),
  // Four inline windows, each followed by a return and three unused bytes.
  ...inlineWindow(0xD29E18, 0x47, 6, 21, 20, 6),
  ...inlineWindow(0xD29E22, 0x44, 10, 10, 20, 8),
  ...inlineWindow(0xD29E2C, 0x47, 4, 10, 24, 6),
  ...inlineWindow(0xD29E36, 0x44, 2, 2, 20, 8),
  ...repeat(0xD29E40, 5, 7, 8), // height
  write(0xD2A461, ...call(0xF98000), end),
  write(0xD2A538, ...call(0xF98053), end),
  write(0xD2A5C6, ...call(0xF19000), end),
  ...repeat(0xD2A5F6, 7, 46, call(0xF79E39)[1]), // only the low byte changes
  write(0xD2AA3A, ...call(0xF7F300), ...skip(0x0145)),
  write(0xD2B154, ...call(0xF19200), end),
  write(0xD2C3C8, ...hex("6C 07")),
  write(0xD2C3CD, ...hex("08 07")),
  write(0xD2C3D2, ...hex("6C 07")),
  write(0xD2C4A6, ...hex("80 70")),
  write(0xD2C4AB, ...hex("20 67")),
  write(0xD2C4B1, ...hex("80 70")),
  write(0xD2C697, ...hex("58 02")),
  write(0xD2C6B7, ...hex("58 02")),
  write(0xD2EF99, ...hex(`
    A7 10 74 D0 1B D3 01 D5 01 04 34 6E D0 14 48 A7 4A 5C B0 B6 A7 1E 5C B1
    B6 A7 1C 5C B2 B6 2E D0 2E B2 A3 18 51 49 05 55 77 D0 A3 18 51 4C 05 55
    6E D0 14 37 1B D3 01 D5 01 04 2A 2E D0 A3 18 51 4F 05 55 1B D3 01 D5 01
    00 2A A3 18 51 52 05 55 1B D3 01 D5 01 00 14 2E B2 A3 18 51 55 05 55 30
    3C A7 0F 30 3E A7 1E 30 3C A3 18 51 58 05
  `)),
  write(0xD2F008, 0x5B),
  write(0xD2F00A, ...hex("55 1B D3 01 D5")),
  write(0xD2F010, ...hex("08 14 2E B2 A3 18")),
  write(0xD2F019, ...hex("55 30 42 A3 18 51 61 05 55")),
]
