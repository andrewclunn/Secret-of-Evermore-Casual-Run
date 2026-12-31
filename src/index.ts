import { readFileSync, writeFileSync, mkdirSync } from "node:fs"
import { build, digest, ips, link } from "./rom.ts"
import modules from "../baserom/index.ts"
import ringDetails from "../baserom/menu/ring-details.ts"

const [command, path = "base.sfc"] = process.argv.slice(2)
if (!["rebuild", "verify", "ring-preview"].includes(command)) throw Error("Use rebuild, verify or ring-preview [clean.sfc]")
const base = readFileSync(path)
const source = modules(base)
if (command === "ring-preview") source.push({name: "menu/ring-details", patches: ringDetails})
const layout = link(source)
const rom = build(base, layout)
const patch = ips(base, rom)
const stem = command === "ring-preview" ? "SoE-Casual-Run-2.8-Ring-Preview-01" : "Secret_of_Evermore_Casual_Run_v2.7"
console.log("ROM SHA-256", digest(rom))
if (command === "verify") {
  // Release 2.7 is approved Test D plus the native Skelesnail name fix.
  if (digest(rom) !== "ecff834ac29ccae7b1353a1131db8bf60c35a4ed8ab5a65e85d8478f41954433")
    throw Error("ROM differs from the verified 2.7 release baseline")
  if (digest(patch) !== "3d5d40b48f361f9860be4911357085dae95bed1c2bea164cba239a5184209735")
    throw Error("IPS differs from the verified 2.7 release baseline")
  console.log("Verified 2.7 ROM and IPS hashes")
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
