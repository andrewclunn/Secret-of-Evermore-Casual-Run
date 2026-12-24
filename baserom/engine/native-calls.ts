import { write } from "../../src/patch.ts"

// Group the disabled calls by their original long destination.
// Their exact side effects still need a trace in the US engine.
export const suppressed = [
  // Checks bit 0 of $2A,Y, then writes tile words through $2180.
  { target: 0x8CB05F, sites: [0xCCAEB9] },
  // Waits on $2142, then sends Y and A through $2140 and $2142.
  { target: 0x8C81FD, sites: [
    0xCF8AB7, 0xCF8AC3, 0xCF8CB9, 0xCF8CC5, 0xCF8E47, 0xCF8E53, 0xD088E4, 0xD08912,
  ] },
  // Saves A at $0E4F and forwards it in Y to the previous routine with A = 4.
  { target: 0x8C82DC, sites: [0xCF95BD, 0xCF96A8] },
]

export default [
  ...suppressed.flatMap(({ sites }) => sites.map(site => write(site, 0xEA, 0xEA, 0xEA, 0xEA))),
]
