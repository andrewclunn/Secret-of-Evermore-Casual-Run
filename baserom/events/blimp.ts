import { write } from "../../src/patch.ts"

const blimpTheme = 0x06
export default [
  write(0xD5B249, blimpTheme), // offer after Revive
  write(0xD5BA80, blimpTheme), // offer after Crush
]
