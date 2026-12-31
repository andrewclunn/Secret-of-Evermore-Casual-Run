import { tiles } from "./data/pyramid-records.ts"
import { rows } from "./data/pyramid-rows.ts"
import { encodeGrid, mapHeader, mapRecord, scrollMode, type MapGrid, type Trigger } from "../../src/maps.ts"

// See docs/mappings.md#maps. Y1, X1, exclusive Y2, exclusive X2, script ID.
export const steps: Trigger[] = [
  [ 74,  31,  75,  33, 0x0D98],
  [ 77,  31,  78,  33, 0x0D9B],
  [ 74,  26,  75,  28, 0x0D9E],
  [ 77,  27,  78,  29, 0x0DA1],
  [ 51,  11,  53,  13, 0x0DA4],
  [ 33,  13,  35,  15, 0x0DA7],
  [ 27,  15,  29,  17, 0x0DAA],
  [ 60,  13,  62,  15, 0x0DAD],
  [ 50, 117,  52, 119, 0x0DB0],
  [ 59, 117,  61, 119, 0x0DB3],
  [ 68, 119,  70, 121, 0x0DB6],
  [ 73, 105,  74, 107, 0x0DB9],
  [ 78,  99,  79, 102, 0x0DBC],
  [ 74, 104,  78, 107, 0x0DBF],
  [ 74,  97,  78, 102, 0x0DC2],
  [ 74,  48,  78,  53, 0x0DC5],
  [ 42,  36,  43,  38, 0x0DC8],
  [ 65, 111,  66, 113, 0x0DCB],
  [ 72,  74,  74,  76, 0x0DCE],
  [ 78,  74,  80,  76, 0x0DD1],
  [ 85,  74,  86,  76, 0x0DD4],
  [ 49,  83,  51,  85, 0x0DD7],
  [ 60,  83,  62,  85, 0x0DDA],
  [ 49,  70,  51,  72, 0x0DDD],
  [ 60,  70,  62,  72, 0x0DE0],
  [ 59,  69,  60,  73, 0x0DE3],
  [ 62,  69,  63,  73, 0x0DE3],
  [ 60,  69,  62,  70, 0x0DE3],
  [ 60,  72,  62,  73, 0x0DE3],
  [ 48,  69,  49,  73, 0x0DE6],
  [ 51,  69,  52,  73, 0x0DE6],
  [ 49,  69,  51,  70, 0x0DE6],
  [ 49,  72,  51,  73, 0x0DE6],
  [ 48,  82,  49,  86, 0x0DE9],
  [ 51,  82,  52,  86, 0x0DE9],
  [ 49,  82,  51,  83, 0x0DE9],
  [ 49,  85,  51,  86, 0x0DE9],
  [ 59,  82,  60,  86, 0x0DEC],
  [ 62,  82,  63,  86, 0x0DEC],
  [ 60,  82,  62,  83, 0x0DEC],
  [ 60,  85,  62,  86, 0x0DEC],
  [ 41,  50,  42,  55, 0x0DEF],
  [ 74, 109,  78, 111, 0x0DF2],
  [ 77,  84,  78,  86, 0x0DF5],
  [ 74,  83,  75,  85, 0x0DF8],
  [ 77,  90,  78,  92, 0x0DFB],
  [ 74,  91,  75,  93, 0x0DFE],
]

export const actions: Trigger[] = [
  [ 71,  32,  73,  34, 0x0E01],
  [ 59,  28,  61,  30, 0x0E04],
  [ 25, 108,  27, 110, 0x0E07],
  [ 61,  98,  63, 100, 0x0E0A],
  [ 80,  80,  82,  82, 0x0E0D],
  [ 18,  87,  20,  89, 0x0E10],
  [ 18,  89,  20,  91, 0x0E13],
  [ 18,  85,  20,  87, 0x0E16],
  [ 18,  91,  20,  93, 0x0E19],
  [ 18,  83,  20,  85, 0x0E1C],
  [ 52,  61,  54,  63, 0x0E1F],
  [ 52,  51,  54,  53, 0x0E22],
  [ 59,  32,  61,  34, 0x0E25],
  [ 59,  24,  61,  26, 0x0E28],
  [ 33,  19,  35,  21, 0x0E2B],
  [ 47,   8,  49,  10, 0x0E2E],
  [ 44,   8,  46,  10, 0x0E31],
  [ 18,   8,  20,  10, 0x0E34],
  [ 49,  91,  54,  93, 0x0E37],
  [ 31,  70,  34,  72, 0x0E3A],
  [ 25,  87,  28,  89, 0x0E3D],
  [ 35, 108,  38, 110, 0x0E40],
  [ 67,  82,  69,  84, 0x0E43],
  [ 71,  23,  73,  25, 0x0E46],
]

export const grid: MapGrid = {
  originX: 6, originY: 13,
  width: 120, height: 73,
  address: 0xF014BA, end: 0xF07263,
  rows, tiles
}

const triggers = mapRecord(0x55, 0xF01000,
  mapHeader(grid, {
    mainScreen: 0x17, subScreen: 0x01,
    colorMath: 0x42, colorMathWindow: 0x02,
    scrollMode: scrollMode.normal, cameraFlags: 0, unreadWord: 0,
  }),
  steps, actions, 443)

export default [...triggers, encodeGrid(grid)]
