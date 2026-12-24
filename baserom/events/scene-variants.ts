import { call, clearText, delay, end, globalScript, setFlag, setWord, showText, when } from "../../src/event.ts"
import { little, write } from "../../src/patch.ts"
import { box, openBox } from "../dialogue/windows.ts"

const upper = globalScript(box.upper)
const lower = globalScript(box.lower)
const timeline = [0x85, ...little(0x048C)]
const graboid = [...delay(2), ...lower, ...showText(0x21E4), clearText]
const lostWeapon = [
  ...setWord(0x2441, 2), ...graboid, ...globalScript(box.center), ...showText(0x220B), clearText,
  ...[0x415, 0x419].flatMap(id => setFlag(id, false)),
]
const finish = [...setFlag(0x4E0, false), 0xC1, end]
const notice = (id: number) => [0x47, 1, 3, 20, 26, 2, 0x50, 1, ...little(id), end]

export default [
  write(0xF7E000, ...when(timeline, lower, upper), ...showText(0x1F62), end),
  write(0xF7E040, ...when(timeline, upper, lower), ...showText(0x1F65), end),
  write(0xF7E080, ...when(timeline, [end]), 0x5A, ...openBox(0x92, 2, 26, 7), ...showText(0x2055), end),
  write(0xF7E100, ...delay(90), 0x75, 0xD0, ...when(timeline, graboid, lostWeapon), ...finish),
  write(0xF7F400, ...delay(90), 0x75, 0xD0, ...lostWeapon, ...finish),
  write(0xF7E500, 0x18, ...little(0x2449 - 0x2258), 0xE3, ...call(0xF69000, "canonical"), end),
  write(0xF7F440, ...notice(0x16C8)),
  write(0xF7F460, ...notice(0x16CB)),
  write(0xF7F480, ...upper, ...when([0x85, ...little(0x4F)], [...call(0xDA9620), end]),
    ...call(0xDA9624), end),
]
