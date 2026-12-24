import { byteEquals, call, end, pointer, setFlag, when } from "../../src/event.ts"
import { write } from "../../src/patch.ts"

// These triggers check the script entity, unlike the stairs which check global selection.
const boyEntity = [0x2E, 0x29, 0x50, 0xA2]
const requiredState = byteEquals(0x235F, 12)
const movement = [0x78, 0xD2, 0x08, 0x80, 0xB0]
const sound = [0x30, 0x58]
const reunite = [
  ...setFlag(0x45E, true), ...setFlag(0x462, false),
  ...setFlag(0x469, false), ...setFlag(0x46A, false), 0xBF,
]

function trigger(id: number, address: number, flag: number, native: number, extra = movement) {
  const body = [...setFlag(flag, true), ...extra, ...sound, ...call(native)]
  return [
    write(0xD28294 + id, ...pointer(address)),
    write(address, ...when(boyEntity, when(requiredState, body)), end),
  ]
}

export default [
  write(0xF7F150, ...when([0x85, 0x48, 0], setFlag(0x46A, true)), ...setFlag(0x48, false), end),
  ...trigger(0x0E37, 0xF7F1C0, 0x451, 0xD58E0B, []),
  ...trigger(0x0E3A, 0xF7F160, 0x44F, 0xD58DEF),
  ...trigger(0x0E3D, 0xF7F180, 0x450, 0xD58DFD),
  ...trigger(0x0E40, 0xF7F1A0, 0x453, 0xD58E27),
  ...trigger(0x0E43, 0xF7F1DB, 0x452, 0xD58E19, [...reunite, ...movement]),
  ...trigger(0x0EA0, 0xF7F20C, 0x455, 0xD5982E),

  // Native entry points
  write(0xD594A3, ...call(0xF7F150)),
]
