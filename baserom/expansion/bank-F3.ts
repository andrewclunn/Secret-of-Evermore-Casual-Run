import { write, hex } from "../../src/patch.ts"

export default [
  write(0xF30000, ...hex(`
    87 96 4F 68 2C 80 3D 80 20 68 69 2E 20 4D 79 20 6E 61 6D 65 27 73 2D 2D
    86 45 6C 69 7A 61 62 65 74 68 2E 86 2E 2E 2E
  `)),
  write(0xF30180, ...hex("96 2E 2E 2E 4E 6F 74 20 79 6F 75 2E 86")),
  write(0xF30200, 0x96),
  write(0xF30380, ...hex("2E 2E 2E")),
  write(0xF303C0, ...hex("96 87")),
  write(0xF30420, ...hex("96 59 65 73 2E 2E 2E 20 65 78 61 63 74 6C 79 2E 80 F1 80 87")),
  write(0xF30460, ...hex("96 57 68 79 2C 80 1F 80 20 79 65 73 2E 86 2E 2E 2E")),
  write(0xF32000, ...hex("96 2E 2E 2E 4E 6F 74 20 79 6F 75 2E 86")),
  write(0xF3205D, 0x96),
  write(0xF32200, ...hex("96 54 68 65 79 27 72 65 20 6D 61 63 68 69 6E 65 73 2E 86")),
  write(0xF330A1, ...hex("2E 2E 2E")),
  write(0xF34000, ...hex("96 87")),
  write(0xF34042, ...hex("96 59 65 73 2E 2E 2E 20 65 78 61 63 74 6C 79 2E 80 F1 80 87")),
  write(0xF35000, ...hex("96 57 68 79 2C 80 1F 80 20 79 65 73 2E 86 2E 2E 2E")),
  write(0xF37000, 0x96),
  write(0xF370C0, 0x96),
  write(0xF37140, 0x96),
  write(0xF371D0, 0x96),
  write(0xF37220, 0x96),
  write(0xF372A0, 0x96),
  write(0xF372D0, 0x96),
]
