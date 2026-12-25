import { hex, write } from "../../src/patch.ts"

// The two US sequences are $42 bytes apart. Keep byte +2 in the base ROM.
// The runtime format of these writes is still unknown. See docs/mappings.md#unresolved.
function pair(site: number) {
  return [
    write(site, ...hex("43 35")),
    write(site + 3, ...hex("30 00 C0 DB 8E 0F 00 00 00 00")),
  ]
}

export default [
  ...pair(0xC105E9),
  ...pair(0xC1062B),
  write(0xC183DA, ...hex("2F 51 EA")),
  // $08A3 becomes $17A3, consistent with a palette edit. Consumer unconfirmed.
  write(0xDCD56F, 0x17),
]
