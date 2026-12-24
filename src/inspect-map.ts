import { readFileSync } from "node:fs"
import { digest, usa } from "./rom.ts"
import { castleRecords } from "../baserom/maps/data/white-castle-records.ts"
import * as market from "../baserom/maps/market.ts"
import * as pyramid from "../baserom/maps/pyramid.ts"
import * as castle from "../baserom/maps/white-castle.ts"
import { matches, type Trigger } from "./maps.ts"

const maps = new Map([["market", market], ["pyramid", pyramid], ["white-castle", castle]])
const [key, sx, sy, file] = process.argv.slice(2)
const map = maps.get(key)
const x = Number(sx)
const y = Number(sy)
if (!map || !Number.isInteger(x) || !Number.isInteger(y) || map.grid.rows[y]?.[x] === undefined)
  throw Error("Use npm run map -- <market|pyramid|white-castle> <tile X> <tile Y> within the map")

const { grid, steps, actions } = map
const id = grid.rows[y][x]
const size = grid.width * grid.height * 2
const hex = (n: number) => "$" + n.toString(16).toUpperCase().padStart(4, "0")
const source = grid.address + 5 + (y * grid.width + x) * 2
const uses = grid.rows.reduce((n, row) => n + row.filter(v => v === id).length, 0)
console.log(`${key} (${x}, ${y}) of ${grid.width} × ${grid.height}`)
console.log(`Cell ${hex(source)} → record ${id}, loaded at ${hex(0x7F0000 + size + id * 8)}`)
console.log(`${uses} cells reference this record`)
if (typeof grid.tiles === "number") {
  if (file) {
    const base = readFileSync(file)
    if (digest(base) !== usa.sha256) throw Error("Expected clean unheadered US ROM")
    const { words } = castleRecords(base)
    const triple = [0, 2, 4].map(offset => words.readUInt16LE(id * 6 + offset))
    console.log("Record in $FF77B3 contains", triple.map(hex).join(" "))
  } else {
    console.log("Append the clean US ROM path to inspect the compressed record")
  }
} else {
  const address = grid.address + 5 + size + 3 + 5 + id * 6
  console.log(`Record ${hex(address)} contains ${grid.tiles[id].map(hex).join(" ")}`)
}

function describe(kind: string, list: Trigger[]) {
  const ids = matches(grid, list, x, y).map(hex)
  console.log(kind, ids.join(", ") || "none")
}
console.log("Trigger probe X/Y", x + grid.originX, y + grid.originY)
describe("Step scripts", steps)
describe("Action scripts", actions)
