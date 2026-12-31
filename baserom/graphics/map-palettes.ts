import { little, write } from "../../src/patch.ts"

// US palette-family loader at $D0D05C–$D0D080. Each family is 16
// BGR555 colors; map headers choose which family fills each CGRAM row.
export const mapPaletteBase = 0xDCC322
export function mapColorAddress(family: number, index: number) {
  if (!Number.isInteger(family) || family < 0 || mapPaletteBase + family * 32 + 31 > 0xDCFFFF ||
      !Number.isInteger(index) || index < 0 || index >= 16)
    throw Error("Invalid native map palette address")
  return mapPaletteBase + family * 32 + index * 2
}

export const jungleColor = { family: 0x92, index: 6, original: 0x08A3, replacement: 0x17A3 }
const {family, index, original, replacement} = jungleColor
const [low, high] = little(replacement)

export default [
  // Inherit the low byte when unchanged, preserving the legacy patch footprint.
  ...(low === (original & 0xFF) ? [] : [write(mapColorAddress(family, index), low)]),
  write(mapColorAddress(family, index) + 1, high),
]
