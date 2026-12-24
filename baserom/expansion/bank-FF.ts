import { write, hex } from "../../src/patch.ts"

export default [
  write(0xFF3100, ...hex("87 12 01")),
  write(0xFF3104, ...hex("FF F5 32 0B 01")),
  write(0xFF310A, ...hex("A1 F6 01")),
  write(0xFF310E, ...hex("29 FE 09 0A 01")),
  write(0xFF3114, ...hex("FA F5 39 03 9D FE F4 07 43")),
  write(0xFF311E, 0x01),
  write(0xFF3120, ...hex("47 F9 01")),
  write(0xFF3124, ...hex("EC FF A1 FB 01")),
  write(0xFF312A, ...hex("1E 12 01")),
  write(0xFF312E, ...hex("78 EC 01")),
  write(0xFF3132, ...hex("08 FA C2 0B 9F FB 01")),
  write(0xFF313A, ...hex("5D 04 01")),
  write(0xFF313E, ...hex("0E FA 01")),
  write(0xFF3142, ...hex("B6 0C EC F5 91 F7 C1 0B 01")),
  write(0xFF314C, ...hex("0F FA 01")),
  write(0xFF3150, ...hex("2F FA 1F 0B 06")),
  write(0xFF3156, 0x01),
  write(0xFF3158, ...hex("86 08 CE F4 87 F7 AC 13 CF F4 8A F7 3F 12 01")),
  write(0xFF3168, ...hex("C5 ED 3C 12 01")),
  write(0xFF316E, ...hex("C4 ED 01")),
  write(0xFF3172, 0x01),
  write(0xFF3174, ...hex("02 2D")),
  write(0xFF3178, ...hex("06 09")),
  write(0xFF317C, ...hex("06 1B")),
  write(0xFF317F, ...hex(`
    FF 01 A2 0B 01 2F 0B 01 A1 0B 01 2F 0B 01 B3 19 03 2F 0B 01 A1 0B 01 2F
    0B 01 A2 0B 01 2F 0B 01 A1 0B 03 2F 0B 03
  `)),
  write(0xFF31A7, 0x06),
  write(0xFF31A9, 0x0C),
  write(0xFF31AB, ...hex("03 46")),
  write(0xFFFFFF, 0x00),
]
