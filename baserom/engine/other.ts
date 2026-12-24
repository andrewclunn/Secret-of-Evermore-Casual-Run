import { write, hex } from "../../src/patch.ts"

export default [
  write(0xDCD56F, 0x17),
  write(0xDFFE0F, ...hex("00 00 FC")),
  write(0xDFFF3B, ...hex("00 10 F0")),
  write(0xDFFFB3, ...hex("00 30 FF")),
  write(0xE05991, ...hex("DD DD 95 95 D5 D5 95 95 DD DD 60")),
  write(0xE0599D, 0xDD),
  write(0xE0599F, 0x95),
  write(0xE059A1, 0xD5),
  write(0xE059A3, 0x95),
  write(0xE059A5, ...hex("DD 00 03 E0 57 57 55 55 57 57 54 54 D4 D4 60")),
  write(0xE059B5, 0x57),
  write(0xE059B7, 0x55),
  write(0xE059B9, 0x57),
  write(0xE059BB, 0x54),
  write(0xE059BD, ...hex("D4 00 C0 FF 80 03 1C 10 2C 00 30 00 3C 0C 3F 02 1D")),
  write(0xE059CF, ...hex("03 FF 80 00 F0 00 3C 00 0C 00 3C 28 F4 C0 30 00 C0")),
  write(0xEE4437, ...hex("00 42 FE")),
  write(0xEE446D, ...hex("00 41 FE")),
  write(0xEE44DC, ...hex("00 40 FE")),
]
