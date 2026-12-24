import { little, write } from "./patch.ts"

// Uncompressed SoE 16×16 tile. Each quadrant stores bitplanes 0/1 then 2/3.
export function tile(id: number, address: number, rows: string[]) {
  if (!Number.isInteger(id) || id < 0 || id * 3 + 3 > 0x10000) throw Error("Invalid tile index")
  const data = bitplanes(rows)
  return [write(0xEE0000 + id * 3, ...little(address, 3)), write(address, 63, ...data)]
}

// Portrait DMA consumes the four 8×8 quadrants directly, without a tile header.
export function bitplanes(rows: string[]) {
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
  return data
}

// Sprite blocks use a different encoding from map tiles. A set mask bit
// omits a zero word. Bits run from least to most significant in each group.
export function packSprite(rows: string[], capacity: number) {
  const raw = bitplanes(rows)
  const data: number[] = []
  for (let i = 0; i < raw.length; i += 16) {
    const mask = data.length
    data.push(0)
    for (let bit = 0; bit < 8; bit++) {
      const offset = i + 2 * bit
      if (raw[offset] || raw[offset + 1]) data.push(raw[offset], raw[offset + 1])
      else data[mask] |= 1 << bit
    }
  }
  if (!Number.isInteger(capacity) || data.length > capacity)
    throw Error(`Compressed sprite needs ${data.length} bytes in a ${capacity}-byte slot`)
  return data
}
