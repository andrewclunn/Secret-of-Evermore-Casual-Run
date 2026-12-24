import { little, write } from "./patch.ts"

// US directory and trigger layout: docs/mappings.md#maps.
// Coordinates are inclusive tile bounds in the ROM's Y, X order.
export type Trigger = [y1: number, x1: number, y2: number, x2: number, script: number]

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
