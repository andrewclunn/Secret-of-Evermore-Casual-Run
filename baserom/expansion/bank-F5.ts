import { write, hex } from "../../src/patch.ts"

export default [
  write(0xF50000, ...hex("A5 F2 89 01")),
  write(0xF50005, ...hex("F0 49 9C F0 32 A9")),
  write(0xF5000C, ...hex("10 1C 04 01 F0 0F 1C F6")),
  write(0xF50015, 0xA9),
  write(0xF50018, ...hex("8F 19 4F 7E 22")),
  write(0xF5001E, ...hex("02 F5 6B A9 40")),
  write(0xF50024, ...hex("1C 04 01 F0 0F 1C F6")),
  write(0xF5002C, ...hex("A9 08")),
  write(0xF5002F, ...hex("8F 19 4F 7E 22")),
  write(0xF50035, ...hex("02 F5 6B A9")),
  write(0xF5003A, ...hex("40 1C 04 01 F0 0F 1C F6")),
  write(0xF50043, ...hex("A9 02")),
  write(0xF50046, ...hex("8F 19 4F 7E 22")),
  write(0xF5004C, ...hex("02 F5 6B 6B A9 40")),
  write(0xF50053, ...hex("1C 04 01 A9")),
  write(0xF50058, ...hex("40 1C 04 01 6B")),
  write(0xF50100, ...hex("A5 F2 89 02")),
  write(0xF50105, ...hex("F0 49 9C F0 32 A9")),
  write(0xF5010C, ...hex("10 1C FE")),
  write(0xF50110, ...hex("F0 0F 1C F6")),
  write(0xF50115, 0xA9),
  write(0xF50118, ...hex("8F 19 4F 7E 22")),
  write(0xF5011E, ...hex("02 F5 6B A9 40")),
  write(0xF50124, ...hex("1C FE")),
  write(0xF50127, ...hex("F0 0F 1C F6")),
  write(0xF5012C, ...hex("A9 08")),
  write(0xF5012F, ...hex("8F 19 4F 7E 22")),
  write(0xF50135, ...hex("02 F5 6B A9")),
  write(0xF5013A, ...hex("40 1C FE")),
  write(0xF5013E, ...hex("F0 0F 1C F6")),
  write(0xF50143, ...hex("A9 02")),
  write(0xF50146, ...hex("8F 19 4F 7E 22")),
  write(0xF5014C, ...hex("02 F5 6B 6B A9 40")),
  write(0xF50153, ...hex("1C FE")),
  write(0xF50156, 0xA9),
  write(0xF50158, ...hex("40 1C FE")),
  write(0xF5015C, 0x6B),
  write(0xF50200, ...hex("08 C2 30 48 DA 5A 8B A9 44 19 8F 15 0B 7E A9 0E")),
  write(0xF50211, ...hex("8F 17 0B 7E 22 16 AC 8C AB C2 30 7A FA 68 28 A9 89 4E 8D A7 05 A9 02")),
  write(0xF50229, ...hex("0C A9 05 A9 01")),
  write(0xF5022F, ...hex("8D F0 32 6B")),
  write(0xF50800, ...hex("AD 18 42 48 29 80 80 EB 48 A3 03 29 7F 7F 03 01 83 03 68 68 6B")),
  write(0xF50820, ...hex("AD 1A 42 48 29 80 80 EB 48 A3 03 29 7F 7F 03 01 83 03 68 68 6B")),
  write(0xF50900, ...hex("C0 89 4E D0 1C AD BA 0A C9 1A")),
  write(0xF5090B, ...hex("D0 14 AD B7 4E 30 0B C9")),
  write(0xF50914, ...hex("04 90 06 A9")),
  write(0xF50919, ...hex("04 8D B7 4E A9")),
  write(0xF50920, ...hex("6B 22 D0 02 F0 6B")),
  write(0xF50940, ...hex("AD BA 0A C9 1A")),
  write(0xF50946, ...hex("D0 4F A9")),
  write(0xF5094A, ...hex("08 1C 9B 4E AD B7 4E 30 3D C9")),
  write(0xF50955, ...hex(`
    04 B0 32 AD C6 0E 2C 23 0B F0 30 2C 25 0B D0 2B AD 54 0A 85 12 0A 18 65
    12 85 14 B9 16
  `)),
  write(0xF50973, ...hex("89 18")),
  write(0xF50976, ...hex("F0 07 A5 14 18 65 12 80 02 A5 14 18 6D B7 4E C9")),
  write(0xF50987, ...hex("04 90 03 A9")),
  write(0xF5098C, ...hex("04 8D B7 4E AD 04 01 89")),
  write(0xF50995, ...hex("0F 6B AD C6 0E 2C 25 0B 5C 06 0B F0")),
  write(0xF50D00, ...hex("08 B9 3C")),
  write(0xF50D04, 0x89),
  write(0xF50D06, ...hex("40 D0 2C 48 AD DB 0A C9 48")),
  write(0xF50D10, ...hex("D0 22 C0 89 4E F0 0A C0 37 4F D0 18 AD FC")),
  write(0xF50D1F, ...hex("80 03 AD C6 0E 2C 23 0B F0 0B 89")),
  write(0xF50D2B, ...hex("0F F0 06 68 09")),
  write(0xF50D31, ...hex("40 80 01 68 28 89")),
  write(0xF50D38, ...hex("40 6B")),
  write(0xF51000, ...hex("BF 29")),
  write(0xF51003, ...hex("8E 29 FF")),
  write(0xF51007, ...hex("C9 08")),
  write(0xF5100A, ...hex("F0 01 6B DA A9 10")),
  write(0xF51011, ...hex("85 12 B9 46")),
  write(0xF51016, ...hex("20 3B 10 B9 4C")),
  write(0xF5101C, ...hex("20 3B 10 B9 52")),
  write(0xF51022, ...hex("20 3B 10 B9 58")),
  write(0xF51028, ...hex("20 3B 10 A5 12 C9 70")),
  write(0xF51030, ...hex("90 05 A9 70")),
  write(0xF51035, ...hex("85 12 A5 12 FA 6B 29 FF 7F C9 98")),
  write(0xF51041, ...hex("B0 12 AA BF 37 AE 91 C9 02")),
  write(0xF5104B, ...hex("D0 08 A5 12 18 69 20")),
  write(0xF51053, ...hex("85 12 60")),
  write(0xF51100, ...hex("DA 5A B9 14")),
  write(0xF51105, ...hex("C9 46 94 F0 05 A2 12")),
  write(0xF5110D, ...hex("80 03 A2 10")),
  write(0xF51112, ...hex("B9 14")),
  write(0xF51115, ...hex("1A 1A 99 14")),
  write(0xF5111A, ...hex("BF 98 2F 7E 29 FF")),
  write(0xF51121, ...hex("AA BF A5 5B C4 29 FF")),
  write(0xF51129, ...hex(`
    0A 0A 0A 0A 85 12 4A 85 02 A5 12 38 E5 02 85 12 DA 5A 22 62 AD 80 7A FA
    18 65 12 48 AF 62 22 7E 89 08
  `)),
  write(0xF5114C, ...hex(`
    F0 0B 68 48 4A 85 0A 68 18 65 0A 80 01 68 C9 E8 03 90 03 A9 E7 03 48 B9
    14
  `)),
  write(0xF51166, ...hex(`
    C9 48 94 F0 0A 68 A0 89 4E 22 9A C0 8F 80 14 68 48 1A 4A A0 89 4E 22 9A
    C0 8F 68 4A A0 37 4F 22 9A C0 8F 7A FA 38 6B
  `)),
  write(0xF51200, ...hex("89 80")),
  write(0xF51203, ...hex("F0 03 49 80 40 09")),
  write(0xF5120B, 0x6B),
  write(0xF51220, ...hex("07 06")),
  write(0xF51224, ...hex(`
    2F 10 10 27 03 41 0B 10 23 03 3F 0B 10 1E 03 39 0B 10 19 03 6C 0B 10 14
    03 39 0B 10 0F 03 44 0B 11
  `)),
  write(0xF51247, ...hex("9B 07")),
  write(0xF51250, ...hex("05 06")),
  write(0xF51254, ...hex("26 10 10 1E 03 41 0B 10 1A 03 43 0B 10 14 03 6F 0B 10 0F 03 39 0B 11")),
  write(0xF5126D, ...hex("9A 07")),
  write(0xF51280, ...hex("07 06")),
  write(0xF51284, ...hex(`
    32 10 10 2A 03 6C 0B 10 25 03 39 0B 10 20 03 3F 0B 10 1B 03 38 0B 10 16
    03 40 0B 10 11 03 3F 0B 11
  `)),
  write(0xF512A7, ...hex("9A 07")),
  write(0xF512B0, ...hex("05 06")),
  write(0xF512B4, ...hex("26 10 10 1E 03 41 0B 10 1A 03 43 0B 10 14 03 6F 0B 10 0F 03 39 0B 11")),
  write(0xF512CD, ...hex("9B 07")),
  write(0xF51300, ...hex("22 40 03 F0 48 F0 0E AD F2 32 F0 09 9C F2 32 A9 89 4E 8D A7 05 68 6B")),
  write(0xF51320, ...hex("A9 01")),
  write(0xF51323, ...hex("8D F2 32 A9 37 4F 8D A7 05 A9 8C 99 85 97 5C 97 92 CE")),
  write(0xF59500, ...hex("6F D0 B1 B0 2E D0 7C B3 50 C3")),
  write(0xF5A000, ...hex("AD DB 0A C9 48")),
  write(0xF5A006, ...hex("D0 54 A4 4C C0 89 4E F0 0A C0 37 4F D0 48 AD FC")),
  write(0xF5A017, ...hex("80 03 AD C6 0E 2C 23 0B F0 3B AD 34 28 89 02")),
  write(0xF5A027, ...hex("D0 32 C0 89 4E F0 05 AD FC")),
  write(0xF5A031, ...hex("80 03 AD C6 0E 89")),
  write(0xF5A038, ...hex("0F F0 21 B9 1A")),
  write(0xF5A03E, ...hex("85 46 B9 1C")),
  write(0xF5A043, ...hex("85 48 AD 69 10 85 26 AD 6A 10 85 27 AD 67 10 85 12 A9 01")),
  write(0xF5A057, ...hex(`
    85 14 80 13 6B AD 29 24 C9 FE FF D0 06 A9 FF FF 8D 29 24 5C B1 AC 8F A5
    46 4A 4A 4A 4A 18 6D 86 0F 85 46 A5 48 4A 4A 4A 4A 18 6D 88 0F 85 48 A0
  `)),
  write(0xF5A089, ...hex(`
    E2 20 C4 12 B0 5F A5 48 D7 26 90 4F C8 A5 46 D7 26 90 49 C8 A5 48 D7 26
    B0 43 C8 A5 46 D7 26 B0 3D C2 20 C8 B7 26 AA A4 4C A5 14 D0 08 EC 29 24
    F0 35 8E 29 24 5C BE A1 F5 EA EA B9 1C
  `)),
  write(0xF5A0C7, ...hex("8D 23 24 B9 18")),
  write(0xF5A0CD, ...hex("29 30")),
  write(0xF5A0D0, ...hex("4A 4A 4A 4A 8D 25 24 B9 18")),
  write(0xF5A0DA, ...hex("29 40")),
  write(0xF5A0DD, ...hex(`
    8D 27 24 5C 5C CE 8C C8 C8 C8 C8 C8 C8 C4 12 90 9D C2 20 5C F4 A0 F5 A4
    4C B9 1A
  `)),
  write(0xF5A0F9, ...hex("85 46 B9 1C")),
  write(0xF5A0FE, ...hex("85 48 B9 22")),
  write(0xF5A103, ...hex("F0 11 C9 08")),
  write(0xF5A108, ...hex("F0 16 90 1E A5 46 38 E9 10")),
  write(0xF5A112, ...hex("85 46 80 1C A5 48 38 E9 10")),
  write(0xF5A11C, ...hex("85 48 80 12 A5 48 18 69 10")),
  write(0xF5A126, ...hex("85 48 80 08 A5 46 18 69 10")),
  write(0xF5A130, ...hex(`
    85 46 A5 46 4A 4A 4A 4A 18 6D 86 0F 85 46 A5 48 4A 4A 4A 4A 18 6D 88 0F
    85 48 A0
  `)),
  write(0xF5A14D, ...hex(`
    E2 20 C4 12 B0 5F A5 48 D7 26 90 4F C8 A5 46 D7 26 90 49 C8 A5 48 D7 26
    B0 43 C8 A5 46 D7 26 B0 3D C2 20 C8 B7 26 AA A4 4C A5 14 D0 08 EC 29 24
    F0 35 8E 29 24 5C BE A1 F5 EA EA B9 1C
  `)),
  write(0xF5A18B, ...hex("8D 23 24 B9 18")),
  write(0xF5A191, ...hex("29 30")),
  write(0xF5A194, ...hex("4A 4A 4A 4A 8D 25 24 B9 18")),
  write(0xF5A19E, ...hex("29 40")),
  write(0xF5A1A1, ...hex(`
    8D 27 24 5C 5C CE 8C C8 C8 C8 C8 C8 C8 C4 12 90 9D C2 20 A9 FF FF 8D 29
    24 5C B1 AC 8F AD 29 24 C9 FE FF F0 30 A9 FE FF 8D 29 24 A5 4C 85 EA B9
    1A
  `)),
  write(0xF5A1D3, ...hex("8D 21 24 B9 1C")),
  write(0xF5A1D9, ...hex("8D 23 24 B9 18")),
  write(0xF5A1DF, ...hex("29 30")),
  write(0xF5A1E2, ...hex("4A 4A 4A 4A 8D 25 24 B9 18")),
  write(0xF5A1EC, ...hex("29 40")),
  write(0xF5A1EF, ...hex("8D 27 24 5C 5C CE 8C 6B")),
  write(0xF5B000, ...hex("75 8D 27")),
  write(0xF5B004, ...hex("3A 55 A3 04 51 80 22 55 77 8D 27")),
  write(0xF5B010, ...hex("3A A3 0C 51 83 22")),
  write(0xF5B040, ...hex("77 8D 27")),
  write(0xF5B044, ...hex(`
    3A 55 A3 04 51 9B 22 55 A3 0C 51 EE 2F 55 A3 04 51 F1 2F 55 A3 0C 51 F4
    2F 55
  `)),
  write(0xF5B080, ...hex("A3 0C 14 C4")),
  write(0xF5B085, ...hex("B6 51 B3 22")),
  write(0xF5B100, ...hex("55 A3 04 51 AD 22 55 A3 0C 51 D4 2F 55")),
  write(0xF5B200, ...hex("55 A3 04 51 BA 21 55")),
  write(0xF5B220, ...hex("55 A3 0C 51 CC 21 74 D0")),
]
