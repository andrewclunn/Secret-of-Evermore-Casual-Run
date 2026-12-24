import { little, write } from "./patch.ts"

// Uncompressed SoE 16×16 tile. Each quadrant stores bitplanes 0/1 then 2/3.
export function tile(id: number, address: number, rows: string[]) {
  if (!Number.isInteger(id) || id < 0 || id * 3 + 3 > 0x10000) throw Error("Invalid tile index")
  if (rows.length !== 16 || rows.some(row => !/^[0-9a-f]{16}$/i.test(row)))
    throw Error("Expected 16 rows of 16 hexadecimal palette indices")
  const data = new Uint8Array(128)
  rows.forEach((row, y) => {
    for (let x = 0; x < 16; x++) {
      const color = parseInt(row[x], 16)
      const quadrant = (y >> 3) * 2 + (x >> 3)
      const offset = quadrant * 32 + (y & 7) * 2
      for (let plane = 0; plane < 4; plane++) {
        const byte = offset + (plane >> 1) * 16 + (plane & 1)
        data[byte] |= ((color >> plane) & 1) << (7 - (x & 7))
      }
    }
  })
  return [write(0xEE0000 + id * 3, ...little(address, 3)), write(address, 63, ...data)]
}
