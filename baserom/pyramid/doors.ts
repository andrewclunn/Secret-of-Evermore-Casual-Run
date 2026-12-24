import { write } from "../../src/patch.ts"
import { call, end, ifClear, setFlag, skip } from "../../src/event.ts"

// A released panel no longer clears its door. Map entry restores the panel visual.
const doors = [
  { release: 0xD58EED, flag: 0x0444, panel: 0xB4, init: 0xD58DB7 },
  { release: 0xD58F3A, flag: 0x0445, panel: 0xB5, init: 0xD58DD3 },
  { release: 0xD58F87, flag: 0x0446, panel: 0xB6, init: 0xD58DC5 },
  { release: 0xD58FD4, flag: 0x0447, panel: 0xB7, init: 0xD58DE1 },
]
const restore = 0xFCEB70
const reset = 0xFA8240
const originalReset = 0xFC8000

export default [
  ...doors.map(({release}) => write(release, end)),
  write(0xD5945A, ...call(restore), ...skip(0)),
  write(restore,
    ...call(0xD5900A), // native object initialization
    ...doors.flatMap(({init, flag, panel}) => [
      ...call(init), ...ifClear(flag, 6),
      0x5C, panel, 0xB1, ...skip(3), 0x5C, panel, 0xB0,
    ]),
    0x18, 0x67, 0x01, 0xB0, end), // original $23BF clear

  // Both timeline choices must start with fresh latches.
  write(0xFA81A2, ...call(reset)),
  write(0xFA865C, ...call(reset)),
  write(reset, ...call(originalReset), ...doors.flatMap(d => setFlag(d.flag, false)), end),
]
