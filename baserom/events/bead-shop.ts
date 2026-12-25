import { answer, branch, call, clearText, end, setWord, showText, small } from "../../src/event.ts"
import { little, write } from "../../src/patch.ts"

const counter = 0x2519
const quantity = 5
const price = 75
const currency = [0x87, 0xF0, 0] // read byte at $2348
const total = [0x09, ...little(counter - 0x2258), 0x29, small(quantity) & 0x7F]
const reason = 0x2463
const close = 0xFB8074
const hide = 0xA1
const show = 0xA0

export default [
  write(0xFB801F, 0x9F, show, ...showText(0x0DF5), ...answer(true, 0x69),
    ...branch(0xFB8029, close, [0x09, 0x0E, 0x69, 0, 0x29, 0x30, 0xA2]),
    ...branch(0xFB8032, 0xFB806B, [0x8F, ...currency, 0x82, price]),
    ...branch(0xFB803A, 0xFB8060, [0x09, ...total, 0x1A, 0x29, 2, 99, 0xA0]),
    0x30, 0x40, 0x7D, ...currency, ...little(price, 3),
    0x18, ...little(counter - 0x2258), ...total, 0x9A,
    show, ...showText(0x0DF8), ...branch(0xFB805D, 0xFB8068),
    ...setWord(reason, 4), ...call(0xD2CDBE), ...branch(0xFB8068, close),
    ...setWord(reason, 3), hide, ...call(0xD2CDB3),
    hide, clearText, 0x2D, 8, 0, end),

  // Native entry points
  write(0xD6846B, ...call(0xFB801F), end),
]
