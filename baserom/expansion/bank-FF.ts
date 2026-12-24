import { write, hex, repeat } from "../../src/patch.ts"

export default [
  write(0xFF0000, ...hex("96 93")),
  write(0xFF0096, ...hex("96 87")),
  write(0xFF00F7, ...hex("96 87")),
  write(0xFF0133, ...hex(`
    96 87 45 6E 74 65 72 20 66 69 72 73 74 20 64 69 67 69 74 3A 0A 97 8B 31
    0A 97 8B 32 0A 8B 33 96
  `)),
  write(0xFF0154, ...hex(`
    96 87 45 6E 74 65 72 20 73 65 63 6F 6E 64 20 64 69 67 69 74 3A 0A 97 8B
    31 0A 97 8B 32 0A 8B 33 96
  `)),
  write(0xFF0176, ...hex(`
    96 87 45 6E 74 65 72 20 74 68 69 72 64 20 64 69 67 69 74 3A 0A 97 8B 31
    0A 97 8B 32 0A 8B 33 96
  `)),
  write(0xFF01AF, ...hex("47 72 65 65 6E 68 6F 75 73 65")),
  write(0xFF024B, ...hex("52 65 63 65 69 76 65 64 20 33 30 20 54 68 75 6E 64 65 72 62 61 6C 6C 73")),
  write(0xFF0417, 0x96),
  write(0xFF043E, ...hex("96 87")),
  write(0xFF04AE, ...hex("96 87")),
  write(0xFF04D5, ...hex("96 87")),
  write(0xFF058D, 0x96),
  write(0xFF064A, ...hex(`
    87 8B 31 30 20 54 68 75 6E 64 65 72 62 61 6C 6C 73 2C 20 33 30 30 20 63
    72 65 64 69 74 73 0A 8B 31 30 20
  `)),
  write(0xFF0761, ...hex(`
    59 6F 75 20 64 6F 6E 27 74 20 68 61 76 65 20 31 2C 30 30 30 20 63 72 65
    64 69 74 73 2E 86
  `)),
  write(0xFF0793, ...hex("96 87")),
  write(0xFF084D, ...hex(`
    96 87 4D 61 6B 65 20 61 20 73 65 6C 65 63 74 69 6F 6E 3A 0A 97 8B 42 75
    79 2E 0A 8B 53 65 6C 6C 2E 0A 8B 44 69 73 65 6E 67 61 67 65 2E
  `)),
  write(0xFF087B, ...hex("97 87 52 65 64")),
  write(0xFF0881, ...hex("97 87 42 6C 75 65")),
  write(0xFF0888, ...hex("97 87 47 72 65 65 6E")),
  write(0xFF0890, ...hex("20 20 52 65 64")),
  write(0xFF0896, ...hex("20 20 42 6C 75 65")),
  write(0xFF089D, ...hex("20 20 47 72 65 65 6E")),
  write(0xFF08A5, ...hex("20 20 52 65 64")),
  write(0xFF08AB, ...hex("20 20 42 6C 75 65")),
  write(0xFF08B2, ...hex("20 20 47 72 65 65 6E")),
  write(0xFF08BA, ...hex("97 87 57 61 78 20 6F 6E 2E 80 B5 80 20 57 61 78 20 6F 66 66 2E 86")),
  write(0xFF091E, ...hex("4E 6F 74 68 69 6E 67")),
  write(0xFF0926, 0x96),
  write(0xFF09EE, ...hex(`
    96 93 4E 6F 74 20 73 6F 20 66 61 73 74 2C 20 6D 65 74 61 6C 68 65 61 64
    21 86
  `)),
  write(0xFF0A90, ...hex("96 93")),
  write(0xFF0AB5, ...hex("96 93 53 6F 2E 2E 2E 20 74 68 61 74 27 73 20 69 74 3F 86")),
  write(0xFF0AC9, ...hex("96 93")),
  write(0xFF0AEA, ...hex("96 93")),
  write(0xFF0B0F, ...hex("96 93")),
  write(0xFF0B62, ...hex("96 93")),
  write(0xFF0B9D, 0x96),
  write(0xFF0BCC, ...hex("96 4C 65 74 27 73 20 68 61 76 65 20 61 20 6C 6F 6F 6B 2E 86")),
  write(0xFF0C32, ...hex("96 93")),
  write(0xFF0CAD, ...hex("96 57 65 27 72 65 20 6F 6E 20 69 74 21 86")),
  write(0xFF0CBC, ...hex("96 93")),
  write(0xFF0D04, ...hex("96 93")),
  write(0xFF0D4A, ...hex("96 93")),
  write(0xFF0D97, 0x96),
  write(0xFF0DCD, ...hex(`
    96 93 50 72 65 63 69 73 65 6C 79 2E 20 41 6E 64 20 71 75 69 63 6B 6C 79
    2E 86
  `)),
  write(0xFF0DE8, 0x96),
  write(0xFF0E1E, ...hex("96 93")),
  write(0xFF0E64, ...hex("96 93")),
  write(0xFF0E88, ...hex("96 93")),
  write(0xFF0EC3, ...hex("96 93 81 21 80 B5 80 20")),
  write(0xFF0F65, ...hex("96 93")),
  write(0xFF0F9A, ...hex("96 4C 65 74 27 73 20 73 65 65 2E 2E 2E 80 3D 80 20")),
  write(0xFF0FE8, ...hex("48 6D 6D 6D 2E 2E 2E 80 A5 81 87")),
  write(0xFF1033, ...hex("96 93")),
  write(0xFF105F, ...hex("7A 69 70 21 80 69 81 87")),
  write(0xFF1068, ...hex("96 93 42 75 74 80 3D 80 20")),
  write(0xFF1092, ...hex("96 57 6F 77 21 80 B5 80")),
  write(0xFF109B, 0x96),
  write(0xFF10FE, ...hex("96 57 68 6F 61 21")),
  write(0xFF1145, ...hex("96 48 65 79 21 20")),
  write(0xFF1167, 0x87),
  write(0xFF1169, ...hex("96 55 68 20 6F 68 21")),
  write(0xFF1171, 0x87),
  write(0xFF1188, ...hex(`
    96 41 6E 20 69 6E 74 72 75 64 65 72 2C 80 3D 80 20 49 20 66 65 61 72 21
    86
  `)),
  write(0xFF1212, 0x96),
  write(0xFF125F, 0x96),
  write(0xFF127D, 0x96),
  write(0xFF12B7, ...hex("96 4F 68 2E 20 41 6C 6C 20 72 69 67 68 74 2C 20 74 68 65 6E 2E 86")),
  write(0xFF12CE, ...hex("96 4E 6F 77 20 77 68 61 74 3F 86")),
  write(0xFF1300, ...hex("96 43 6F 6F 6C 21 86")),
  write(0xFF1323, 0x96),
  write(0xFF13C7, ...hex("96 4F 6F 70 73 21 80 3D 80 20")),
  write(0xFF141C, 0x96),
  write(0xFF1458, ...hex("96 43 61 72 6C 74 72 6F 6E 2E 86")),
  write(0xFF1478, ...hex("96 43 61 72 6C 74 72 6F 6E 3F 86")),
  write(0xFF1484, 0x96),
  write(0xFF14BD, 0x96),
  write(0xFF1542, 0x96),
  write(0xFF159B, 0x96),
  write(0xFF15BE, 0x96),
  write(0xFF15E7, 0x96),
  write(0xFF167C, ...hex("69 6E 65 66 66 69 63 69 65 6E 74 2E 86")),
  write(0xFF168A, 0x96),
  write(0xFF16C3, 0x96),
  write(0xFF171F, 0x96),
  write(0xFF177A, 0x96),
  write(0xFF179C, 0x96),
  write(0xFF17C4, 0x96),
  write(0xFF17FF, 0x96),
  write(0xFF1854, ...hex("96 4C 65 74 27 73 20 64 6F 20 69 74 21 86")),
  write(0xFF1863, 0x96),
  write(0xFF18F4, 0x96),
  write(0xFF1950, 0x96),
  write(0xFF197B, 0x96),
  write(0xFF19D7, 0x96),
  write(0xFF1A4A, 0x96),
  write(0xFF1AB1, 0x96),
  write(0xFF1AF9, 0x96),
  write(0xFF1B6B, 0x96),
  write(0xFF1BF7, 0x96),
  write(0xFF1C8B, 0x96),
  write(0xFF1CB0, ...hex("96 93 48 75 72 72 79 2C 20 66 72 69 65 6E 64 73 21 80 B5 80 87")),
  write(0xFF1CC6, ...hex("96 93")),
  write(0xFF1CEC, ...hex("96 93")),
  write(0xFF1D0D, ...hex("96 93 47 6F 6F 64 62 79 65 2C 20 43 61 72 6C 74 72 6F 6E 21 80 3D 80 20")),
  write(0xFF1D48, ...hex("96 93 57 68 65 72 65 20 69 73 20 81 3F 80 B5 80 87")),
  write(0xFF1D96, ...hex("96 93 4C 65 74 27 73 20 67 6F 2C 20 82 21 80 F1 80 87")),
  write(0xFF1DA9, ...hex("96 43 27 6D 6F 6E 21 80 3D 80 20")),
  write(0xFF1DCF, ...hex("96 93")),
  write(0xFF1DF4, ...hex("96 80 F1 80 87")),
  write(0xFF1DFA, ...hex("96 93")),
  write(0xFF1E41, 0x96),
  write(0xFF1E76, ...hex("96 93 2E 2E 2E 47 6F 6F 64 2E 86")),
  write(0xFF1E82, ...hex(`
    96 59 65 73 73 73 21 20 80 3D 80 20 57 68 61 74 20 61 20 72 69 64 65 21
    20 80 51 80
  `)),
  write(0xFF20E1, 0x96),
  write(0xFF2130, ...hex("96 87")),
  write(0xFF2284, 0x96),
  write(0xFF22CF, 0x96),
  write(0xFF233F, 0x96),
  write(0xFF2375, ...hex("96 87")),
  write(0xFF2489, 0x96),
  write(0xFF24BE, 0x96),
  write(0xFF2515, ...hex("96 45 78 61 63 74 6C 79 21 86")),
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
  ...repeat(0xFF31AF, 17, 2, 0x46),
  write(0xFF31D0, ...hex("08 46 10 46 18 46 08 46")),
  ...repeat(0xFF31D9, 83, 2, 0x46),
  write(0xFF327E, ...hex("20 46 28 46")),
  ...repeat(0xFF3283, 39, 2, 0x46),
  write(0xFF32D0, ...hex("30 46 38 46 40 46 48 46")),
  ...repeat(0xFF32D9, 29, 2, 0x46),
  write(0xFF3312, ...hex("50 46 58 46")),
  ...repeat(0xFF3317, 26, 2, 0x46),
  write(0xFF334A, ...hex(`
    08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46
    60 46 68 46
  `)),
  ...repeat(0xFF3367, 12, 2, 0x46),
  write(0xFF337E, ...hex("70 46 78 46")),
  ...repeat(0xFF3383, 39, 2, 0x46),
  write(0xFF33D0, ...hex("80 46 88 46 78 46 90 46")),
  ...repeat(0xFF33D9, 28, 2, 0x46),
  write(0xFF3410, ...hex("08 46 20 46 40 46")),
  ...repeat(0xFF3417, 26, 2, 0x46),
  write(0xFF344A, ...hex(`
    08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 60 46
    98 46 A0 46
  `)),
  ...repeat(0xFF3467, 12, 2, 0x46),
  write(0xFF347E, ...hex("A8 46 B0 46")),
  ...repeat(0xFF3483, 12, 2, 0x46),
  write(0xFF349A, ...hex("B8 46 B8 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46")),
  ...repeat(0xFF34AF, 17, 2, 0x46),
  write(0xFF34D0, ...hex(`
    C8 46 D0 46 B0 46 D8 46 E0 46 48 46 B8 46 B8 46 B8 46 B8 46 B8 46 B8 46
    B8 46 B8 46 B8 46 B8 46 B8 46 B8 46 B8 46
  `)),
  ...repeat(0xFF34F7, 6, 2, 0x46),
  write(0xFF3502, ...hex("B8 46 B8 46 B8 46 B8 46 B8 46 08 46 98 46 A0 46 E8 46 F0 46")),
  ...repeat(0xFF3517, 26, 2, 0x46),
  write(0xFF354A, ...hex("F8 46 F8 46 F8 46 F8 46 F8 46 F8 46 F8 46 F8 46 F8 46 F8 46")),
  write(0xFF355F, ...hex("47 08 47 10 47 18 47")),
  ...repeat(0xFF3567, 12, 2, 0x46),
  write(0xFF357E, ...hex("20 47 28 47 30 47")),
  write(0xFF3585, 0x46),
  write(0xFF3587, 0x46),
  write(0xFF3589, ...hex(`
    46 38 47 38 47 38 47 38 47 38 47 38 47 40 47 48 47 B8 46 B8 46 C0 46 C0
    46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46
  `)),
  ...repeat(0xFF35AF, 17, 2, 0x46),
  write(0xFF35D0, ...hex(`
    50 47 58 47 60 47 68 47 70 47 90 46 B8 46 08 46 68 46 08 46 B8 46 B8 46
    B8 46 B8 46 B8 46 B8 46 B8 46 08 46 68 46
  `)),
  ...repeat(0xFF35F7, 6, 2, 0x46),
  write(0xFF3602, ...hex("60 46 08 46 B8 46 B8 46 B8 46 08 46 60 46 68 46 78 47 80 47")),
  ...repeat(0xFF3617, 26, 2, 0x46),
  write(0xFF364A, ...hex("F8 46 F8 46")),
  ...repeat(0xFF364F, 11, 2, 0x46),
  write(0xFF3664, ...hex("88 47")),
  ...repeat(0xFF3667, 12, 2, 0x46),
  write(0xFF367E, ...hex("90 47 98 47 A0 47")),
  write(0xFF3685, 0x46),
  write(0xFF3687, 0x46),
  write(0xFF3689, ...hex("46 38 47")),
  ...repeat(0xFF368D, 6, 2, 0x46),
  write(0xFF3698, ...hex("A8 47 B8 46 B8 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46")),
  ...repeat(0xFF36AF, 17, 2, 0x46),
  write(0xFF36D0, ...hex(`
    B0 47 B8 47 C0 47 C8 47 D0 47 68 47 B8 46 98 46 A0 46 A0 46 B8 46 B8 46
    B8 46 B8 46 B8 46 B8 46 B8 46 98 46 A0 46
  `)),
  ...repeat(0xFF36F7, 6, 2, 0x46),
  write(0xFF3702, ...hex("98 46 A0 46 B8 46 B8 46 B8 46 98 46 98 46 A0 46 B8 47 C0 47")),
  ...repeat(0xFF3717, 26, 2, 0x46),
  write(0xFF374A, ...hex("D8 47 E0 47")),
  ...repeat(0xFF374F, 7, 2, 0x46),
  write(0xFF375C, ...hex("E8 47 F0 47")),
  write(0xFF3761, 0x46),
  write(0xFF3763, ...hex("46 08 47")),
  ...repeat(0xFF3767, 12, 2, 0x46),
  write(0xFF377E, ...hex("08 47 08 47")),
  write(0xFF3783, 0x46),
  write(0xFF3785, 0x46),
  write(0xFF3787, ...hex("46 38 47 38 47 38 47 38 47")),
  write(0xFF3791, 0x46),
  write(0xFF3793, 0x46),
  write(0xFF3795, 0x46),
  write(0xFF3797, ...hex("46 38 47 B8 46 B8 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46")),
  ...repeat(0xFF37AF, 17, 2, 0x46),
  write(0xFF37D0, ...hex("B0 47 90 47 98 47 08 47 08 47 F8 47")),
  write(0xFF37DD, ...hex("47 08 47")),
  write(0xFF37E1, ...hex("48 08 47 F8 47 F8 46 F8 46 F8 46 F8 46 F8 46")),
  write(0xFF37F1, ...hex("47 08 47 88 47")),
  ...repeat(0xFF37F7, 6, 2, 0x46),
  write(0xFF3802, ...hex("08 47 08 47 F8 47")),
  write(0xFF3809, ...hex("47 08 47 18 47 10 47 18 47 08 48 10 48")),
  ...repeat(0xFF3817, 26, 2, 0x46),
  write(0xFF384A, ...hex("18 48 20 48")),
  ...repeat(0xFF384F, 7, 2, 0x46),
  write(0xFF385C, ...hex("28 48 30 48")),
  write(0xFF3861, 0x46),
  write(0xFF3863, ...hex("46 38 48")),
  ...repeat(0xFF3867, 12, 2, 0x46),
  write(0xFF387E, ...hex("38 48 40 48")),
  write(0xFF3883, 0x46),
  write(0xFF3885, 0x46),
  write(0xFF3887, ...hex("46 38 47")),
  write(0xFF388B, 0x46),
  write(0xFF388D, ...hex("46 38 47")),
  write(0xFF3891, 0x46),
  write(0xFF3893, ...hex(`
    46 38 47 38 47 38 47 38 47 48 48 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0
    46 C0 46
  `)),
  ...repeat(0xFF38AF, 17, 2, 0x46),
  write(0xFF38D0, ...hex("50 48 58 48 58 48 58 48 60 48 68 48")),
  write(0xFF38DD, 0x46),
  write(0xFF38DF, ...hex("46 08 47")),
  ...repeat(0xFF38E3, 9, 2, 0x46),
  write(0xFF38F4, ...hex("08 47")),
  ...repeat(0xFF38F7, 6, 2, 0x46),
  write(0xFF3902, ...hex("38 48")),
  ...repeat(0xFF3905, 35, 2, 0x46),
  write(0xFF394A, ...hex("70 48 78 48")),
  ...repeat(0xFF394F, 7, 2, 0x46),
  write(0xFF395C, ...hex("80 48 88 48")),
  write(0xFF3961, 0x46),
  write(0xFF3963, ...hex("46 F8 46")),
  ...repeat(0xFF3967, 13, 2, 0x46),
  write(0xFF3980, ...hex("F8 46")),
  write(0xFF3983, 0x46),
  write(0xFF3985, ...hex("46 38 47 38 47")),
  write(0xFF398B, 0x46),
  write(0xFF398D, ...hex("46 38 47")),
  write(0xFF3991, 0x46),
  write(0xFF3993, ...hex("46 38 47")),
  write(0xFF3997, 0x46),
  write(0xFF3999, 0x46),
  write(0xFF399B, 0x46),
  write(0xFF399D, ...hex("46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46")),
  ...repeat(0xFF39AF, 25, 2, 0x46),
  write(0xFF39E0, ...hex("40 48")),
  ...repeat(0xFF39E3, 9, 2, 0x46),
  write(0xFF39F4, ...hex("38 48 B8 46 B8 46 B8 46 08 46 30 46 E0 46 90 48")),
  ...repeat(0xFF3A05, 35, 2, 0x46),
  write(0xFF3A4A, ...hex("20 47 28 47 30 47")),
  ...repeat(0xFF3A51, 6, 2, 0x46),
  write(0xFF3A5C, ...hex("20 47 28 47 30 47")),
  write(0xFF3A63, ...hex("46 F8 46")),
  ...repeat(0xFF3A67, 13, 2, 0x46),
  write(0xFF3A80, ...hex("F8 46")),
  write(0xFF3A83, 0x46),
  write(0xFF3A85, ...hex("46 38 47")),
  write(0xFF3A89, 0x46),
  write(0xFF3A8B, 0x46),
  write(0xFF3A8D, ...hex("46 38 47")),
  write(0xFF3A91, 0x46),
  write(0xFF3A93, ...hex("46 38 47")),
  write(0xFF3A97, 0x46),
  write(0xFF3A99, 0x46),
  write(0xFF3A9B, 0x46),
  write(0xFF3A9D, ...hex("46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46")),
  ...repeat(0xFF3AAF, 25, 2, 0x46),
  write(0xFF3AE0, ...hex("F8 46")),
  ...repeat(0xFF3AE3, 9, 2, 0x46),
  write(0xFF3AF4, ...hex("98 48 60 46 08 46 08 46 08 46 80 46 A0 48 A8 48")),
  ...repeat(0xFF3B05, 14, 2, 0x46),
  write(0xFF3B20, ...hex("B0 48")),
  ...repeat(0xFF3B23, 20, 2, 0x46),
  write(0xFF3B4A, ...hex("90 47 98 47 A0 47")),
  ...repeat(0xFF3B51, 6, 2, 0x46),
  write(0xFF3B5C, ...hex("90 47 98 47 A0 47")),
  write(0xFF3B63, ...hex("46 F8 46")),
  ...repeat(0xFF3B67, 13, 2, 0x46),
  write(0xFF3B80, ...hex("B8 48")),
  write(0xFF3B83, 0x46),
  write(0xFF3B85, ...hex("46 38 47")),
  write(0xFF3B89, ...hex("46 48 48 38 47 38 47 38 47 38 47 48 48 38 47")),
  write(0xFF3B99, 0x46),
  write(0xFF3B9B, 0x46),
  write(0xFF3B9D, ...hex("46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46")),
  ...repeat(0xFF3BAF, 25, 2, 0x46),
  write(0xFF3BE0, ...hex("F8 46")),
  ...repeat(0xFF3BE3, 9, 2, 0x46),
  write(0xFF3BF4, ...hex("08 47 98 46 08 46 08 46 08 46 50 47 D0 47 C0 48")),
  ...repeat(0xFF3C05, 14, 2, 0x46),
  write(0xFF3C20, ...hex("C8 48 D0 48 D8 48")),
  ...repeat(0xFF3C27, 27, 2, 0x46),
  write(0xFF3C5C, ...hex("18 47 10 47")),
  write(0xFF3C61, 0x46),
  write(0xFF3C63, ...hex("46 98 48")),
  ...repeat(0xFF3C67, 13, 2, 0x46),
  write(0xFF3C80, ...hex("E0 48")),
  write(0xFF3C83, 0x46),
  write(0xFF3C85, ...hex("46 38 47")),
  write(0xFF3C89, ...hex("46 38 47")),
  write(0xFF3C8D, ...hex("46 38 47")),
  write(0xFF3C91, 0x46),
  write(0xFF3C93, 0x46),
  write(0xFF3C95, ...hex("46 38 47")),
  ...repeat(0xFF3C99, 36, 2, 0x46),
  write(0xFF3CE0, ...hex("F8 46")),
  ...repeat(0xFF3CE3, 9, 2, 0x46),
  write(0xFF3CF4, ...hex("10 47 08 47 F8 47 E8 48 F0 48 F8 48")),
  write(0xFF3D01, ...hex("49 08 49 48 46")),
  ...repeat(0xFF3D07, 9, 2, 0x46),
  write(0xFF3D18, ...hex("10 49")),
  write(0xFF3D1B, ...hex("46 68 46 B0 48 18 49 20 49 28 49")),
  ...repeat(0xFF3D27, 28, 2, 0x46),
  write(0xFF3D5E, ...hex("30 49")),
  write(0xFF3D61, 0x46),
  write(0xFF3D63, ...hex(`
    46 08 47 68 46 08 46 08 46 08 46 08 46 08 46 08 46 68 46 08 46 08 46 08
    46 08 46 68 46 08 47
  `)),
  write(0xFF3D83, 0x46),
  write(0xFF3D85, ...hex("46 38 47")),
  write(0xFF3D89, ...hex("46 38 47")),
  write(0xFF3D8D, ...hex("46 38 47")),
  write(0xFF3D91, ...hex("46 38 47 38 47 38 47 38 47 38 47 38 47 38 47")),
  ...repeat(0xFF3DA1, 32, 2, 0x46),
  write(0xFF3DE0, ...hex("F8 46")),
  ...repeat(0xFF3DE3, 9, 2, 0x46),
  write(0xFF3DF4, ...hex("08 47")),
  ...repeat(0xFF3DF7, 6, 2, 0x46),
  write(0xFF3E02, ...hex(`
    38 49 90 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 40 49
    60 46 48 49 50 49 58 49 60 46 60 49 08 46 08 46 08 46 08 46 08 46 08 46
    08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46
  `)),
  ...repeat(0xFF3E47, 5, 2, 0x46),
  write(0xFF3E50, ...hex("68 49 70 49 78 49 80 49")),
  write(0xFF3E59, 0x46),
  write(0xFF3E5B, 0x46),
  write(0xFF3E5D, ...hex("46 08 47")),
  write(0xFF3E61, 0x46),
  write(0xFF3E63, ...hex(`
    46 18 47 60 46 68 46 08 46 08 46 08 46 08 46 98 46 A0 46 A0 46 08 46 08
    46 98 46 A0 46 38 48
  `)),
  write(0xFF3E83, 0x46),
  write(0xFF3E85, ...hex("46 38 47 38 47 38 47")),
  write(0xFF3E8D, ...hex("46 38 47")),
  write(0xFF3E91, ...hex("46 38 47")),
  ...repeat(0xFF3E95, 5, 2, 0x46),
  write(0xFF3E9E, ...hex("38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47")),
  ...repeat(0xFF3EAF, 23, 2, 0x46),
  write(0xFF3EDC, ...hex("30 46 88 49 90 49 98 49 A0 49")),
  ...repeat(0xFF3EE7, 7, 2, 0x46),
  write(0xFF3EF4, ...hex("40 48")),
  ...repeat(0xFF3EF7, 6, 2, 0x46),
  write(0xFF3F02, ...hex(`
    A8 49 D8 46 08 46 08 46 08 46 08 46 08 46 B0 49 B8 49 C0 49 C8 49 D0 49
    D8 49 E0 49 E8 49 F0 49 A0 46 F8 49 60 46 08 46 08 46 08 46 08 46 08 46
    08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46
  `)),
  ...repeat(0xFF3F47, 5, 2, 0x46),
  write(0xFF3F51, ...hex("4A 08 4A 10 4A 18 4A B8 46")),
  write(0xFF3F5B, 0x46),
  write(0xFF3F5D, ...hex("46 38 48")),
  write(0xFF3F61, 0x46),
  write(0xFF3F63, ...hex("46 88 47")),
  write(0xFF3F67, ...hex("48 08 47 F8 47 F8 46 F8 46 20 4A A8 48 28 4A F0 48 30 4A")),
  write(0xFF3F7B, ...hex("47 08 47 F8 47 F8 46")),
  write(0xFF3F83, 0x46),
  write(0xFF3F85, 0x46),
  write(0xFF3F87, 0x46),
  write(0xFF3F89, ...hex("46 38 47")),
  write(0xFF3F8D, ...hex("46 38 47 38 47 38 47")),
  write(0xFF3F95, ...hex("46 38 47 38 47 38 47")),
  ...repeat(0xFF3F9D, 8, 2, 0x46),
  write(0xFF3FAC, ...hex("38 47")),
  ...repeat(0xFF3FAF, 18, 2, 0x46),
  write(0xFF3FD2, ...hex(`
    60 46 08 46 B8 46 B8 46 B8 46 80 46 38 4A A8 49 40 4A 48 4A B8 46 B8 46
    B8 46 B8 46 B8 46 B8 46 60 46 E0 48
  `)),
  ...repeat(0xFF3FF7, 6, 2, 0x46),
  write(0xFF4002, ...hex(`
    50 4A F8 46 F8 46 F8 46 F8 46 F8 46 F8 46 58 4A 60 4A 68 4A F0 48 A8 48
    C0 48 08 49
  `)),
  write(0xFF401F, ...hex(`
    49 70 4A 78 4A 80 4A A8 48 88 4A 90 4A F8 46 F8 46 F8 46 F8 46 F8 46 F8
    46 F8 46 F8 46 F8 46 F8 46 F8 46 F8 46 F8 46
  `)),
  write(0xFF4047, 0x46),
  write(0xFF4049, 0x46),
  write(0xFF404B, ...hex("46 08 46 08 46 98 4A 98 46 A0 4A A8 4A B0 4A 08 46 08 46 F8 46")),
  ...repeat(0xFF4061, 10, 2, 0x46),
  write(0xFF4074, ...hex("08 49")),
  ...repeat(0xFF4077, 5, 2, 0x46),
  write(0xFF4080, ...hex("F8 46")),
  write(0xFF4083, 0x46),
  write(0xFF4085, 0x46),
  write(0xFF4087, 0x46),
  write(0xFF4089, ...hex("46 38 47")),
  ...repeat(0xFF408D, 5, 2, 0x46),
  write(0xFF4096, ...hex("38 47")),
  write(0xFF4099, ...hex("46 38 47 38 47 38 47 38 47 48 48 38 47 38 47 38 47 38 47 38 47")),
  ...repeat(0xFF40AF, 18, 2, 0x46),
  write(0xFF40D2, ...hex(`
    98 46 A0 46 B8 46 B8 46 B8 46 50 47 D0 47 B8 4A C0 4A C8 4A B8 46 B8 46
    B8 46 B8 46 B8 46 B8 46 98 46 08 47
  `)),
  ...repeat(0xFF40F7, 6, 2, 0x46),
  write(0xFF4102, ...hex("08 46")),
  ...repeat(0xFF4105, 6, 2, 0x46),
  write(0xFF4110, ...hex("D0 4A")),
  ...repeat(0xFF4113, 9, 2, 0x46),
  write(0xFF4124, ...hex("D0 4A")),
  ...repeat(0xFF4127, 14, 2, 0x46),
  write(0xFF4142, ...hex("D8 4A E0 4A")),
  write(0xFF4147, 0x46),
  write(0xFF4149, 0x46),
  write(0xFF414B, ...hex("46 08 46 08 46 E8 4A F0 4A F8 4A")),
  write(0xFF4157, ...hex("4B 08 4B A0 46 08 46 F8 46")),
  ...repeat(0xFF4161, 10, 2, 0x46),
  write(0xFF4174, ...hex("F0 48")),
  ...repeat(0xFF4177, 5, 2, 0x46),
  write(0xFF4180, ...hex("B8 48 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47")),
  write(0xFF4195, ...hex("46 38 47")),
  ...repeat(0xFF4199, 5, 2, 0x46),
  write(0xFF41A2, ...hex("38 47")),
  ...repeat(0xFF41A5, 23, 2, 0x46),
  write(0xFF41D2, ...hex(`
    18 47 08 47 F8 47 F8 46 10 4B A8 48 18 4B 20 4B 28 4B A8 49 30 4B F8 46
    F8 46 F8 46 F8 46
  `)),
  write(0xFF41F1, ...hex("47 08 47 10 47 48 46 B8 46 B8 46 B8 46 B8 46 38 4B 08 46")),
  ...repeat(0xFF4205, 6, 2, 0x46),
  write(0xFF4210, ...hex("40 4B")),
  ...repeat(0xFF4213, 9, 2, 0x46),
  write(0xFF4224, ...hex("40 4B")),
  ...repeat(0xFF4227, 14, 2, 0x46),
  write(0xFF4242, ...hex("A8 49 A8 48")),
  write(0xFF4247, 0x46),
  write(0xFF4249, 0x46),
  write(0xFF424B, ...hex("46 F8 46 10 4B 48 4B 50 4B 58 4B 60 4B 68 4B A8 49 70 4B F8 46")),
  ...repeat(0xFF4261, 10, 2, 0x46),
  write(0xFF4274, ...hex("50 4A")),
  ...repeat(0xFF4277, 5, 2, 0x46),
  write(0xFF4280, ...hex("F8 46")),
  ...repeat(0xFF4283, 8, 2, 0x46),
  write(0xFF4292, ...hex("38 47")),
  write(0xFF4295, ...hex("46 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47")),
  ...repeat(0xFF42AD, 19, 2, 0x46),
  write(0xFF42D2, ...hex("88 47")),
  ...repeat(0xFF42D5, 16, 2, 0x46),
  write(0xFF42F5, ...hex("48 90 46 B8 46 B8 46 B8 46 60 46 98 46 A0 46")),
  ...repeat(0xFF4305, 31, 2, 0x46),
  write(0xFF4342, ...hex("78 4B 80 4B")),
  write(0xFF4347, 0x46),
  write(0xFF4349, 0x46),
  write(0xFF434B, ...hex("46 F8 46")),
  write(0xFF434F, 0x46),
  write(0xFF4351, 0x46),
  write(0xFF4353, ...hex("46 10 4A")),
  ...repeat(0xFF4357, 8, 2, 0x46),
  write(0xFF4366, ...hex("30 46 E0 46 88 4B 90 4B")),
  write(0xFF436F, 0x46),
  write(0xFF4371, 0x46),
  write(0xFF4373, ...hex("46 F8 46")),
  ...repeat(0xFF4377, 5, 2, 0x46),
  write(0xFF4380, ...hex("F8 46")),
  ...repeat(0xFF4383, 8, 2, 0x46),
  write(0xFF4392, ...hex("38 47")),
  ...repeat(0xFF4395, 11, 2, 0x46),
  write(0xFF43AA, ...hex("38 47")),
  ...repeat(0xFF43AD, 19, 2, 0x46),
  write(0xFF43D2, ...hex("08 47")),
  ...repeat(0xFF43D5, 16, 2, 0x46),
  write(0xFF43F5, ...hex("48 08 47 F8 47 F8 46")),
  write(0xFF43FD, ...hex("47 08 47 88 47")),
  write(0xFF4403, 0x48),
  ...repeat(0xFF4405, 7, 2, 0x46),
  write(0xFF4412, ...hex("08 46 08 46")),
  ...repeat(0xFF4417, 22, 2, 0x46),
  write(0xFF4442, ...hex("98 4B A0 4B")),
  write(0xFF4447, 0x46),
  write(0xFF4449, 0x46),
  write(0xFF444B, ...hex("46 F8 46")),
  ...repeat(0xFF444F, 12, 2, 0x46),
  write(0xFF4466, ...hex("80 46 A0 48 E8 46 78 46")),
  write(0xFF446F, 0x46),
  write(0xFF4471, 0x46),
  write(0xFF4473, ...hex("46 F8 46")),
  ...repeat(0xFF4477, 5, 2, 0x46),
  write(0xFF4480, ...hex("E0 48")),
  ...repeat(0xFF4483, 8, 2, 0x46),
  write(0xFF4492, ...hex("A8 4B")),
  write(0xFF4495, ...hex("46 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47")),
  ...repeat(0xFF44AD, 19, 2, 0x46),
  write(0xFF44D2, ...hex("40 48")),
  ...repeat(0xFF44D5, 23, 2, 0x46),
  write(0xFF4502, ...hex("18 47")),
  ...repeat(0xFF4505, 7, 2, 0x46),
  write(0xFF4512, ...hex("10 46 18 46")),
  ...repeat(0xFF4517, 17, 2, 0x46),
  write(0xFF4538, ...hex("40 4B")),
  write(0xFF453B, 0x46),
  write(0xFF453D, 0x46),
  write(0xFF453F, 0x46),
  write(0xFF4541, ...hex("46 20 47 28 47")),
  write(0xFF4547, 0x46),
  write(0xFF4549, 0x46),
  write(0xFF454B, ...hex("46 F8 46")),
  ...repeat(0xFF454F, 12, 2, 0x46),
  write(0xFF4566, ...hex("C8 46 B0 4B A8 46 B0 46")),
  write(0xFF456F, 0x46),
  write(0xFF4571, 0x46),
  write(0xFF4573, ...hex("46 E0 48 68 46 08 46 08 46 08 46 68 46 08 47")),
  ...repeat(0xFF4583, 8, 2, 0x46),
  write(0xFF4592, ...hex("48 47")),
  write(0xFF4595, ...hex("46 38 47")),
  ...repeat(0xFF4599, 8, 2, 0x46),
  write(0xFF45A8, ...hex("38 47")),
  ...repeat(0xFF45AB, 20, 2, 0x46),
  write(0xFF45D2, ...hex("F8 46")),
  ...repeat(0xFF45D5, 23, 2, 0x46),
  write(0xFF4602, ...hex("08 47")),
  ...repeat(0xFF4605, 7, 2, 0x46),
  write(0xFF4612, ...hex("88 4B 90 4B")),
  ...repeat(0xFF4617, 8, 2, 0x46),
  write(0xFF4626, ...hex("88 4B 90 4B")),
  ...repeat(0xFF462B, 5, 2, 0x46),
  write(0xFF4634, ...hex("40 4B")),
  ...repeat(0xFF4637, 6, 2, 0x46),
  write(0xFF4642, ...hex("90 47 98 47")),
  write(0xFF4647, 0x46),
  write(0xFF4649, 0x46),
  write(0xFF464B, ...hex("46 F8 46")),
  ...repeat(0xFF464F, 12, 2, 0x46),
  write(0xFF4666, ...hex("18 47 10 47 20 47 28 47 30 47")),
  write(0xFF4671, 0x46),
  write(0xFF4673, ...hex("46 08 47 68 46 98 46 08 46 98 46 A0 46 10 47")),
  write(0xFF4683, 0x46),
  write(0xFF4685, 0x46),
  write(0xFF4687, 0x46),
  write(0xFF4689, ...hex("46 B8 4B C0 4B")),
  write(0xFF468F, 0x46),
  write(0xFF4691, ...hex("46 A8 47")),
  write(0xFF4695, ...hex("46 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47")),
  ...repeat(0xFF46A7, 22, 2, 0x46),
  write(0xFF46D2, ...hex("C8 4B")),
  ...repeat(0xFF46D5, 23, 2, 0x46),
  write(0xFF4702, ...hex("40 48")),
  ...repeat(0xFF4705, 7, 2, 0x46),
  write(0xFF4712, ...hex("88 46 78 46")),
  ...repeat(0xFF4717, 8, 2, 0x46),
  write(0xFF4726, ...hex("70 46 78 46")),
  ...repeat(0xFF472B, 5, 2, 0x46),
  write(0xFF4734, ...hex("10 49")),
  write(0xFF4737, ...hex("46 10 49")),
  ...repeat(0xFF473B, 9, 2, 0x46),
  write(0xFF474C, ...hex("90 48")),
  ...repeat(0xFF474F, 12, 2, 0x46),
  write(0xFF4766, ...hex("88 47")),
  write(0xFF4769, ...hex("48 90 47 98 47 A0 47")),
  write(0xFF4771, 0x46),
  write(0xFF4773, 0x46),
  write(0xFF4775, ...hex("48 08 47 F8 47")),
  write(0xFF477B, ...hex("47 08 47 18 47")),
  write(0xFF4781, 0x48),
  write(0xFF4783, 0x46),
  write(0xFF4785, 0x46),
  write(0xFF4787, 0x46),
  write(0xFF4789, ...hex("46 D0 4B F0 46")),
  write(0xFF478F, 0x46),
  write(0xFF4791, ...hex("46 38 47")),
  ...repeat(0xFF4795, 8, 2, 0x46),
  write(0xFF47A4, ...hex("38 47")),
  ...repeat(0xFF47A7, 8, 2, 0x46),
  write(0xFF47B6, ...hex("38 46 D8 4B")),
  ...repeat(0xFF47BB, 12, 2, 0x46),
  write(0xFF47D2, ...hex("98 48")),
  ...repeat(0xFF47D5, 23, 2, 0x46),
  write(0xFF4802, ...hex("F8 46")),
  ...repeat(0xFF4805, 7, 2, 0x46),
  write(0xFF4812, ...hex("D0 46 B0 46")),
  ...repeat(0xFF4817, 8, 2, 0x46),
  write(0xFF4826, ...hex("A8 46 B0 46")),
  ...repeat(0xFF482B, 5, 2, 0x46),
  write(0xFF4834, ...hex("E0 4B E8 4B F0 4B")),
  ...repeat(0xFF483B, 9, 2, 0x46),
  write(0xFF484C, ...hex(`
    F0 48 60 46 68 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 60 46
    68 46 F8 4B
  `)),
  ...repeat(0xFF4869, 12, 2, 0x46),
  write(0xFF4880, ...hex("10 47 60 46 08 46 08 46 68 46 A8 46 B0 46")),
  write(0xFF488F, 0x46),
  write(0xFF4891, ...hex("46 48 48 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47")),
  write(0xFF48A7, ...hex("46 38 46 D8 4B")),
  ...repeat(0xFF48AD, 5, 2, 0x46),
  write(0xFF48B6, ...hex("E8 46")),
  write(0xFF48B9, 0x4C),
  ...repeat(0xFF48BB, 12, 2, 0x46),
  write(0xFF48D2, ...hex("08 4C 10 4C")),
  ...repeat(0xFF48D7, 22, 2, 0x46),
  write(0xFF4902, ...hex("F8 46")),
  ...repeat(0xFF4905, 7, 2, 0x46),
  write(0xFF4912, ...hex("18 4C 20 4C 30 47")),
  ...repeat(0xFF4919, 6, 2, 0x46),
  write(0xFF4924, ...hex("28 4C 20 47 28 47")),
  ...repeat(0xFF492B, 5, 2, 0x46),
  write(0xFF4934, ...hex("30 4C 38 4C 40 4C 08 46 08 46")),
  ...repeat(0xFF493F, 7, 2, 0x46),
  write(0xFF494C, ...hex(`
    80 4B 98 46 A0 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 68 46 98 46
    A0 46 08 47
  `)),
  write(0xFF4969, 0x46),
  write(0xFF496B, 0x46),
  write(0xFF496D, ...hex("46 10 4A")),
  ...repeat(0xFF4971, 8, 2, 0x46),
  write(0xFF4980, ...hex("08 47 98 46 A0 46 98 46 A0 46 20 47 28 47 30 47")),
  ...repeat(0xFF4991, 12, 2, 0x46),
  write(0xFF49A8, ...hex("E8 46 48 4C")),
  write(0xFF49AD, 0x46),
  write(0xFF49AF, 0x46),
  write(0xFF49B1, 0x46),
  write(0xFF49B3, ...hex(`
    46 30 46 A8 46 50 4C E0 46 48 46 B8 46 B8 46 B8 46 B8 46 B8 46 B8 46 B8
    46 B8 46 B8 46 B8 46 78 4A 10 4C
  `)),
  ...repeat(0xFF49D7, 22, 2, 0x46),
  write(0xFF4A02, ...hex("E0 48")),
  write(0xFF4A05, 0x46),
  write(0xFF4A07, 0x46),
  write(0xFF4A09, 0x46),
  write(0xFF4A0B, ...hex("46 10 4C 10 4C 30 46 90 47 98 47 A0 47")),
  ...repeat(0xFF4A19, 6, 2, 0x46),
  write(0xFF4A24, ...hex("58 4C 90 47 98 47")),
  ...repeat(0xFF4A2B, 5, 2, 0x46),
  write(0xFF4A34, ...hex("60 4C 68 4C 70 4C 08 46 08 46")),
  ...repeat(0xFF4A3F, 7, 2, 0x46),
  write(0xFF4A4C, ...hex("78 4C 80 4C A8 49 70 4B F8 46 F8 46 F8 46 F8 46 F8 46 F8 46 F8 46")),
  write(0xFF4A63, ...hex("47 08 47 08 47")),
  ...repeat(0xFF4A69, 12, 2, 0x46),
  write(0xFF4A80, ...hex("08 47 08 47 08 47 88 4C")),
  write(0xFF4A89, ...hex("48 90 47 98 47 A0 47")),
  ...repeat(0xFF4A91, 12, 2, 0x46),
  write(0xFF4AA8, ...hex("A8 46 B0 46")),
  write(0xFF4AAD, 0x46),
  write(0xFF4AAF, 0x46),
  write(0xFF4AB1, 0x46),
  write(0xFF4AB3, ...hex(`
    46 80 46 90 4C 98 4C A0 48 90 46 B8 46 B8 46 B8 46 B8 46 B8 46 B8 46 B8
    46 B8 46 A0 4C A8 4C F0 48 10 4C
  `)),
  ...repeat(0xFF4AD7, 22, 2, 0x46),
  write(0xFF4B02, ...hex("08 47 08 46 08 46 08 46 08 46 B0 4C B0 4C 80 46 18 47 10 47")),
  ...repeat(0xFF4B17, 8, 2, 0x46),
  write(0xFF4B26, ...hex("18 47 10 47")),
  ...repeat(0xFF4B2B, 5, 2, 0x46),
  write(0xFF4B34, ...hex("B8 4C C0 4C B8 4C 70 4B F8 46")),
  ...repeat(0xFF4B3F, 23, 2, 0x46),
  write(0xFF4B6C, ...hex("C8 4C D0 4C D8 4C")),
  ...repeat(0xFF4B73, 7, 2, 0x46),
  write(0xFF4B80, ...hex("10 47")),
  ...repeat(0xFF4B83, 19, 2, 0x46),
  write(0xFF4BA8, ...hex("20 47 28 47 30 47")),
  write(0xFF4BAF, 0x46),
  write(0xFF4BB1, 0x46),
  write(0xFF4BB3, ...hex(`
    46 C8 46 B8 47 C0 47 D0 47 68 47 B8 46 B8 46 B8 46 B8 46 B8 46 B8 46 B8
    46 B8 46 E0 4C E8 4C 88 4A 10 4C
  `)),
  ...repeat(0xFF4BD7, 22, 2, 0x46),
  write(0xFF4C02, ...hex("18 47 08 46 08 46 08 46 08 46 B0 4C B0 4C C8 46 08 47 08 47")),
  write(0xFF4C17, 0x46),
  write(0xFF4C19, 0x46),
  write(0xFF4C1B, 0x46),
  write(0xFF4C1D, ...hex("46 08 46 08 46 60 46 68 46 88 47")),
  write(0xFF4C29, 0x48),
  ...repeat(0xFF4C2B, 5, 2, 0x46),
  write(0xFF4C34, ...hex("78 4A 78 4C A8 48 70 4B F8 46 08 46 08 46 60 46 68 46")),
  ...repeat(0xFF4C47, 19, 2, 0x46),
  write(0xFF4C6C, ...hex("F0 4C F8 4C")),
  write(0xFF4C71, ...hex(`
    4D 08 46 08 46 08 46 60 46 68 46 08 46 08 46 08 47 08 46 08 4D 08 46 08
    46 08 4D 08 46 08 46 08 4D 08 46 08 46 08 4D 08 46 08 46 60 46 68 46 08
    46 08 46 60 46 68 46 90 47 98 47 A0 47
  `)),
  write(0xFF4CAF, 0x46),
  write(0xFF4CB1, 0x46),
  write(0xFF4CB3, ...hex(`
    46 B0 47 90 47 98 47 18 47 08 47 F8 47 F8 46 F8 46 F8 46 F8 46 F8 46 F8
    46 F8 46 10 4B
  `)),
  write(0xFF4CD1, ...hex("49 80 4B 10 4C")),
  ...repeat(0xFF4CD7, 22, 2, 0x46),
  write(0xFF4D02, ...hex("88 47")),
  write(0xFF4D05, ...hex("48 08 47 F8 47 F8 46")),
  write(0xFF4D0D, ...hex("47 08 47 08 47 08 47 08 47")),
  write(0xFF4D17, 0x46),
  write(0xFF4D19, 0x46),
  write(0xFF4D1B, 0x46),
  write(0xFF4D1D, ...hex("46 08 46 98 46 98 46 A0 46 18 47 10 47")),
  ...repeat(0xFF4D2B, 5, 2, 0x46),
  write(0xFF4D34, ...hex("A8 49 A8 48 A8 48 70 4B F8 46 08 46 68 46 98 46 A0 46")),
  ...repeat(0xFF4D47, 19, 2, 0x46),
  write(0xFF4D6C, ...hex(`
    10 4D 18 4D 68 47 08 46 08 46 08 46 98 46 60 46 68 46 08 46 10 47 60 46
    20 4D 60 46 60 46 20 4D 08 46 08 46 28 4D 08 46 08 46 28 4D 08 46 68 46
    98 46 A0 46 08 46 08 46 98 46 A0 46 18 47 10 47
  `)),
  write(0xFF4DAD, 0x46),
  write(0xFF4DAF, 0x46),
  write(0xFF4DB1, 0x46),
  write(0xFF4DB3, ...hex("46 10 4C 10 4C 10 4C 10 4C 10 4C")),
  ...repeat(0xFF4DBF, 8, 2, 0x46),
  write(0xFF4DCE, ...hex("10 4C 10 4C 10 4C 10 4C")),
  ...repeat(0xFF4DD7, 36, 2, 0x46),
  write(0xFF4E1E, ...hex("08 47 30 4D 18 47 10 47 88 47")),
  write(0xFF4E29, 0x48),
  ...repeat(0xFF4E2B, 5, 2, 0x46),
  write(0xFF4E34, ...hex("38 4D 38 4D 40 4D 48 4D F8 46")),
  write(0xFF4E3F, ...hex("47 08 47 88 47")),
  write(0xFF4E45, 0x48),
  ...repeat(0xFF4E47, 19, 2, 0x46),
  write(0xFF4E6C, ...hex(`
    38 49 C0 4C 08 49 88 4A 90 4A 20 4A A8 48 28 4A F0 48 50 4D 10 4B 88 4A
    58 4D
  `)),
  write(0xFF4E87, ...hex(`
    49 20 4B 60 4D 70 4B F8 46 68 4D F8 46 F8 46 68 4D 20 4A A8 48 78 4C A8
    48 70 4B
  `)),
  write(0xFF4EA3, ...hex("47 08 47 70 4D 88 47")),
  write(0xFF4EAB, 0x48),
  ...repeat(0xFF4EAD, 57, 2, 0x46),
  write(0xFF4F1E, ...hex("40 48")),
  ...repeat(0xFF4F21, 10, 2, 0x46),
  write(0xFF4F34, ...hex("F8 46")),
  ...repeat(0xFF4F37, 7, 2, 0x46),
  write(0xFF4F44, ...hex("10 47")),
  ...repeat(0xFF4F47, 19, 2, 0x46),
  write(0xFF4F6C, ...hex("A0 4B")),
  ...repeat(0xFF4F6F, 88, 2, 0x46),
  write(0xFF501E, ...hex("78 4D")),
  ...repeat(0xFF5021, 10, 2, 0x46),
  write(0xFF5034, ...hex("F8 46")),
  ...repeat(0xFF5037, 7, 2, 0x46),
  write(0xFF5044, ...hex("08 47")),
  ...repeat(0xFF5047, 5, 2, 0x46),
  write(0xFF5050, ...hex("10 4A")),
  write(0xFF5053, 0x46),
  write(0xFF5055, ...hex("46 80 4D")),
  ...repeat(0xFF5059, 10, 2, 0x46),
  write(0xFF506C, ...hex("A8 49")),
  ...repeat(0xFF506F, 6, 2, 0x46),
  write(0xFF507A, ...hex("08 46 08 46")),
  ...repeat(0xFF507F, 80, 2, 0x46),
  write(0xFF511E, ...hex(`
    A8 48 88 4D 90 4D 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 E0 48
    08 46 08 46 08 46 08 46
  `)),
  write(0xFF513F, 0x46),
  write(0xFF5141, 0x46),
  write(0xFF5143, ...hex("46 08 47")),
  write(0xFF5147, 0x46),
  write(0xFF5149, 0x46),
  write(0xFF514B, 0x46),
  write(0xFF514D, ...hex(`
    46 68 46 A0 4A 60 46 98 4D A0 4D 68 46 08 46 08 46 60 46 08 46 08 46 08
    46 08 46 08 46 08 46 A8 4D
  `)),
  ...repeat(0xFF516F, 6, 2, 0x46),
  write(0xFF517A, ...hex(`
    68 46 08 46 08 46 68 46 08 46 10 49 60 46 08 46 10 49 68 46 08 46 10 49
    60 46 08 46 10 49 68 46 08 46 08 46 10 4C 08 46 08 46 08 46 10 49 60 46
    68 46
  `)),
  ...repeat(0xFF51AD, 57, 2, 0x46),
  write(0xFF521E, ...hex(`
    78 4B B0 4D B8 4D 68 46 08 46 08 46 08 46 08 46 08 46 68 46 98 46 08 47
    68 46 08 46 08 46 08 46
  `)),
  write(0xFF523F, 0x46),
  write(0xFF5241, 0x46),
  write(0xFF5243, ...hex("46 08 47 48 46")),
  write(0xFF5249, 0x46),
  write(0xFF524B, 0x46),
  write(0xFF524D, ...hex(`
    46 C0 4D C8 4D D0 4D D8 4D E0 4D A0 46 08 46 08 46 A0 46 08 46 08 46 08
    46 08 46 08 46 98 46 E0 48
  `)),
  ...repeat(0xFF526F, 6, 2, 0x46),
  write(0xFF527A, ...hex(`
    A0 46 60 46 08 46 A0 46 08 46 60 49 98 46 08 46 60 49 A0 46 08 46 60 49
    98 46 08 46 60 49 A0 46 08 46 08 46 E8 4D 08 46 08 46 08 46 F0 4D 98 46
    A0 46
  `)),
  ...repeat(0xFF52AD, 57, 2, 0x46),
  write(0xFF531E, ...hex("F8 4D F8 48 C0 48 F8 48 A8 48 70 4B F8 46")),
  write(0xFF532D, ...hex("47 08 47 18 47")),
  write(0xFF5333, ...hex("48 10 47 08 47 F8 47 F8 46 F8 46")),
  write(0xFF533F, 0x46),
  write(0xFF5341, 0x46),
  write(0xFF5343, ...hex("46 10 47 90 46")),
  write(0xFF5349, 0x46),
  write(0xFF534B, 0x46),
  write(0xFF534D, 0x46),
  write(0xFF534F, ...hex(`
    4E 08 4E 48 4B 10 4E 18 4E A8 49 70 4B 68 4A F0 48 70 4B F8 46 F8 46 F8
    46
  `)),
  write(0xFF5369, ...hex("47 08 47 08 47")),
  ...repeat(0xFF536F, 6, 2, 0x46),
  write(0xFF537A, ...hex(`
    08 47 F8 47 20 4A A8 48 50 4D 20 4E A8 49 70 4B 20 4E A8 48 50 4D 20 4E
    A8 49 70 4B 20 4E A8 48 70 4B F8 46 28 4E F8 46 F8 46
  `)),
  write(0xFF53A5, ...hex("47 30 4E 18 47 10 47")),
  ...repeat(0xFF53AD, 66, 2, 0x46),
  write(0xFF5430, ...hex("08 47")),
  ...repeat(0xFF5433, 5, 2, 0x46),
  write(0xFF543C, ...hex("F8 46")),
  write(0xFF543F, 0x46),
  write(0xFF5441, 0x46),
  write(0xFF5443, 0x46),
  write(0xFF5445, ...hex("48 D8 46")),
  write(0xFF5449, 0x46),
  write(0xFF544B, 0x46),
  write(0xFF544D, ...hex("46 88 47")),
  ...repeat(0xFF5451, 21, 2, 0x46),
  write(0xFF547A, ...hex("08 47")),
  ...repeat(0xFF547D, 23, 2, 0x46),
  write(0xFF54AB, 0x48),
  ...repeat(0xFF54AD, 66, 2, 0x46),
  write(0xFF5530, ...hex("38 48")),
  ...repeat(0xFF5533, 5, 2, 0x46),
  write(0xFF553C, ...hex("F8 46")),
  write(0xFF553F, 0x46),
  write(0xFF5541, 0x46),
  write(0xFF5543, ...hex("46 88 47")),
  write(0xFF5547, 0x48),
  write(0xFF5549, 0x46),
  write(0xFF554B, 0x46),
  write(0xFF554D, ...hex("46 08 47")),
  ...repeat(0xFF5551, 10, 2, 0x46),
  write(0xFF5564, ...hex("08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 38 48")),
  ...repeat(0xFF557D, 23, 2, 0x46),
  write(0xFF55AA, ...hex("08 47")),
  write(0xFF55AD, 0x46),
  write(0xFF55AF, 0x46),
  write(0xFF55B1, 0x46),
  write(0xFF55B3, ...hex("46 10 46 18 46")),
  ...repeat(0xFF55B9, 39, 2, 0x46),
  write(0xFF5606, ...hex("10 46 18 46")),
  ...repeat(0xFF560B, 19, 2, 0x46),
  write(0xFF5630, ...hex("F8 46")),
  ...repeat(0xFF5633, 5, 2, 0x46),
  write(0xFF563C, ...hex("F8 46")),
  write(0xFF563F, 0x46),
  write(0xFF5641, 0x46),
  write(0xFF5643, ...hex("46 18 47 10 47")),
  write(0xFF5649, 0x46),
  write(0xFF564B, 0x46),
  write(0xFF564D, ...hex("46 40 48")),
  ...repeat(0xFF5651, 10, 2, 0x46),
  write(0xFF5664, ...hex("08 46 98 46 A0 46 98 46 08 46 08 46 08 46 08 46 08 46 08 46 98 46 98 48")),
  ...repeat(0xFF567D, 23, 2, 0x46),
  write(0xFF56AA, ...hex("40 48")),
  write(0xFF56AD, 0x46),
  write(0xFF56AF, 0x46),
  write(0xFF56B1, 0x46),
  write(0xFF56B3, ...hex("46 38 46 D8 4B")),
  ...repeat(0xFF56B9, 39, 2, 0x46),
  write(0xFF5706, ...hex("38 46 D8 4B")),
  ...repeat(0xFF570B, 14, 2, 0x46),
  write(0xFF5726, ...hex("88 4B 90 4B")),
  write(0xFF572B, 0x46),
  write(0xFF572D, 0x46),
  write(0xFF572F, ...hex("46 F8 46")),
  ...repeat(0xFF5733, 5, 2, 0x46),
  write(0xFF573C, ...hex("F8 46")),
  write(0xFF573F, 0x46),
  write(0xFF5741, 0x46),
  write(0xFF5743, ...hex("46 88 47")),
  write(0xFF5747, 0x48),
  write(0xFF5749, 0x46),
  write(0xFF574B, 0x46),
  write(0xFF574D, ...hex("46 F8 46")),
  ...repeat(0xFF5751, 10, 2, 0x46),
  write(0xFF5764, ...hex("30 46 18 47 18 47 08 47 F8 47 F8 46 F8 46 F8 46 F8 46")),
  write(0xFF5777, ...hex("47 08 47 08 47")),
  ...repeat(0xFF577D, 23, 2, 0x46),
  write(0xFF57AA, ...hex("F8 46")),
  write(0xFF57AD, 0x46),
  write(0xFF57AF, 0x46),
  write(0xFF57B1, 0x46),
  write(0xFF57B3, ...hex("46 70 46 78 46")),
  ...repeat(0xFF57B9, 36, 2, 0x46),
  write(0xFF5800, ...hex("C8 48")),
  write(0xFF5803, 0x46),
  write(0xFF5805, ...hex("46 E8 46 48 4C")),
  ...repeat(0xFF580B, 14, 2, 0x46),
  write(0xFF5826, ...hex("38 4E 40 4E")),
  write(0xFF582B, 0x46),
  write(0xFF582D, 0x46),
  write(0xFF582F, ...hex("46 98 48")),
  ...repeat(0xFF5833, 5, 2, 0x46),
  write(0xFF583C, ...hex("F8 46")),
  write(0xFF583F, 0x46),
  write(0xFF5841, 0x46),
  write(0xFF5843, ...hex("46 20 47 28 47")),
  write(0xFF5849, 0x46),
  write(0xFF584B, 0x46),
  write(0xFF584D, ...hex("46 F8 46")),
  ...repeat(0xFF5851, 10, 2, 0x46),
  write(0xFF5864, ...hex("80 46 10 47")),
  ...repeat(0xFF5869, 33, 2, 0x46),
  write(0xFF58AA, ...hex("90 48")),
  write(0xFF58AD, 0x46),
  write(0xFF58AF, 0x46),
  write(0xFF58B1, 0x46),
  write(0xFF58B3, ...hex("46 A8 46 B0 46")),
  ...repeat(0xFF58B9, 36, 2, 0x46),
  write(0xFF5900, ...hex("48 4E")),
  write(0xFF5903, 0x46),
  write(0xFF5905, ...hex("46 A8 46 B0 46")),
  ...repeat(0xFF590B, 14, 2, 0x46),
  write(0xFF5926, ...hex("50 4E 58 4E 60 46 60 46 68 46 08 47")),
  ...repeat(0xFF5933, 5, 2, 0x46),
  write(0xFF593C, ...hex("F8 46")),
  write(0xFF593F, 0x46),
  write(0xFF5941, 0x46),
  write(0xFF5943, ...hex("46 90 47 98 47")),
  write(0xFF5949, 0x46),
  write(0xFF594B, 0x46),
  write(0xFF594D, ...hex("46 F8 46")),
  ...repeat(0xFF5951, 10, 2, 0x46),
  write(0xFF5964, ...hex("C8 46")),
  write(0xFF5967, 0x48),
  ...repeat(0xFF5969, 27, 2, 0x46),
  write(0xFF599E, ...hex("68 46 08 46 08 46 08 46 60 46 68 46 F0 48")),
  write(0xFF59AD, 0x46),
  write(0xFF59AF, 0x46),
  write(0xFF59B1, 0x46),
  write(0xFF59B3, ...hex("46 60 4E 68 4E 30 47")),
  ...repeat(0xFF59BB, 35, 2, 0x46),
  write(0xFF5A00, ...hex("70 4E")),
  write(0xFF5A03, ...hex("46 28 4C 18 4C 20 4C")),
  ...repeat(0xFF5A0B, 13, 2, 0x46),
  write(0xFF5A24, ...hex("28 4C 20 47 28 47 98 46 98 46 A0 46 10 47")),
  ...repeat(0xFF5A33, 5, 2, 0x46),
  write(0xFF5A3C, ...hex("F8 46")),
  ...repeat(0xFF5A3F, 8, 2, 0x46),
  write(0xFF5A4E, ...hex("90 48")),
  ...repeat(0xFF5A51, 10, 2, 0x46),
  write(0xFF5A64, ...hex("88 47")),
  write(0xFF5A67, 0x48),
  ...repeat(0xFF5A69, 27, 2, 0x46),
  write(0xFF5A9E, ...hex("A0 46 08 46 08 46 08 46 98 46 A0 46 18 4B")),
  write(0xFF5AAD, 0x46),
  write(0xFF5AAF, 0x46),
  write(0xFF5AB1, 0x46),
  write(0xFF5AB3, ...hex(`
    46 90 47 98 47 78 4E 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08
    46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08
    46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08
    46 08 46 08 46 80 4E 30 46 E0 46 90 47 98 47
  `)),
  ...repeat(0xFF5B0B, 13, 2, 0x46),
  write(0xFF5B24, ...hex("58 4C 90 47 98 47 88 47 88 47")),
  write(0xFF5B2F, 0x48),
  write(0xFF5B31, 0x48),
  ...repeat(0xFF5B33, 5, 2, 0x46),
  write(0xFF5B3C, ...hex("98 48")),
  ...repeat(0xFF5B3F, 8, 2, 0x46),
  write(0xFF5B4E, ...hex("A8 48")),
  ...repeat(0xFF5B51, 10, 2, 0x46),
  write(0xFF5B64, ...hex("88 47")),
  write(0xFF5B67, 0x48),
  ...repeat(0xFF5B69, 27, 2, 0x46),
  write(0xFF5B9E, ...hex("A8 48 70 4B 88 4E 20 4A A8 48 98 4B A0 4B")),
  write(0xFF5BAD, 0x46),
  write(0xFF5BAF, 0x46),
  write(0xFF5BB1, 0x46),
  write(0xFF5BB3, ...hex(`
    46 18 47 10 47 60 46 68 46 08 46 08 46 08 46 08 46 08 46 08 46 60 46 68
    46 68 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08
    46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08
    46 08 46 08 46 90 4E 80 46 A0 48 18 47 10 47
  `)),
  ...repeat(0xFF5C0B, 25, 2, 0x46),
  write(0xFF5C3C, ...hex("08 47 08 46 08 46 08 46 08 46 08 46 08 46 60 46 68 46 88 4A")),
  ...repeat(0xFF5C51, 10, 2, 0x46),
  write(0xFF5C64, ...hex("20 47 28 47")),
  ...repeat(0xFF5C69, 27, 2, 0x46),
  write(0xFF5C9E, ...hex("F0 48")),
  ...repeat(0xFF5CA1, 10, 2, 0x46),
  write(0xFF5CB4, ...hex("88 47")),
  write(0xFF5CB7, ...hex(`
    48 98 46 A0 46 60 46 08 46 08 46 08 46 60 46 A0 46 98 46 A0 46 A0 46 60
    46 60 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08
    46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08
    46 98 4E C8 46 A0 4E A8 4E B0 4E
  `)),
  ...repeat(0xFF5D0B, 25, 2, 0x46),
  write(0xFF5D3C, ...hex("10 47 98 46 A0 46 68 46 08 46 08 46 60 46 98 46 A0 46 C0 4C")),
  ...repeat(0xFF5D51, 10, 2, 0x46),
  write(0xFF5D64, ...hex("90 47 98 47")),
  ...repeat(0xFF5D69, 27, 2, 0x46),
  write(0xFF5D9E, ...hex("38 49")),
  ...repeat(0xFF5DA1, 10, 2, 0x46),
  write(0xFF5DB4, ...hex("18 47 10 47 08 47 08 47 08 47 08 47 F8 47")),
  write(0xFF5DC3, ...hex(`
    47 08 47 10 47 18 47 10 47 18 47 10 47 08 47 F8 47 F8 46 F8 46 F8 46 F8
    46 F8 46 F8 46 F8 46 F8 46 F8 46 F8 46 F8 46 F8 46 F8 46 F8 46 F8 46 F8
    46 F8 46 F8 46 F8 46 F8 46 F8 46
  `)),
  write(0xFF5DFF, ...hex("47 B8 4E 08 47 C0 4E C8 4E D0 4E")),
  ...repeat(0xFF5E0B, 25, 2, 0x46),
  write(0xFF5E3D, ...hex("48 88 47 08 47 F8 47 F8 46 20 4A A8 48 88 4A F8 4D A0 4B")),
  ...repeat(0xFF5E51, 39, 2, 0x46),
  write(0xFF5E9E, ...hex("C0 48")),
  ...repeat(0xFF5EA1, 21, 2, 0x46),
  write(0xFF5ECB, 0x48),
  ...repeat(0xFF5ECD, 10, 2, 0x46),
  write(0xFF5EE0, ...hex("F8 46")),
  ...repeat(0xFF5EE3, 80, 2, 0x46),
  write(0xFF5F82, ...hex("38 47 38 47 38 47 38 47 38 47 38 47 38 47")),
  ...repeat(0xFF5F91, 7, 2, 0x46),
  write(0xFF5F9E, ...hex("88 4A")),
  ...repeat(0xFF5FA1, 21, 2, 0x46),
  write(0xFF5FCA, ...hex("10 47")),
  ...repeat(0xFF5FCD, 10, 2, 0x46),
  write(0xFF5FE0, ...hex("D8 4E")),
  ...repeat(0xFF5FE3, 60, 2, 0x46),
  write(0xFF605A, ...hex(`
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47
  `)),
  ...repeat(0xFF6091, 7, 2, 0x46),
  write(0xFF609E, ...hex("E0 4E")),
  ...repeat(0xFF60A1, 21, 2, 0x46),
  write(0xFF60CA, ...hex("08 47")),
  ...repeat(0xFF60CD, 10, 2, 0x46),
  write(0xFF60E0, ...hex("A8 48")),
  ...repeat(0xFF60E3, 60, 2, 0x46),
  write(0xFF615A, ...hex(`
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47
  `)),
  ...repeat(0xFF6191, 7, 2, 0x46),
  write(0xFF619E, ...hex("F8 46")),
  ...repeat(0xFF61A1, 21, 2, 0x46),
  write(0xFF61CA, ...hex("40 48")),
  ...repeat(0xFF61CD, 10, 2, 0x46),
  write(0xFF61E0, ...hex("A8 48")),
  ...repeat(0xFF61E3, 60, 2, 0x46),
  write(0xFF625A, ...hex(`
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47
  `)),
  ...repeat(0xFF6291, 6, 2, 0x46),
  write(0xFF629C, ...hex("10 4C E8 4E")),
  ...repeat(0xFF62A1, 21, 2, 0x46),
  write(0xFF62CA, ...hex("F8 46")),
  ...repeat(0xFF62CD, 10, 2, 0x46),
  write(0xFF62E0, ...hex(`
    A0 4B 60 46 60 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46
    08 46 68 46 60 46 60 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46
    08 46 08 46 08 46 08 46 60 46 68 46
  `)),
  ...repeat(0xFF631D, 31, 2, 0x46),
  write(0xFF635A, ...hex(`
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47
  `)),
  ...repeat(0xFF6391, 6, 2, 0x46),
  write(0xFF639C, ...hex("10 4C F0 4E")),
  ...repeat(0xFF63A1, 11, 2, 0x46),
  write(0xFF63B6, ...hex("10 46 18 46")),
  ...repeat(0xFF63BB, 8, 2, 0x46),
  write(0xFF63CA, ...hex("F8 46")),
  ...repeat(0xFF63CD, 10, 2, 0x46),
  write(0xFF63E0, ...hex(`
    78 4C 68 46 A0 46 60 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 98 46
    98 46 A0 46 98 46 98 46 A0 46 68 46 08 46 08 46 08 46 08 46 08 46 08 46
    08 46 08 46 08 46 60 46 98 46 A0 46
  `)),
  ...repeat(0xFF641D, 31, 2, 0x46),
  write(0xFF645A, ...hex(`
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47
  `)),
  ...repeat(0xFF6491, 7, 2, 0x46),
  write(0xFF649E, ...hex("F8 4E")),
  write(0xFF64A1, 0x46),
  write(0xFF64A3, 0x46),
  write(0xFF64A5, 0x46),
  write(0xFF64A7, ...hex("4F 38 46 D8 4B")),
  ...repeat(0xFF64AD, 5, 2, 0x46),
  write(0xFF64B6, ...hex("08 4F 10 4F")),
  ...repeat(0xFF64BB, 8, 2, 0x46),
  write(0xFF64CA, ...hex("F8 46")),
  ...repeat(0xFF64CD, 10, 2, 0x46),
  write(0xFF64E0, ...hex(`
    98 4B F8 4D A8 48 A8 48 90 4A F8 46 F8 46 F8 46 F8 46 10 4B A8 48 A8 49
    80 4B
  `)),
  write(0xFF64FB, ...hex(`
    49 80 4B 20 4B C0 4C A8 48 A8 48 70 4B F8 46 F8 46 F8 46 F8 46 F8 46 F8
    46
  `)),
  write(0xFF6515, ...hex("47 08 47 88 47")),
  write(0xFF651B, 0x48),
  ...repeat(0xFF651D, 31, 2, 0x46),
  write(0xFF655A, ...hex(`
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47
  `)),
  ...repeat(0xFF6591, 7, 2, 0x46),
  write(0xFF659E, ...hex("18 4F 20 4F")),
  write(0xFF65A3, ...hex("46 98 4D 28 4F D0 4B F0 46")),
  ...repeat(0xFF65AD, 5, 2, 0x46),
  write(0xFF65B6, ...hex("30 4F 38 4F")),
  ...repeat(0xFF65BB, 8, 2, 0x46),
  write(0xFF65CA, ...hex("F8 46")),
  ...repeat(0xFF65CD, 39, 2, 0x46),
  write(0xFF661A, ...hex("88 47")),
  ...repeat(0xFF661D, 31, 2, 0x46),
  write(0xFF665A, ...hex(`
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47
  `)),
  ...repeat(0xFF6691, 7, 2, 0x46),
  write(0xFF669E, ...hex("40 4F 48 4F 50 4F 58 4F 60 4F 68 4F B0 46")),
  ...repeat(0xFF66AD, 5, 2, 0x46),
  write(0xFF66B6, ...hex("70 4F 78 4F")),
  ...repeat(0xFF66BB, 8, 2, 0x46),
  write(0xFF66CA, ...hex("F8 46")),
  ...repeat(0xFF66CD, 39, 2, 0x46),
  write(0xFF671A, ...hex("08 47")),
  ...repeat(0xFF671D, 31, 2, 0x46),
  write(0xFF675A, ...hex(`
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47
  `)),
  ...repeat(0xFF6791, 7, 2, 0x46),
  write(0xFF679E, ...hex("F8 46 08 46 98 46 A0 46 80 4F 20 47 28 47 30 47")),
  write(0xFF67AF, 0x46),
  write(0xFF67B1, 0x46),
  write(0xFF67B3, ...hex("46 28 4C 60 4E 68 4E")),
  ...repeat(0xFF67BB, 8, 2, 0x46),
  write(0xFF67CA, ...hex("F8 46")),
  ...repeat(0xFF67CD, 39, 2, 0x46),
  write(0xFF681A, ...hex("40 48")),
  ...repeat(0xFF681D, 31, 2, 0x46),
  write(0xFF685A, ...hex(`
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47
  `)),
  ...repeat(0xFF6891, 7, 2, 0x46),
  write(0xFF689E, ...hex("F8 46")),
  write(0xFF68A1, ...hex("47 08 47 08 47")),
  write(0xFF68A7, ...hex("48 90 47 98 47 A0 47")),
  write(0xFF68AF, 0x46),
  write(0xFF68B1, 0x46),
  write(0xFF68B3, ...hex("46 88 4F 90 47 98 47")),
  ...repeat(0xFF68BB, 8, 2, 0x46),
  write(0xFF68CA, ...hex("90 48")),
  ...repeat(0xFF68CD, 39, 2, 0x46),
  write(0xFF691A, ...hex("F8 46")),
  ...repeat(0xFF691D, 29, 2, 0x46),
  write(0xFF6956, ...hex(`
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47
  `)),
  ...repeat(0xFF6991, 19, 2, 0x46),
  write(0xFF69B6, ...hex("18 47 10 47 48 46 08 46 08 46 08 46 08 46 08 46 08 46 08 46 A8 48")),
  ...repeat(0xFF69CD, 39, 2, 0x46),
  write(0xFF6A1A, ...hex("F8 46")),
  ...repeat(0xFF6A1D, 29, 2, 0x46),
  write(0xFF6A56, ...hex(`
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47
  `)),
  ...repeat(0xFF6A91, 19, 2, 0x46),
  write(0xFF6AB6, ...hex("08 47 08 47 90 46 08 46 08 46 08 46 08 46 08 46 60 46 68 46 A8 48")),
  ...repeat(0xFF6ACD, 39, 2, 0x46),
  write(0xFF6B1A, ...hex("F8 46")),
  ...repeat(0xFF6B1D, 29, 2, 0x46),
  write(0xFF6B56, ...hex(`
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47
  `)),
  ...repeat(0xFF6B91, 19, 2, 0x46),
  write(0xFF6BB6, ...hex("38 48 40 48 68 47 08 46 08 46 08 46 08 46 68 46 98 46 A0 46 78 4C")),
  ...repeat(0xFF6BCD, 39, 2, 0x46),
  write(0xFF6C1A, ...hex("F8 46")),
  ...repeat(0xFF6C1D, 29, 2, 0x46),
  write(0xFF6C56, ...hex(`
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47
  `)),
  ...repeat(0xFF6C91, 19, 2, 0x46),
  write(0xFF6CB6, ...hex("F8 46 F8 46 F8 46 F8 46 F8 46 10 4B A8 48")),
  write(0xFF6CC5, ...hex("49 80 4B 38 49 28 4A")),
  ...repeat(0xFF6CCD, 39, 2, 0x46),
  write(0xFF6D1A, ...hex("F8 46")),
  ...repeat(0xFF6D1D, 29, 2, 0x46),
  write(0xFF6D56, ...hex(`
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47
  `)),
  ...repeat(0xFF6D91, 69, 2, 0x46),
  write(0xFF6E1A, ...hex("F8 46")),
  ...repeat(0xFF6E1D, 29, 2, 0x46),
  write(0xFF6E56, ...hex(`
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
  `)),
  ...repeat(0xFF6EB1, 53, 2, 0x46),
  write(0xFF6F1A, ...hex("90 4F")),
  ...repeat(0xFF6F1D, 29, 2, 0x46),
  write(0xFF6F56, ...hex(`
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
  `)),
  ...repeat(0xFF7011, 5, 2, 0x46),
  write(0xFF701A, ...hex("88 4A")),
  ...repeat(0xFF701D, 7, 2, 0x46),
  write(0xFF702A, ...hex("E8 47 F0 47")),
  ...repeat(0xFF702F, 20, 2, 0x46),
  write(0xFF7056, ...hex(`
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 C0 46 C0 46 C0 46
    C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46
    C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46
    C0 46 C0 46 C0 46 C0 46 C0 46 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
  `)),
  ...repeat(0xFF7111, 5, 2, 0x46),
  write(0xFF711A, ...hex("F0 48")),
  ...repeat(0xFF711D, 7, 2, 0x46),
  write(0xFF712A, ...hex("98 4F 38 4F")),
  ...repeat(0xFF712F, 20, 2, 0x46),
  write(0xFF7156, ...hex(`
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 C0 46 C0 46 C0 46
    C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46
    C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46
    C0 46 C0 46 C0 46 C0 46 C0 46 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
  `)),
  ...repeat(0xFF7211, 5, 2, 0x46),
  write(0xFF721A, ...hex("F0 48 A0 46 68 46 08 46 08 46 08 46 08 46 68 46 80 48 88 48")),
  ...repeat(0xFF722F, 20, 2, 0x46),
  write(0xFF7256, ...hex(`
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 C0 46 C0 46 C0 46
    C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46
    C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46
    C0 46 C0 46 C0 46 C0 46 C0 46 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
  `)),
  ...repeat(0xFF7311, 5, 2, 0x46),
  write(0xFF731A, ...hex("80 4B 98 46 A0 46 98 46 08 46 08 46 98 46 A0 46 A0 4F A8 4F 30 47")),
  ...repeat(0xFF7331, 19, 2, 0x46),
  write(0xFF7356, ...hex(`
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 C0 46 C0 46 C0 46
    C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46
    C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46
    C0 46 C0 46 C0 46 C0 46 C0 46 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
  `)),
  ...repeat(0xFF7411, 5, 2, 0x46),
  write(0xFF741A, ...hex("08 49 78 4A 08 49 A8 48 50 4D")),
  write(0xFF7425, ...hex("47 88 47")),
  write(0xFF7429, ...hex("48 08 48 10 48 A0 47")),
  ...repeat(0xFF7431, 19, 2, 0x46),
  write(0xFF7456, ...hex(`
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 C0 46 C0 46 C0 46
    C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46
    C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46
    C0 46 C0 46 C0 46 C0 46 C0 46 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
  `)),
  ...repeat(0xFF7511, 35, 2, 0x46),
  write(0xFF7556, ...hex(`
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 C0 46 C0 46 C0 46
    C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46
    C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46
    C0 46 C0 46 C0 46 C0 46 C0 46 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
  `)),
  ...repeat(0xFF7611, 35, 2, 0x46),
  write(0xFF7656, ...hex(`
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 C0 46 C0 46 C0 46
    C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46
    C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46 C0 46
    C0 46 C0 46 C0 46 C0 46 C0 46 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
  `)),
  ...repeat(0xFF7711, 35, 2, 0x46),
  write(0xFF7756, ...hex(`
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
    38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47 38 47
  `)),
  write(0xFFFFFF, 0x00),
]
