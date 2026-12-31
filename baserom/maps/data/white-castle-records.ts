import { packSmall, unpack } from "../../../src/mode3.ts"
import { little } from "../../../src/patch.ts"
import { usa } from "../../../src/rom.ts"

import type { MapRecordWords } from "../../../src/maps.ts"

type Changes = Map<number, MapRecordWords>
export const recordCount = 336
const changes: Changes = new Map([
  // [record ID, [BG1 tilemap word, BG2 tilemap word, collision word]]
  // [0, [0x2C2E, 0xA800, 0xA800]], // unchanged example
])

export function castleRecords(base: Buffer, edits = changes) {
  const offset = 0xDCFAD3 - usa.start
  const original = base.subarray(offset, offset + 0x485)
  const words = unpack(original)
  if (words.length !== recordCount * 6) throw Error("Unexpected White Castle record count")
  const before = Buffer.from(words)
  for (const [id, triple] of edits) {
    if (!Number.isInteger(id) || id < 0 || id >= recordCount || triple.length !== 3)
      throw Error("Invalid White Castle record")
    words.set(triple.flatMap(value => little(value)), id * 6)
  }
  return { words, block: words.equals(before) ? original : packSmall(words, original.length) }
}

export function applyCastleEdits(base: Buffer, tail: number[]) {
  if (changes.size) {
    const { block } = castleRecords(base)
    // Three separator bytes precede the resource in the relocated tail.
    tail.splice(3, block.length, ...block)
  }
}
