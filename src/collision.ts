import { little } from "./patch.ts"

// Record +4. The native code at $D09DE8 uses the level word ($44)
// after the movement-level check, and the actor's WRAM offset ($4C).
export function decodeCollisionWord(word: number) {
  little(word)
  const actorGroup = (word >>> 8) & 0xF
  const actorRestriction = actorGroup === 3 ? "below Boy address"
    : actorGroup === 5 ? "Dog only"
    : actorGroup === 7 ? "at or above Boy address" : "none"
  return {
    raw: word,
    lowNibble: word & 0xF,
    level: (word >>> 4) & 3,
    levelFree: !!(word & 0x40),
    actorGroup,
    actorRestriction,
    priorityFlag: !!(word & 0x1000),
    terrainMotion: !!(word & 0x2000),
    stepTrigger: !!(word & 0x4000),
    actionTrigger: !!(word & 0x8000),
    unknownBits: word & 0x80,
  }
}

export type CollisionContext = {
  actor: number     // actor's WRAM offset; Boy $4E89, Dog $4F37
  levelWord: number // DP $44 AFTER the native level check
}

export type CollisionProfile = {
  from: readonly number[] // 22 probe rows (not individual tile pixels)
  to: readonly number[]
}
export type CollisionTables = {
  profiles: readonly CollisionProfile[]
  terrainShapes: readonly number[]
}

// The pointers are 16-bit bank D0 offsets. Read the actual US tables
// instead of baking a second copy of the cartridge's collision data.
export function readCollisionTables(rom: Buffer): CollisionTables {
  const profile = (table: number, n: number) => {
    const offset = 0x100000 + rom.readUInt16LE(table + 2 * n)
    if (offset < 0x109649 || offset + 22 > 0x1097D5)
      throw Error("Invalid US collision profile pointer")
    return [...rom.subarray(offset, offset + 22)]
  }
  return {
    profiles: Array.from({length: 16}, (_, n) => ({
      from: profile(0x1097D5, n), to: profile(0x1097F5, n),
    })),
    terrainShapes: Array.from({length: 16}, (_, n) => rom.readUInt16LE(0x109E73 + 2 * n)),
  }
}

// Exact decision paths in $D09DE8–$D09E72. The table is all zero in the
// native US ROM, but retaining the input preserves its actual lookup.
export function blockingShape(word: number, {actor, levelWord}: CollisionContext, tables: CollisionTables): number {
  little(word); little(actor); little(levelWord)
  const group = (word >>> 8) & 0xF
  if ((group === 3 && actor < 0x4E89) ||
      (group === 5 && actor === 0x4F37) ||
      (group === 7 && actor >= 0x4E89)) return 15

  const nibble = word & 0xF
  // The level-free path bypasses the terrain-motion table.
  if (word & 0x40) return ((word ^ levelWord) & 0x30) ? 0 : nibble
  const sameLevel = () => word & 0x2000 ? tables.terrainShapes[nibble] : nibble
  const difference = (word - levelWord) & 0x30
  if (difference === 0 || (difference === 0x30 && (levelWord & 0x40))) return sameLevel()
  if (difference === 0x10 && (word & 0x2000)) return tables.terrainShapes[nibble]
  return 15
}

export type CollisionGrid = {
  width: number
  height: number
  wordAt: (column: number, row: number) => number
}

// Static version of the native foot-shape check ($D09561–$D09648).
// Valid only for the loader's default bounds and a supplied post-level-check
// context. Does not simulate level transitions, movement or other actors.
export function probeMapShape(grid: CollisionGrid, x: number, y: number, context: CollisionContext,
  tables: CollisionTables) {
  if (![x, y, grid.width, grid.height].every(Number.isInteger) || grid.width < 1 || grid.height < 1)
    throw Error("Expected integer pixel coordinates and positive map dimensions")
  if (x < 14 || y < 7 || x >= grid.width * 16 - 14 || y >= grid.height * 16 - 7)
    return { pass: false, reason: "outside default map bounds" } as const
  const left = (x - 8) >> 4
  const columnProbe = ((x - 8) & 15) + 16
  let row = (y - 3) >> 4
  for (let rowProbe = ((y - 3) & 15) + 6; rowProbe >= 0; rowProbe -= 16, row++) {
    const profileAt = (column: number) => {
      const n = blockingShape(grid.wordAt(column, row), context, tables)
      if (!Number.isInteger(n) || n < 0 || n > 15) throw Error("Invalid collision shape")
      return n === 0 ? undefined : tables.profiles[n]
    }
    const a = profileAt(left)
    if (a && a.from[rowProbe] >= columnProbe) continue
    if (a && a.to[rowProbe] >= columnProbe)
      return { pass: false, reason: "left profile", cell: [left, row] } as const
    const b = profileAt(left + 1)
    if (b && b.from[rowProbe] + 16 < columnProbe && b.to[rowProbe] + 16 >= columnProbe)
      return { pass: false, reason: "right profile", cell: [left + 1, row] } as const
  }
  return { pass: true, reason: "shape check passed" } as const
}
