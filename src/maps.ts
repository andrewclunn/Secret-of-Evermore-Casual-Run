import { little, write } from "./patch.ts"
import { decodeCollisionWord } from "./collision.ts"

// US directory and trigger layout: docs/mappings.md#maps.
// Bounds include the top and left edges only. See $CFACCE–$CFAD09.
export type Trigger = [y1: number, x1: number, y2: number, x2: number, script: number]

// Both native scroll dispatch tables have six entries ($D08E68/$D08E74).
export const scrollMode = {
  normal: 0,
  bg1ActorRelativeMosaic: 1,
  bg1Parallax: 2,
  bg2Parallax: 3,
  scanlineScroll28Columns: 4,
  scanlineScroll32Columns: 5,
} as const
export const cameraFlag = { capYToMenuAnchor: 0x4000 } as const

export function decodeCameraFlags(word: number) {
  little(word)
  return {
    capYToMenuAnchor: !!(word & cameraFlag.capYToMenuAnchor),
    unknownBits: word & 0xBFFF,
  }
}

// Native header reads at $D09019–$D09051. Preserve unknown flag bits and the
// skipped final word; their zero values in native US maps do not imply unused.

export type MapDisplayHeader = {
  mainScreen: number       // $212C (TM)
  subScreen: number        // $212D (TS)
  colorMath: number        // $2131 (CGADSUB)
  colorMathWindow: number  // $2130 (CGWSEL)
  scrollMode: number       // $7E241F
  cameraFlags: number      // $0F84; bit 14 limits automatic camera Y
  unreadWord: number       // skipped by this loader, not necessarily unused
}

export function mapHeader(grid: Pick<MapGrid, "originX" | "originY" | "width" | "height">, fields: MapDisplayHeader) {
  if (!Number.isInteger(fields.scrollMode) || fields.scrollMode < 0 || fields.scrollMode > 5)
    throw Error("Unknown native scroll mode")
  return [
    ...[grid.originX, grid.originY, grid.width, grid.height,
      fields.mainScreen, fields.subScreen, fields.colorMath, fields.colorMathWindow,
      fields.scrollMode].flatMap(value => little(value, 1)),
    ...little(fields.cameraFlags), ...little(fields.unreadWord),
  ]
}

// Three stored words in order; the loader adds a zero fourth word.
// BG1/BG2 are SNES tilemap entries. Collision is contextual, not a
// simple walkable/blocked flag. See docs/mappings.md#record-words.
export type MapRecordWords = [bg1: number, bg2: number, collision: number]

export function decodeTilemapWord(word: number) {
  little(word) // reject values outside a 16-bit word
  return {
    tile: word & 0x03FF,
    palette: (word >>> 10) & 7,
    priority: !!(word & 0x2000),
    hFlip: !!(word & 0x4000),
    vFlip: !!(word & 0x8000),
  }
}

export function decodeMapRecord([bg1, bg2, collision]: MapRecordWords) {
  return {
    bg1: decodeTilemapWord(bg1),
    bg2: decodeTilemapWord(bg2),
    collision: decodeCollisionWord(collision),
  }
}

export function mapRecord(id: number, address: number, header: number[], steps: Trigger[], actions: Trigger[], size: number) {
  if (!Number.isInteger(id) || id < 0 || id >= 128 || header.length !== 13)
    throw Error("Invalid map ID or header")
  const list = (rows: Trigger[]) => [
    ...little(rows.length * 6),
    ...rows.flatMap(([y1, x1, y2, x2, script]) => [y1, x1, y2, x2, ...little(script)]),
  ]
  const data = [...header, ...list(steps), ...list(actions)]
  if (data.length !== size) throw Error("Map trigger lists would move the following data")
  return [write(0xDFFDE7 + id * 4, ...little(address, 3)), write(address, ...data)]
}

// Each stored cell is an offset into bank $7F. The grid itself
// precedes the 8-byte records, so record zero starts at width * height * 2.
export type MapGrid = {
  originX: number
  originY: number
  width: number
  height: number
  address: number
  end: number // exclusive, protects the next object in the bank
  rows: number[][]
  tiles: MapRecordWords[] | number // a count when the original encoded data is inherited
}

function storedBlock(data: number[]) {
  return [...little(data.length + 3), 0, ...little(data.length), ...data]
}

export function encodeGrid(grid: MapGrid) {
  const { width, height, address, end, rows, tiles } = grid
  const count = typeof tiles === "number" ? tiles : tiles.length
  if (![width, height, count].every(v => Number.isInteger(v) && v > 0) ||
      rows.length !== height || rows.some(row => row.length !== width))
    throw Error("Incorrect map dimensions at " + address.toString(16))
  const size = width * height * 2
  const cells = rows.flatMap((row, y) => row.flatMap((id, x) => {
    if (!Number.isInteger(id) || id < 0 || id >= count)
      throw Error(`Unknown map record ${id} at (${x}, ${y})`)
    return little(size + id * 8)
  }))
  const data = storedBlock(cells)
  if (typeof tiles !== "number") {
    // One zero offset between blocks. Each resource record stores three
    // words. The game supplies a fourth zero word at load time.
    const payload = tiles.flatMap(record => {
      if (record.length !== 3) throw Error("Expected three words per map record")
      return record.flatMap(word => little(word))
    })
    data.push(1, 0, 0, ...storedBlock(payload))
  }
  if (address + data.length !== end) throw Error("Map block boundary changed")
  return write(address, ...data)
}

// The engine shifts the probe by four bits, adds the header origin and
// rejects values at or above the far edges. Action probes face forward.
export function matches(grid: MapGrid, list: Trigger[], x: number, y: number) {
  const probeX = grid.originX + x
  const probeY = grid.originY + y
  return list.filter(([top, left, bottom, right]) =>
    probeX >= left && probeX < right && probeY >= top && probeY < bottom).map(row => row[4])
}
