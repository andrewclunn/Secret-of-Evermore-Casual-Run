import assert from "node:assert/strict"
import test from "node:test"
import { readFileSync } from "node:fs"
import { digest, usa } from "../src/rom.ts"

const release = readFileSync(new URL("../Secret_of_Evermore_Casual_Run_v2.7.ips", import.meta.url))
const releaseHash = "3d5d40b48f361f9860be4911357085dae95bed1c2bea164cba239a5184209735"
const romHash = "ecff834ac29ccae7b1353a1131db8bf60c35a4ed8ab5a65e85d8478f41954433"

test("published 2.7 IPS hash and explicit 4 MiB output size", () => {
  assert.equal(digest(release), releaseHash)
  assert.equal(release.subarray(0, 5).toString("ascii"), "PATCH")
  assert.equal(release.subarray(-6, -3).toString("ascii"), "EOF")
  assert.equal(release.readUIntBE(release.length - 3, 3), usa.expanded)
})

if (process.env.SOE_ROM) test("independently applying published 2.7 IPS yields the verified ROM", () => {
  const clean = readFileSync(process.env.SOE_ROM!)
  assert.equal(digest(clean), usa.sha256)
  // Independent IPS reader; no use of the build/link/IPS writer to
  // reconstruct the expected output. Handle both literal and RLE records.
  const output = Buffer.alloc(usa.expanded)
  clean.copy(output)
  let cursor = 5
  while (release.subarray(cursor, cursor + 3).toString("ascii") !== "EOF") {
    const address = release.readUIntBE(cursor, 3)
    const size = release.readUInt16BE(cursor + 3)
    cursor += 5
    if (size) {
      assert.ok(address + size <= output.length && cursor + size <= release.length)
      release.copy(output, address, cursor, cursor + size)
      cursor += size
    } else {
      const count = release.readUInt16BE(cursor)
      assert.ok(count > 0 && address + count <= output.length && cursor + 3 <= release.length)
      output.fill(release[cursor + 2], address, address + count)
      cursor += 3
    }
  }
  assert.equal(cursor + 6, release.length)
  assert.equal(release.readUIntBE(cursor + 3, 3), output.length)
  assert.equal(digest(output), romHash)
  assert.equal(output.readUInt16LE(0xFFDC) ^ output.readUInt16LE(0xFFDE), 0xFFFF)
  assert.equal(output.reduce((sum, byte) => sum + byte, 0) & 0xFFFF, output.readUInt16LE(0xFFDE))
  assert.equal(output.readUInt8(0x398043), 7)
  assert.equal(output.readUInt16LE(0x0ED2CC), 0x6F7A)
})
