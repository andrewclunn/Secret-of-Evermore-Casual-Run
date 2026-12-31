import { recordCount } from "./data/white-castle-records.ts"
import { rows } from "./data/white-castle-rows.ts"
import { encodeGrid, mapHeader, mapRecord, scrollMode, type MapGrid, type Trigger } from "../../src/maps.ts"

// See docs/mappings.md#maps. Y1, X1, exclusive Y2, exclusive X2, script ID.
export const steps: Trigger[] = [
  [  9, 104,  10, 105, 0x149A],
  [ 24, 107,  25, 108, 0x149A],
  [  6, 118,   7, 119, 0x149D],
  [  5,  49,   7,  51, 0x14A0],
  [ 23, 109,  25, 111, 0x14A3],
  [ 20,  93,  22,  95, 0x14A6],
  [ 55,   2,  56,   5, 0x14A9],
  [ 41,   2,  42,   5, 0x14AC],
  [  5,  17,   7,  19, 0x14AF],
  [ 26,   3,  28,   5, 0x14B2],
  [ 23,  49,  25,  51, 0x14B5],
  [ 23,  59,  25,  61, 0x14B8],
  [  8,  77,  10,  79, 0x14BB],
  [ 19,  73,  21,  75, 0x14BE],
  [  8,  86,  10,  88, 0x14C1],
  [  3, 103,   5, 105, 0x14C4],
  [ 25, 124,  27, 126, 0x14C7],
  [ 53, 124,  55, 126, 0x14CA],
  [ 42,  90,  44,  92, 0x14CD],
  [ 38,  74,  40,  76, 0x14D0],
  [ 40,  59,  42,  61, 0x14D3],
  [ 40,  43,  42,  45, 0x14D6],
  [ 65,  61,  67,  63, 0x14D9],
  [ 15, 104,  16, 105, 0x14DC],
  [  9, 109,  10, 110, 0x14DF],
  [ 22, 113,  23, 114, 0x14E2],
  [  9, 114,  10, 115, 0x14E5],
  [ 14, 121,  15, 122, 0x14E8],
]

export const actions: Trigger[] = [
]

export const grid: MapGrid = {
  originX: 0, originY: 0,
  width: 128, height: 70,
  address: 0xFF31AB, end: 0xFF77B0,
  rows, tiles: recordCount,
}

const triggers = mapRecord(0x73, 0xFF3000,
  mapHeader(grid, {
    mainScreen: 0x17, subScreen: 0x00,
    colorMath: 0x00, colorMathWindow: 0x02,
    scrollMode: scrollMode.normal, cameraFlags: 0, unreadWord: 0,
  }),
  steps, actions, 185)

export default [...triggers, encodeGrid(grid)]
