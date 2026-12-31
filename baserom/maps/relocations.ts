import { applyCastleEdits } from "./data/white-castle-records.ts"
import { usa } from "../../src/rom.ts"
import { worldMapObj } from "../graphics/windwalker.ts"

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
    // Preserve the recovered copy's $40-byte prefix and 3-byte suffix.
    // The active native DMA starts at the $0800-byte graphics block itself.
    copy(worldMapObj.destination - 0x40, worldMapObj.source - 0x40, worldMapObj.size + 0x43),
    copy(0xFC01AF, 0xDFAC9A, 670),
    copy(0xFC4B34, 0xDFD0CC, 1047),
    copy(0xFF30B9, 0xDCF17B, 242),
    castle,
  ]
}
