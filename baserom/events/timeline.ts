import { call, end, setByte, setFlag, setWord } from "../../src/event.ts"
import { little, write } from "../../src/patch.ts"

// Named flags follow the native labels in SoEScriptDumper; unknown flags stay numeric.
// See docs/mappings.md#timeline-initialization for the flag-to-WRAM translation.
const flags = {
  windwalkerUnlocked: 0x423, verminatorDefeated: 0x428, camelliaCallBeads: 0x028,
  gaveAwayGauge: 0x424, gaveAwayWheel: 0x425, gaveAwayDiamondEyes: 0x426,
  windwalkerLanding: 0x46B, storageRoomLight: 0x475, inCredits: 0x4D0,
  queensKey: 0x064,
}
// The two event bodies share most writes. Preserve their exact order and widths.
const initialFlags = [flags.windwalkerUnlocked, flags.verminatorDefeated, 0x43E, 0x430, flags.camelliaCallBeads]
const clearedFlags = [
  0x472, 0x473, 0x474, flags.storageRoomLight, 0x476, 0x477, 0x488, 0x489,
  0x4A5, 0x4B0, 0x4CE, 0x4CF, flags.inCredits,
]
const clearedWords = [0x22F8, 0x236D, 0x236F, 0x2371, 0x2373, 0x2375, 0x2377]

function initialize(address: number, alternate: boolean) {
  const pair = (ram: number) => alternate
    ? [0x18, ...little(ram - 0x2258), 0x84, 0xFF, 0xFF]
    : setWord(ram, 4)
  return write(address,
    ...initialFlags.flatMap(id => setFlag(id, true)),
    ...setWord(0x2356, 1),
    ...[0x4BB, flags.gaveAwayGauge, flags.gaveAwayWheel, flags.gaveAwayDiamondEyes].flatMap(id => setFlag(id, false)),
    ...setFlag(flags.windwalkerLanding, !alternate),
    ...(alternate ? setWord(0x2355, 0) : setByte(0x2355, 1)),
    ...pair(0x237B), ...pair(0x237D),
    ...clearedFlags.flatMap(id => setFlag(id, false)),
    ...clearedWords.flatMap(address => setWord(address, 0)),
    end)
}

export default [
  // Called by the shared Pyramid latch reset at $FA8240.
  write(0xFC8000, ...setFlag(flags.queensKey, false), ...setWord(0x252F, 0),
    ...[0x234F, 0x2351, 0x2352, 0x2353, 0x2354].flatMap(ram => setByte(ram, 0)), end),
  // No direct event call to the alternate body has been found.
  initialize(0xFC801E, true),
  // Called explicitly at $DA879A.
  initialize(0xFD8000, false),

  // Native entry points
  write(0xDA879A, ...call(0xFD8000)),
]
