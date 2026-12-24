import { write } from "../../src/patch.ts"
import { op } from "../../src/cpu.ts"

// Group the disabled calls by their original long destination.
// Their exact side effects still need a trace in the US engine.
export const suppressed = [
  { target: 0x8CB05F, sites: [0xCCAEB9] },
  { target: 0x8C81FD, sites: [
    0xCF8AB7, 0xCF8AC3, 0xCF8CB9, 0xCF8CC5, 0xCF8E47, 0xCF8E53, 0xD088E4, 0xD08912,
  ] },
  { target: 0x8C82DC, sites: [0xCF95BD, 0xCF96A8] },
]

export default [
  ...suppressed.flatMap(({ sites }) => sites.map(site => write(site, 0xEA, 0xEA, 0xEA, 0xEA))),
  op(0xD1CD94, "BEQ", 0xD1CDC6),
]
