import { readFileSync, writeFileSync, mkdirSync } from "node:fs"
import { build, digest, ips, link } from "./rom.ts"
import modules from "../baserom/index.ts"

const [command, path = "base.sfc"] = process.argv.slice(2)
if (!["rebuild", "verify"].includes(command)) throw Error("Use rebuild or verify [clean.sfc]")
const base = readFileSync(path)
const layout = link(modules(base))
const rom = build(base, layout)
const patch = ips(base, rom)
const stem = "Secret_of_Evermore_Casual_Run_v2.6"
console.log("ROM SHA-256", digest(rom))
if (command === "verify") {
  if (digest(rom) !== "4efb07eb3fd2a4d11bd31a6b05367d5bbdd65ddf145a14603c9752687569c447")
    throw Error("ROM differs from approved 2.6")
  if (!patch.equals(readFileSync(stem + ".ips"))) throw Error("IPS differs from release")
  console.log("Verified 2.6 ROM hash and byte-identical IPS")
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
