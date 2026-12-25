import { call, end, setByte, setFlag, setWord } from "../../src/event.ts"
import { little, write } from "../../src/patch.ts"

// The two event bodies share most writes. Keep the word and byte stores distinct.
// See docs/mappings.md#events for the remaining flag and caller questions.
const initialFlags = [0x423, 0x428, 0x43E, 0x430, 0x028]
const clearedFlags = [
  0x472, 0x473, 0x474, 0x475, 0x476, 0x477, 0x488, 0x489,
  0x4A5, 0x4B0, 0x4CE, 0x4CF, 0x4D0,
]
const clearedWords = [0x22F8, 0x236D, 0x236F, 0x2371, 0x2373, 0x2375, 0x2377]

function initialize(address: number, alternate: boolean) {
  const pair = (ram: number) => alternate
    ? [0x18, ...little(ram - 0x2258), 0x84, 0xFF, 0xFF]
    : setWord(ram, 4)
  return write(address,
    ...initialFlags.flatMap(id => setFlag(id, true)),
    ...setWord(0x2356, 1),
    ...[0x4BB, 0x424, 0x425, 0x426].flatMap(id => setFlag(id, false)),
    ...setFlag(0x46B, !alternate),
    ...(alternate ? setWord(0x2355, 0) : setByte(0x2355, 1)),
    ...pair(0x237B), ...pair(0x237D),
    ...clearedFlags.flatMap(id => setFlag(id, false)),
    ...clearedWords.flatMap(address => setWord(address, 0)),
    end)
}

export default [
  // Called by the shared Pyramid latch reset at $FA8240.
  write(0xFC8000, ...setFlag(0x64, false), ...setWord(0x252F, 0),
    ...[0x234F, 0x2351, 0x2352, 0x2353, 0x2354].flatMap(ram => setByte(ram, 0)), end),
  initialize(0xFC801E, true),
  initialize(0xFD8000, false),

  // Native entry points
  write(0xDA879A, ...call(0xFD8000)),
]
