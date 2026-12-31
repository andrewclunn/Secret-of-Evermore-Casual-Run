import { answer, call, clearText, delay, end, globalScript, nop, pointer, setFlag, setWord, showText, when } from "../../src/event.ts"
import { nativeSave } from "../../src/sram.ts"
import { little, write } from "../../src/patch.ts"
import { box } from "../dialogue/windows.ts"

const save = globalScript(nativeSave.saveGlobalScript)
const leave = globalScript(0x33)
const mudPepper = globalScript(box.style86)
const beetle = globalScript(box.style87)
const yes = (offset: number) => [0x09, ...little(offset), 0x94] // first answer is zero
const prompt = (display: number) => [...showText(display), ...answer(false, 0x2FB)]
const offer = (display: number) => [
  ...prompt(display), ...when(yes(0x2FB), [clearText, ...save], [clearText]),
]
const fade = [...delay(60), 0x18, 0xD7, 1, 0x82, 0x80]
const boy = 0xD0
const dog = 0xD1
const host = [0x88, 3, 2]
const dogPresent = [0x0A, 1, 0, 0x94] // temporary bit 1 clear
const heal = (actor: number) => [0x95, actor, 0x84, ...little(999)]

function rest() {
  return [
    clearText,
    0x6C, boy, 88, 100, ...when(dogPresent, [0x6C, dog, 82, 106]),
    0x6C, ...host, 78, 95,
    0x2E, boy, 0x6E, boy, 88, 100, ...delay(16), 0x76, boy, 0x3A, 0x78, boy, 0x28, 0, 0xB4,
    ...when(dogPresent, [
      0x2E, dog, 0x6E, dog, 82, 106, ...delay(16), 0x75, dog, ...delay(8),
      0x76, dog, ...delay(8), 0x78, dog, 0x3A, 0, 0xB4,
    ]),
    ...globalScript(0), 0x33, 0x50, ...globalScript(1), ...delay(16), ...call(0xD2D89B),
    0x2E, ...host, 0x75, ...host, 0x3A, 0xAA, ...heal(boy), ...heal(dog), ...delay(300),
    ...globalScript(0), 0x33, 0x0C, ...globalScript(1), ...call(0xD2D8C2),
    0x77, ...host, ...delay(16), 0x78, boy, 0x2A, 0, 0xB0, ...delay(32),
    ...when(dogPresent, [0x78, dog, 0x3E, 0, 0xB2]),
    ...mudPepper, ...showText(0x09ED), ...when(dogPresent, [0x78, dog, 0, 0x80, 0xB0, 0xBF]),
  ]
}

export default [
  write(0xF69000, ...prompt(0x1C32), ...when(yes(0x2FB), save), clearText, 0x80, 0x2B, 0xD2,
    0x18, 0xD7, 1, 0x82, 32, 0x18, 0xBB, 1, 0x82, 104, 0x18, 0xBD, 1, 0x82, 56,
    0x2B, 0xD2, ...fade, end),
  // Declining the rest still reaches the save prompt.
  write(0xF69200, ...showText(0x09EA), ...answer(false, 0x2F9), ...when(yes(0x2F9), rest()),
    ...setWord(nativeSave.saveSpotRam, 1), ...offer(0x1C35), end),
  write(0xF69300, ...mudPepper, ...offer(0x1C35), ...leave, end),
  write(0xF69400, ...offer(0x1C38), 0x5B, 0xC1, 0x2B, 0x8D, 0x27, 0, 0x18, 0xD3, 1, 0xCF, ...fade, end),
  write(0xF69480, ...offer(0x1C38), ...leave, end),
  write(0xF694C0, ...prompt(0x1C3E),
    ...when(yes(0x2FB), [clearText, ...save, ...globalScript(box.rightPanel), ...showText(0x1C41)]),
    clearText, 0x5B, 0xC1, end),
  write(0xF69500,
    ...when([0x05, 0x65, 0, 0x29, 0x05, 0x9B, 4, 0xA7], setFlag(0x50D, true), [end]),
    0xC0, ...[0xB0, 0xB1, 0xB2, 0xB3].flatMap(i => [0x5C, i, 0x82, 126]),
    ...delay(120), 0x5A, 0x18, 0xF1, 1, 0xEB, ...globalScript(box.rightPanel), ...offer(0x1C4A),
    ...call(0xDBE102), end),
  write(0xF69600, ...beetle, ...prompt(0x1C4D),
    ...when(yes(0x2FB), [clearText, ...save, ...beetle, ...showText(0x1C50)],
      [clearText, ...beetle, ...showText(0x1C53)]), clearText, ...leave, end),
  write(0xF7E600, ...offer(0x2FEB), ...leave, end),

  // Native entry points
  write(0xD28294 + 0x0B91, ...pointer(0xF69500, "canonical")), // $D28E25 in the script directory
  write(0xD4DE20, ...call(0xF69200, "canonical")),
  write(0xD4DE75, ...call(0xF69200, "canonical")),
  write(0xD4E72D, ...call(0xF69600, "canonical")),
  write(0xD4E741, ...call(0xF69600, "canonical")),
  write(0xD4E76D, ...call(0xF69600, "canonical"), end),
  write(0xD4E790, ...call(0xF69600, "canonical")),
  write(0xD5B22D, ...call(0xF69300, "canonical")),
  write(0xD5B254, ...call(0xF69300, "canonical")),
  write(0xD5B26A, ...call(0xF69300, "canonical")),
  write(0xD8B44C, ...call(0xF7E600), end, ...nop(1)),
  write(0xDB9A31, ...call(0xF694C0, "canonical"), end),
  write(0xDBCEFE, ...call(0xF69400, "canonical")),
  write(0xDBCF0E, ...call(0xF69400, "canonical"), end),
  write(0xDBCF61, ...call(0xF69480, "canonical"), end),
]
