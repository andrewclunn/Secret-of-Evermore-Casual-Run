import { write } from "../../src/patch.ts"

// Second boot upload: $CC801F–$CC8033 passes $81:80DC to $CC810E.
// The length/destination header precedes the SPC700 image.
export const spcDriver = { rom: 0xC180E0, aram: 0x0700, size: 0x17E0 }

export function spcAddress(aram: number) {
  if (!Number.isInteger(aram) || aram < spcDriver.aram || aram >= spcDriver.aram + spcDriver.size)
    throw Error("ARAM address outside the uploaded driver")
  return spcDriver.rom + aram - spcDriver.aram
}

// Skip from the ENVX comparison to the voice-volume update. The third
// legacy byte is unreachable after BRA, not an SPC700 NOP. Retain it.
export const envelopeBypass = { site: 0x09FA, resume: 0x0A4D }
const {site, resume} = envelopeBypass

export default [
  write(spcAddress(site), 0x2F, resume - site - 2, 0xEA),
]
