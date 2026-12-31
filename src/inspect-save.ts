import { readFileSync } from "node:fs"
import { inspectSram } from "./sram.ts"

const [file] = process.argv.slice(2)
if (!file) throw Error("Use npm run save:inspect -- <raw US .srm file>")
console.log(JSON.stringify(inspectSram(readFileSync(file)), null, 2))
