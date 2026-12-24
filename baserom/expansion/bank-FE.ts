import { write, hex, repeat } from "../../src/patch.ts"

export default [
  write(0xFE4000, ...hex(`
    3F FB 03 FF 07 FF 0F F7 07 F7 07 FF 0E 7F 1E EF 8C 07 07 07 07 07 07 0F
    07 06 0F 07 0E 0E 8E 9C 9E FB 38 FB 38 FB 38 FB 38 FB 38 FB 38 FB 38 FB
    38 9C 1C 9C 1C 1C 1C 1C 1C 1C 1C 1C 1C 1C 1C 1C 1C FF FC FB F8 FF F0 FF
    70 FF F3 FF 84 FF 87 FF F4 FC FC F8 FC F0 F8 B0 60 F3 F3 84 84 87 87 F4
    F4 DF 1C FD 3C BF 3E DF 1E FF 3D FF A1 FF 9D FF B9 1C 3C 3C 3E 3E 7E 20
  `)),
  write(0xFE4079, ...hex("3D 3D A1 A1 9D 9D B9 B9")),
  write(0xFE4100, ...hex(`
    3F 6F 61 7E 70 76 F8 FF 71 FE 30 FE 38 BB 7D FE 3C 71 F1 F1 71 71 71 79
    71 31 79 79 39 39 39 3D 39 FF C0 FF C0 FF C0 FE C0 FE C0 FF C1 FD C1 FF
    C3 C0 C0 C0 C0 C0 C0 C0 C1 C1 C1 C3 C1 C3 C3 FF C3 DF 1D FF 3F DF 1F ED
    1D FF 26 FF 29 FF 2F FF E9 39 3D 1D 3F 3F 1F 02
  `)),
  write(0xFE4159, ...hex(`
    26 26 29 29 2F 2F E9 E9 FF FF FF FF FF FF FF FF FF 40 FF 40 FF 40 FF 78
    FF FF FF FF FF FF
  `)),
  ...repeat(0xFE4179, 6, 1, 0x40),
  write(0xFE417F, ...hex("78 78")),
  write(0xFE4200, ...hex("3F FF")),
  write(0xFE4203, 0xFF),
  write(0xFE4205, 0xFF),
  write(0xFE4207, ...hex("FF 3E FF 3E FF 2A FF 08 FF 08")),
  write(0xFE4217, ...hex("3E 3E 2A 2A 08 08 08 08 08 08 FF")),
  write(0xFE4223, 0xFF),
  write(0xFE4225, 0xFF),
  write(0xFE4227, ...hex("FF 6C DF 5C FB 78 EB 40 FB 40")),
  write(0xFE4237, ...hex("44 44 6C 6C 54 54 54 54 44 44 F7")),
  write(0xFE4243, 0xF7),
  write(0xFE4245, ...hex("FB 18 FF 1C FF 39 FF 25 FF 39 FF 2D 08 08 08 08 1C 1C")),
  write(0xFE4259, ...hex(`
    39 39 25 25 39 39 2D 2D FB 40 FB 40 FD EC FF EE FF 29 FF 2D FF 2B FF E9
    44 44 44 44 EE EE
  `)),
  write(0xFE4279, ...hex("29 29 2D 2D 2B 2B E9 E9")),
]
