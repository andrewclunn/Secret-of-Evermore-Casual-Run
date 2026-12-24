import { write, hex } from "../../src/patch.ts"

export default [
  write(0xF40000, ...hex("EB 29 FF")),
  write(0xF40004, ...hex("18 69 C0")),
  write(0xF40008, ...hex("C9 F2")),
  write(0xF4000B, ...hex("D0 0F 48 AF E9 22 7E 29 10")),
  write(0xF40015, ...hex("F0 04 68 1A 80 01 68 85 24 6B")),
  write(0xF40100, ...hex("96 87")),
  write(0xF40157, 0x96),
  write(0xF40400, ...hex(`
    87 49 74 27 73 20 6F 6E 6C 79 20 33 30 20 6A 65 77 65 6C 73 2E 0A 80 5B
    80 8B 49 27 6C 6C 20 73 74 61 79 2E 0A 8B 4E 6F 20 74 68 61 6E 6B 73 2E
  `)),
  write(0xF40431, 0x96),
  write(0xF40457, ...hex("96 87")),
  write(0xF404E6, ...hex("96 48 65 6C 6C 6F 2C 20 42 75 64 64 79 2E 80 3D 80 20")),
  write(0xF40594, 0x96),
  write(0xF405D1, ...hex(`
    96 49 5F 80 3D 80 20 49 27 6D 20 73 6F 72 72 79 5F 80 3D 80 20 49 20 64
    69 64 6E 27 74 20 6B 6E 6F 77 5F 86
  `)),
  write(0xF405F6, 0x96),
  write(0xF4065F, 0x96),
  write(0xF40699, 0x96),
  write(0xF406ED, ...hex(`
    96 57 68 61 74 27 73 20 74 68 65 80 15 80 2E 80 15 80 2E 80 15 80 2E 20
    4F 68 2C 20 69 74 27 73 20 79 6F 75 21 80 3D 80 20
  `)),
  write(0xF40742, 0x96),
  write(0xF4078A, ...hex("96 87")),
  write(0xF407E4, ...hex("96 87 4F 4B 2C 20 66 69 6E 65 2E 86")),
  write(0xF40837, 0x96),
  write(0xF4088D, 0x96),
  write(0xF408DB, 0x96),
  write(0xF40933, 0x96),
  write(0xF40982, ...hex("96 53 6F 72 72 79 2E 80 3D 80 20")),
  write(0xF409D1, ...hex("96 87 4B 69 64 73 5F 80 3D 80 20")),
  write(0xF409FB, ...hex("96 87")),
  write(0xF40A1C, ...hex("96 87 59 65 65 73 68 5F 80 3D 80 20 54 6F 75 72 69 73 74 73 21 86")),
  write(0xF40A50, ...hex("87 96")),
  write(0xF40A6E, ...hex("96 87")),
  write(0xF40A9C, ...hex("87 96")),
  write(0xF40AD0, ...hex("96 87 59 65 65 73 68 5F 80 3D 80 20 54 6F 75 72 69 73 74 73 21 86")),
  write(0xF40AE7, ...hex("87 96 46 69 6E 65 2E 80 3D 80 20 4E 6F 20 64 65 61 6C 2E 80 3D 80 20")),
  write(0xF40B19, 0x96),
  write(0xF40B81, 0x96),
  write(0xF40BD6, 0x96),
  write(0xF40C0B, 0x96),
  write(0xF40C4E, 0x96),
  write(0xF40CE6, ...hex("87 96")),
  write(0xF40D44, ...hex("96 87")),
  write(0xF40D66, ...hex("96 87")),
  write(0xF40D88, 0x96),
  write(0xF40E89, 0x96),
  write(0xF40EE3, ...hex("96 87")),
  write(0xF40F7E, ...hex("96 87 53 6F 72 72 79 2E 80 3D 80 20")),
  write(0xF40FB8, 0x96),
  write(0xF40FFA, ...hex("96 87")),
  write(0xF41064, 0x96),
  write(0xF41110, 0x96),
  write(0xF411C1, 0x96),
  write(0xF41226, ...hex("49 74 27 73 20 61 20 62 61 72 67 61 69 6E 21 86")),
  write(0xF412BF, 0x96),
  write(0xF41309, 0x96),
  write(0xF41388, 0x96),
  write(0xF41424, ...hex("96 87")),
  write(0xF41489, ...hex("96 53 6F 72 72 79 2E 80 3D 80 20")),
  write(0xF414E3, 0x96),
  write(0xF41529, 0x96),
  write(0xF415DE, ...hex(`
    87 96 48 6F 77 20 6D 61 6E 79 3F 0A 8B 4F 6E 65 2E 0A 8B 46 69 76 65 2E
    0A 8B 54 65 6E 2E
  `)),
  write(0xF41625, 0x96),
  write(0xF41672, ...hex("46 6F 75 6E 64 20 31 30 20 4A 65 77 65 6C 73")),
  write(0xF41682, ...hex("46 6F 75 6E 64 20 35 30 20 4A 65 77 65 6C 73 2E")),
  write(0xF41693, ...hex("46 6F 75 6E 64 20 35 30 20 4A 65 77 65 6C 73 2E")),
  write(0xF416A4, 0x96),
  write(0xF41783, ...hex("87 96")),
  write(0xF4186C, 0x96),
  write(0xF418A4, ...hex("96 48 65 79 20 62 75 64 64 79 2C 80 3D 80 20")),
  write(0xF4196E, ...hex("87 96 59 6F 75 27 72 65 20 73 68 72 65 77 64 2E 80 5B 80 20")),
  write(0xF419B9, ...hex("87 96")),
  write(0xF41A00, ...hex("87 96")),
  write(0xF41A4C, ...hex("87 96 4F 6E 65 3F 0A 80 3D 80 97 8B 59 65 73 2E 0A 8B 4E 6F 2E")),
  write(0xF41A62, ...hex("87 96")),
  write(0xF41AE7, 0x96),
  write(0xF41B45, 0x96),
  write(0xF41C0C, ...hex("96 87")),
  write(0xF41C30, ...hex("96 87 53 6F 72 72 79 2E 80 1F 80 20")),
  write(0xF41CEF, ...hex("96 87")),
  write(0xF41D13, ...hex("96 87 53 6F 72 72 79 2E 80 1F 80 20")),
  write(0xF41D4D, 0x96),
  write(0xF41D95, ...hex(`
    49 73 20 69 74 20 61 20 64 65 61 6C 3F 80 3D 80 0A 8B 97 53 75 72 65 2E
    0A 8B 4E 6F 20 74 68 61 6E 6B 73 2E
  `)),
  write(0xF41DD3, 0x96),
  write(0xF41E1B, ...hex(`
    49 73 20 69 74 20 61 20 64 65 61 6C 3F 80 3D 80 0A 8B 97 53 75 72 65 2E
    0A 8B 4E 6F 20 74 68 61 6E 6B 73 2E
  `)),
  write(0xF41E59, 0x96),
  write(0xF41F02, ...hex("96 87")),
  write(0xF41F24, ...hex("96 87 53 6F 72 72 79 2E 80 1F 80 20")),
  write(0xF41F5F, 0x96),
  write(0xF41FD9, ...hex("4F 4B 3F 80 3D 80 0A 97 8B 4F 4B 2E 0A 8B 4E 6F 20 74 68 61 6E 6B 73 2E")),
  write(0xF4203A, 0x96),
  write(0xF42079, 0x96),
  write(0xF4211B, ...hex(`
    44 65 61 6C 3F 80 3D 80 0A 97 8B 4F 4B 2E 0A 8B 4E 6F 20 74 68 61 6E 6B
    73 2E
  `)),
  write(0xF42180, 0x96),
  write(0xF42291, 0x96),
  write(0xF42362, 0x96),
  write(0xF423E7, ...hex("87 96")),
  write(0xF4246C, ...hex("96 87")),
  write(0xF4248E, 0x96),
  write(0xF424C3, 0x96),
  write(0xF424FB, ...hex("96 5F")),
  write(0xF425E6, 0x96),
  write(0xF4263A, 0x96),
  write(0xF426AC, 0x96),
  write(0xF4271D, ...hex(`
    49 6E 74 65 72 65 73 74 65 64 3F 80 3D 80 0A 97 8B 53 75 72 65 2E 0A 8B
    4E 6F 2E
  `)),
  write(0xF42765, ...hex("96 87")),
  write(0xF427D7, 0x96),
  write(0xF428C1, 0x96),
  write(0xF42903, ...hex(`
    49 73 20 69 74 20 61 20 64 65 61 6C 3F 80 3D 80 0A 8B 97 53 75 72 65 2E
    0A 8B 4E 6F 20 74 68 61 6E 6B 73 2E
  `)),
  write(0xF42941, 0x96),
  write(0xF42993, ...hex(`
    49 73 20 69 74 20 61 20 64 65 61 6C 3F 80 3D 80 0A 8B 97 53 75 72 65 2E
    0A 8B 4E 6F 20 74 68 61 6E 6B 73 2E
  `)),
  write(0xF429D0, 0x96),
  write(0xF42A8A, ...hex("96 87")),
  write(0xF42AD8, ...hex("96 87")),
  write(0xF42AFA, ...hex("96 87 53 6F 72 72 79 2E 80 1F 80 20")),
  write(0xF42B32, ...hex("96 87 59 6F 75 27 72 65 20 6F 6E 21 80 3D 80 20")),
  write(0xF42B65, 0x96),
  write(0xF42BAB, 0x96),
  write(0xF42C01, 0x96),
  write(0xF42CD9, ...hex("96 87 54 68 61 6E 6B 73 21 20 55 73 65 20 69 74 20 77 65 6C 6C 2E 86")),
  write(0xF42CF1, 0x96),
  write(0xF42D97, ...hex("96 87")),
  write(0xF42DBB, ...hex("96 48 65 6C 6C 6F 2C 20 66 72 69 65 6E 64 2E 80 3D 80 20")),
  write(0xF42E1E, 0x96),
  write(0xF42EDA, ...hex(`
    87 96 48 6F 77 20 6D 61 6E 79 3F 0A 8B 4F 6E 65 2E 0A 8B 54 77 6F 2E 0A
    8B 54 68 72 65 65 2E
  `)),
  write(0xF42F20, ...hex("96 48 65 6C 6C 6F 2C 20 66 72 69 65 6E 64 2E 80 3D 80 20")),
  write(0xF42F83, 0x96),
  write(0xF430B0, ...hex(`
    57 68 61 74 20 64 27 79 61 20 73 61 79 3F 80 3D 80 0A 97 8B 4F 4B 2E 0A
    8B 4E 6F 20 74 68 61 6E 6B 73 2E
  `)),
  write(0xF4311E, 0x96),
  write(0xF43172, 0x96),
  write(0xF43233, 0x96),
  write(0xF43280, 0x96),
  write(0xF4333C, ...hex("96 87")),
  write(0xF4336C, 0x96),
  write(0xF43402, 0x96),
  write(0xF43498, ...hex("87 96 49 27 6D 20 73 6F 72 72 79 2E 80 3D 80 20")),
  write(0xF434D8, 0x96),
  write(0xF43512, 0x96),
  write(0xF43553, ...hex("0A 8B 52 69 63 65 2E")),
  write(0xF4355B, ...hex("0A 8B 53 70 69 63 65 2E")),
  write(0xF43577, ...hex("0A 8B 42 65 61 64 73 2E")),
  write(0xF43580, ...hex("0A 8B 50 65 72 66 75 6D 65 2E")),
  write(0xF4358B, ...hex("0A 8B 43 68 69 63 6B 65 6E 73 2E")),
  write(0xF43597, ...hex("0A 8B 54 61 70 65 73 74 72 69 65 73 2E")),
  write(0xF43650, ...hex("0A 8B 53 75 6E 20 53 74 6F 6E 65 2E")),
  write(0xF4367C, ...hex("0A 8B 5F 6D 6F 72 65")),
  write(0xF437B9, ...hex("96 59 6F 75 20 68 61 76 65 20 A1 20")),
  write(0xF437C6, ...hex("2E 86")),
  write(0xF43824, ...hex("96 59 6F 75 20 68 61 76 65 20 A1 20")),
  write(0xF43831, ...hex("2E 86")),
  write(0xF438AE, 0x96),
  write(0xF43927, ...hex("96 59 6F 75 20 68 61 76 65 20 A1 20")),
  write(0xF43934, ...hex("2E 80 3D 80 20")),
  write(0xF43992, ...hex("96 59 6F 75 20 68 61 76 65 20 A1 20")),
  write(0xF4399F, ...hex("2E 80 3D 80 20")),
  write(0xF439FD, ...hex("96 59 6F 75 20 68 61 76 65 20 A1 20")),
  write(0xF43A0A, ...hex("2E 86")),
  write(0xF43A63, ...hex("96 59 6F 75 20 68 61 76 65 20 A1 20")),
  write(0xF43A70, ...hex("2E 80 3D 80 20")),
  write(0xF43AC9, ...hex("96 59 6F 75 20 68 61 76 65 20 A1 20")),
  write(0xF43AD6, ...hex("2E 80 3D 80 20")),
  write(0xF43B0C, ...hex("96 59 6F 75 20 68 61 76 65 20 A1 20")),
  write(0xF43B19, ...hex("2E 80 3D 80 20")),
  write(0xF43BAD, ...hex("96 59 6F 75 20 68 61 76 65 20 A1 20")),
  write(0xF43C0B, 0x96),
  write(0xF43C4E, ...hex(`
    87 49 73 20 69 74 20 61 20 64 65 61 6C 3F 80 3D 80 0A 8B 53 75 72 65 2E
    0A 8B 4E 6F 20 74 68 61 6E 6B 73 2E
  `)),
  write(0xF43C73, ...hex("87 54 68 61 6E 6B 73 2E 86")),
  write(0xF43C7D, ...hex("96 48 6D 6D 6D 5F 20")),
  write(0xF43CDD, ...hex("96 49 6E 74 65 72 65 73 74 69 6E 67 2E 80 3D 80 20")),
  write(0xF43D3A, 0x96),
  write(0xF43D91, 0x96),
  write(0xF43DDC, 0x96),
  write(0xF43E26, 0x96),
  write(0xF43E57, 0x96),
  write(0xF43EA2, 0x96),
  write(0xF43ED7, 0x96),
  write(0xF43F0B, 0x96),
  write(0xF43F3E, ...hex(`
    2E 86 49 73 20 69 74 20 61 20 64 65 61 6C 3F 80 3D 80 0A 8B 4F 4B 0A 8B
    4E 6F 20 77 61 79 2E
  `)),
  write(0xF43F5E, ...hex("87 54 68 61 6E 6B 73 2E 86")),
  write(0xF43F68, 0x96),
  write(0xF43FC2, 0x96),
  write(0xF44071, ...hex("87 96")),
  write(0xF440BE, ...hex("96 87 53 6F 72 72 79 2E 80 3D 80 20")),
  write(0xF440F5, ...hex("96 87 49 74 27 73 20 61 20 64 65 61 6C 2E 80 3D 80 20")),
  write(0xF44124, ...hex("96 87 49 74 27 73 20 61 20 64 65 61 6C 2E 80 3D 80 20")),
  write(0xF44153, 0x96),
  write(0xF44197, 0x96),
  write(0xF44263, 0x96),
  write(0xF4431F, ...hex("96 87")),
  write(0xF466DD, 0x96),
]
