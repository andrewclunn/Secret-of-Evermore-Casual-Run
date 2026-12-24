import { applyCastleEdits } from "./data/white-castle-records.ts"
import { usa } from "../../src/rom.ts"

// Source is always the unmodified cartridge, even when other modules patch that range.
export function relocations(base: Buffer) {
  function copy(address: number, source: number, size: number) {
    const offset = source - usa.start
    if (offset < 0 || offset + size > base.length) throw Error("Invalid relocation source")
    return { address, data: Array.from(base.subarray(offset, offset + size)) }
  }
  const castle = copy(0xFF77B0, 0xDCFAD0, 34096)
  applyCastleEdits(base, castle.data)
  return [
    copy(0xF011BB, 0xDED92B, 767),
    copy(0xF07263, 0xDEF682, 35199),
    copy(0xF67FC0, 0xC56F7B, 2115),
    copy(0xFC01AF, 0xDFAC9A, 670),
    copy(0xFC4B34, 0xDFD0CC, 1047),
    copy(0xFF30B9, 0xDCF17B, 242),
    castle,
  ]
}
