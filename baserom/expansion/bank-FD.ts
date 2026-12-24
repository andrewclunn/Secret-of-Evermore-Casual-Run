import { end, setByte, setFlag, setWord } from "../../src/event.ts"
import { write } from "../../src/patch.ts"

// $FD8000 uses the native event format. Preserve execution order, including
// overlapping byte/word state. Caller and flag meanings need tracing (docs/mappings.md).
const initialFlags = [0x423, 0x428, 0x43E, 0x430, 0x028]
const clearedFlags = [
  0x472, 0x473, 0x474, 0x475, 0x476, 0x477, 0x488, 0x489,
  0x4A5, 0x4B0, 0x4CE, 0x4CF, 0x4D0,
]
const clearedWords = [0x22F8, 0x236D, 0x236F, 0x2371, 0x2373, 0x2375, 0x2377]

export default [
  write(0xFD8000,
    ...initialFlags.flatMap(id => setFlag(id, true)),
    ...setWord(0x2356, 1),
    ...[0x4BB, 0x424, 0x425, 0x426].flatMap(id => setFlag(id, false)),
    ...setFlag(0x46B, true),
    ...setByte(0x2355, 1),
    ...setWord(0x237B, 4), ...setWord(0x237D, 4),
    ...clearedFlags.flatMap(id => setFlag(id, false)),
    ...clearedWords.flatMap(address => setWord(address, 0)),
    end),
]
