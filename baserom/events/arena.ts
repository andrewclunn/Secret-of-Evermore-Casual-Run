import { table } from "../../src/text.ts"
import { line, write } from "../../src/patch.ts"
import { call, end, ifClear, skip } from "../../src/event.ts"

const interruption = 0xFCE600
const ngPlus = 0x048C
const pageEnd = 0x55
const speaker = (theme: number) => [0xA3, theme]
const cecil = 0x16
const announcer = 0x13
const dialogue = (id: number) => [0x51, id & 255, id >>> 8]
const audience = [pageEnd, ...speaker(cecil), ...dialogue(0x2FD1), pageEnd, ...speaker(announcer)]

export default [
  write(0xD9DC98, ...call(interruption), ...skip(0)),
  write(interruption, ...dialogue(0x1CAD), ...ifClear(ngPlus, audience.length),
    ...audience, 0x75, 0x88, 0xF5, 0x01, end), // resume original animation
  write(0xF34020, end), // truncate only the NG+ announcer page
  table(0x2FD1, 0xFD0240), // text slot $2FD1 -> $FD0240
  line(0xFD0240, 35, "\x96But all you'll need is the edge!\x86\x00"),
]
