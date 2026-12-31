import { readFileSync } from "node:fs"
import { digest, usa } from "./rom.ts"
import { castleRecords } from "../baserom/maps/data/white-castle-records.ts"
import * as market from "../baserom/maps/market.ts"
import * as pyramid from "../baserom/maps/pyramid.ts"
import * as castle from "../baserom/maps/white-castle.ts"
import { probeMapShape, readCollisionTables } from "./collision.ts"
import { selectSpriteDepth } from "./sprite-depth.ts"
import { decodeMapRecord, matches, type MapRecordWords, type Trigger } from "./maps.ts"

const maps = new Map([["market", market], ["pyramid", pyramid], ["white-castle", castle]])
const [key, sx, sy, file, ...probe] = process.argv.slice(2)
const map = maps.get(key)
const x = Number(sx)
const y = Number(sy)
if (!map || !Number.isInteger(x) || !Number.isInteger(y) || map.grid.rows[y]?.[x] === undefined)
  throw Error("Use npm run map -- <market|pyramid|white-castle> <tile X> <tile Y> within the map")

const base = file ? readFileSync(file) : undefined
if (base && digest(base) !== usa.sha256) throw Error("Expected clean unheadered US ROM")
if (probe.length && (!base || probe.length !== 5 || probe[0] !== "--probe"))
  throw Error("Use <clean US ROM> --probe <in-cell X 0–15> <in-cell Y 0–15> <actor WRAM offset> <post-level-check word>")

const { grid, steps, actions } = map
const id = grid.rows[y][x]
const size = grid.width * grid.height * 2
const hex = (n: number) => "$" + n.toString(16).toUpperCase().padStart(4, "0")
const source = grid.address + 5 + (y * grid.width + x) * 2
const uses = grid.rows.reduce((n, row) => n + row.filter(v => v === id).length, 0)
console.log(`${key} (${x}, ${y}) of ${grid.width} × ${grid.height}`)
console.log(`Cell ${hex(source)} → record ${id}, loaded at ${hex(0x7F0000 + size + id * 8)}`)
console.log(`${uses} cells reference this record`)
let record: MapRecordWords | undefined
const compressed = typeof grid.tiles === "number" && base ? castleRecords(base).words : undefined
function recordAt(id: number): MapRecordWords {
  if (typeof grid.tiles !== "number") return grid.tiles[id]
  if (!compressed) throw Error("Append a clean US ROM to decode the compressed records")
  return [compressed.readUInt16LE(id * 6), compressed.readUInt16LE(id * 6 + 2), compressed.readUInt16LE(id * 6 + 4)]
}
if (typeof grid.tiles === "number") {
  if (compressed) {
    record = recordAt(id)
    console.log("Record in $FF77B3 contains", record.map(hex).join(" "))
  } else {
    console.log("Append the clean US ROM path to inspect the compressed record")
  }
} else {
  const address = grid.address + 5 + size + 3 + 5 + id * 6
  record = recordAt(id)
  console.log(`Record ${hex(address)} contains ${record.map(hex).join(" ")}`)
}

if (record) {
  const { bg1, bg2, collision } = decodeMapRecord(record)
  for (const [layer, entry] of [["BG1", bg1], ["BG2", bg2]] as const) {
    console.log(`${layer}: tile ${hex(entry.tile)}, palette ${entry.palette}, priority ${Number(entry.priority)}, H flip ${Number(entry.hFlip)}, V flip ${Number(entry.vFlip)}`)
  }
  console.log(`Collision: ${hex(collision.raw)} (shape/motion nibble ${collision.lowNibble}; actor/context dependent)`)
  console.log(`  level ${collision.level}, level-free ${collision.levelFree}, actor group ${collision.actorGroup} (shape restriction: ${collision.actorRestriction})`)
  console.log(`  priority flag ${collision.priorityFlag}, terrain motion ${collision.terrainMotion}, step ${collision.stepTrigger}, action ${collision.actionTrigger}, unknown bits ${hex(collision.unknownBits)}`)
  const depth = Array.from({length: 4}, (_, level) => {
    const mask = selectSpriteDepth(collision.raw, level << 4)
    return `level ${level}: ${mask === null ? "hidden" : hex(mask)}`
  })
  console.log("  Ordinary sprite mask/base (assuming this cached cell, no actor override): " + depth.join("; "))
}

function describe(kind: string, list: Trigger[]) {
  const ids = matches(grid, list, x, y).map(hex)
  console.log(kind, ids.join(", ") || "none")
}
console.log("Trigger probe X/Y", x + grid.originX, y + grid.originY)
describe("Step scripts", steps)
describe("Action scripts", actions)

if (probe.length && base) {
  const [dx, dy, actor, levelWord] = probe.slice(1).map(Number)
  if (![dx, dy].every(v => Number.isInteger(v) && v >= 0 && v < 16) ||
      ![actor, levelWord].every(v => Number.isInteger(v) && v >= 0 && v <= 0xFFFF))
    throw Error("Invalid probe coordinates, actor offset or level word")
  const px = x * 16 + dx, py = y * 16 + dy
  const result = probeMapShape({width: grid.width, height: grid.height,
    wordAt: (column, row) => recordAt(grid.rows[row][column])[2]},
    px, py, {actor, levelWord}, readCollisionTables(base))
  console.log(`Static foot probe (${px}, ${py}), actor ${hex(actor)}, DP $44 = ${hex(levelWord)}: ${result.reason}`)
  if (result.cell) console.log(`Blocking cell: (${result.cell.join(", ")})`)
  console.log("Shape check only; excludes runtime stamps, level transitions, other actors and scripted movement.")
}
