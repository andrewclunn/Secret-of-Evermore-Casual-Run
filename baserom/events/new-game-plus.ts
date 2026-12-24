import { answer, branch, call, clearText, end, globalScript, nop, setFlag, setWord, showText, when } from "../../src/event.ts"
import { write } from "../../src/patch.ts"
import { box } from "../dialogue/windows.ts"
import { reset as pyramidReset } from "../pyramid/doors.ts"

const upper = globalScript(box.upper)
const takeAnswer = [...answer(true, 0x69), clearText]
const choice = (value: 0 | 1) => [0x09, 0x0E, 0x69, 0, 0x29, 0x30 + value, 0xA2]
const finish = 0xFA81F9
const cleanup = 0xFA81FC
const askAgain = 0xFA8023
const experiment = 0xFA8400
const alternate = 0xFA8500
const timeline = 0x048C

// Preserve the gap at $22DA. The two unaligned words precede the main flag range.
export const clearedWords = [0x225D, 0x225F]
for (let ram = 0x2264; ram <= 0x22FC; ram += 2)
  if (ram !== 0x22DA) clearedWords.push(ram)

function restart(site: number, firstPass: boolean) {
  const data = [
    ...call(0xD2D723),
    ...clearedWords.flatMap(ram => setWord(ram, 0)),
    ...Array.from({ length: 8 }, (_, bit) => setFlag(0x530 + bit, false)).flat(),
    ...call(pyramidReset),
    ...[0x003E, 0x046D, 0x04CD, 0x0198, 0x029E].flatMap(id => setFlag(id, true)),
    ...setFlag(timeline, firstPass), ...setFlag(0x0411, true),
    ...setWord(0x235F, 2), ...setWord(0x2441, 2), 0xA7, 2, ...setFlag(0x041D, false),
    0x7A, 0x2D, 0x29, 0x04, 0x30, 0, 0x9A, 0xB1, // last entity + $30
    ...call(0xD2D752),
  ]
  return write(site, ...data, ...branch(site + data.length, cleanup))
}

export default [
  write(0xFA8000, ...globalScript(0x32),
    ...when([0x2D, 0x29, 0x04, 0x30, 0, 0x1A, 0x55, 0x29, 0x31, 0xA2],
      [...upper, ...showText(0x0813), clearText, ...branch(0xFA8015, finish)]),
    ...branch(0xFA8018, 0xFA81DF, [0x09, 0x85, 0x3A, 0]),
    ...branch(0xFA801E, experiment), ...nop(2)),
  write(askAgain, ...takeAnswer, ...branch(0xFA8029, finish, choice(1)),
    ...upper, ...showText(0x0819), ...takeAnswer, ...branch(0xFA803D, finish, choice(1))),
  restart(0xFA8046, true),
  write(0xFA81DF, ...upper, ...showText(0x0816), ...takeAnswer,
    ...when(choice(1).slice(1), [...upper, ...showText(0x081C), clearText])),
  write(finish, ...globalScript(0x33), end),
  write(cleanup,
    ...[0x410, 0x412, 0x413, 0x415, 0x416, 0x417, 0x419, 0x41A, 0x41B, 0x41D, 0x41E, 0x41F]
      .flatMap(id => setFlag(id, false)), ...globalScript(0x33), end),
  write(experiment, ...upper,
    ...branch(0xFA8402, 0xFA841D, [0x09, 0x85, 0x8C, 4]),
    ...showText(0x0819), ...takeAnswer, ...branch(0xFA8411, finish, choice(0)),
    ...branch(0xFA841A, alternate), ...showText(0x0816), ...branch(0xFA8420, askAgain)),
  restart(alternate, false),

  // Native entry points
  write(0xD4D12A, ...call(0xFA8000), end),
]
