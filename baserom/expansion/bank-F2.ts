import { write, hex } from "../../src/patch.ts"

export default [
  write(0xF20000, ...hex(`
    87 96 4F 68 2C 80 3D 80 20 68 69 2E 80 5B 80 20 4D 79 20 6E 61 6D 65 27
    73 20 45 6C 69 7A 61 62 65 74 68 2E 80 79 80 20
  `)),
  write(0xF201C0, 0x96),
  write(0xF201EC, ...hex("69 6E 21 86")),
  write(0xF20236, ...hex("21 86")),
  write(0xF203C0, ...hex("96 87")),
  write(0xF20420, 0x96),
  write(0xF20460, ...hex("96 57 68 79 2C 80 1F 80 20 79 65 73 2E 86")),
  write(0xF204A0, ...hex("96 41 6E 64 20 79 6F 75 27 72 65 20 81 21 20")),
  write(0xF22031, 0x96),
  write(0xF22200, 0x96),
  write(0xF24000, ...hex("96 87")),
  write(0xF24042, 0x96),
  write(0xF25000, ...hex("96 57 68 79 2C 80 1F 80 20 79 65 73 2E 86")),
  write(0xF2502C, ...hex("96 41 6E 64 20 79 6F 75 27 72 65 20 81 21 20")),
  write(0xF27000, 0x96),
  write(0xF27140, 0x96),
  write(0xF271D0, 0x96),
  write(0xF27210, ...hex("96 57 65 69 72 64 21 86")),
  write(0xF27240, 0x96),
  write(0xF272A0, ...hex("96 59 65 61 68 2E 20 53 75 72 65 2E 20 49 20 67 75 65 73 73 2E 86")),
  write(0xF272D0, 0x96),
]
