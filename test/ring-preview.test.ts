import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import modules from "../baserom/index.ts"
import details from "../baserom/menu/ring-details.ts"
import { build, link, digest } from "../src/rom.ts"

test("preview geometry fits the native ring tile buffer", () => {
  const word = (site: number) => Buffer.from(details.find(p => p.address === site)!.data).readUInt16LE()
  const width = word(0xcea16a), height = word(0xcea170)
  assert.equal(word(0xcea176), height * 8)
  assert.ok(width * height * 16 <= 0x500)
  assert.equal(word(0xcea15e) * 2 + width, 32)
  link([{name: "preview", patches: details}])
})

test("preview hooks replace native text calls only and occupy zero-filled expansion space", {skip: !process.env.SOE_ROM}, () => {
  const base = readFileSync(process.env.SOE_ROM!)
  const regular = build(base, link(modules(base)))
  assert.equal(digest(regular), "ecff834ac29ccae7b1353a1131db8bf60c35a4ed8ab5a65e85d8478f41954433")
  for (const patch of details) {
    const offset = patch.address - 0xc00000
    if (patch.address >= 0xf57000) assert.ok(regular.subarray(offset, offset + patch.data.length).every(b => b === 0))
    else if (patch.data[0] === 0x22) assert.equal(regular.subarray(offset, offset + 4).toString("hex"), "22039e8c")
    else assert.equal(regular[offset - 1], 0xa9)
  }
  assert.notEqual(digest(build(base, link([...modules(base), {name:"menu/ring-details", patches: details}]))), digest(regular))
})
