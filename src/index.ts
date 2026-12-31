import { readFileSync, writeFileSync, mkdirSync } from "node:fs"
import { build, digest, ips, link } from "./rom.ts"
import modules from "../baserom/index.ts"

const [command, path = "base.sfc"] = process.argv.slice(2)
if (!["rebuild", "verify"].includes(command)) throw Error("Use rebuild or verify [clean.sfc]")
const base = readFileSync(path)
const layout = link(modules(base))
const rom = build(base, layout)
const patch = ips(base, rom)
const stem = "Secret_of_Evermore_Casual_Run_v2.6.1-dev"
console.log("ROM SHA-256", digest(rom))
if (command === "verify") {
  // Test D was manually approved for issue #7; the published 2.6 patch stays historical.
  if (digest(rom) !== "6ed74b0ce7c78eae1f81679d4963f0a4f7d3709a887dfc72a56a6f125c892abf")
    throw Error("ROM differs from approved issue #7 Test D")
  if (digest(patch) !== "9d3cad522cd12f88e93e77b045a3cb4733682c3afedd0b5e79a38b1a9a97918f")
    throw Error("IPS differs from the verified development baseline")
  console.log("Verified development ROM and IPS hashes (issue #7 Test D)")
} else {
  mkdirSync("artifacts", { recursive: true })
  const out = "artifacts/" + stem
  writeFileSync(out + ".sfc", rom)
  writeFileSync(out + ".ips", patch)
  const map = layout.map(({address, offset, name, data}) =>
    [address.toString(16), offset.toString(16), data.length, name].join("\t"))
  writeFileSync(out + ".tsv", ["CPU hex\tPC hex\tBytes\tModule", ...map, ""].join("\n"))
  console.log("Built ROM, IPS and address map in artifacts/")
}
