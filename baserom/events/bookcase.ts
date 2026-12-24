import { call, end, setByte, setFlag, setWord, showText, when } from "../../src/event.ts"
import { write } from "../../src/patch.ts"

export default [
  write(0xFB8000, ...showText(0x170D), end),
  write(0xFB8005, ...setWord(0x252F, 0),
    ...[0x234F, 0x2351, 0x2352, 0x2353, 0x2354].flatMap(ram => setByte(ram, 0)), end),
  // Separate event called at $DAD42B. The two word stores overlap by one byte.
  write(0xFB807A, ...when([0x05, 0, 5, 0x94], [
    0x18, 0x9E, 0, 0x84, 0x66, 0, 0x18, 0x9F, 0, 0x84, 0xE6, 0,
    ...setFlag(0x500, true),
  ]), ...call(0xDAD899), end),

  // Native entry points
  write(0xDAD42B, ...call(0xFB807A)),
]
