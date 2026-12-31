import { write } from "../../src/patch.ts"

// Disable only these original JSL instructions. The rest of the native
// menu/actor/animation code and the shared APU dispatcher stay intact.
// See docs/mappings.md#disabled-native-calls.
export const suppressed = [
  // Builds a decorative text-window frame and transfers it to the BG3 tilemap.
  { target: 0x8CB05F, effect: "window-frame overlay", sites: [0xCCAEB9] },
  // APU command $30: prepare the next effect's parameters (ARAM $0241/$0242).
  { target: 0x8C81FD, effect: "effect parameters", command: 0x30, sites: [
    0xCF8AB7, 0xCF8CB9, 0xCF8E47, 0xD088E4, 0xD08912,
  ] },
  // APU command $04: request the effect ID read from the native table.
  { target: 0x8C81FD, effect: "sound effect $3D", command: 0x04, sites: [0xCF8AC3] },
  { target: 0x8C81FD, effect: "sound effect $08", command: 0x04, sites: [0xCF8CC5, 0xCF8E53] },
  // Wrapper $8C82DC stores A at $0E4F; calls command $04 with Y = effect ID.
  { target: 0x8C82DC, effect: "sound effect $18", command: 0x04, sites: [0xCF95BD, 0xCF96A8] },
]

export default suppressed.flatMap(({ sites }) => sites.map(site => write(site, 0xEA, 0xEA, 0xEA, 0xEA)))
