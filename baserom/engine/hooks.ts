import { op } from "../../src/cpu.ts"
import { ref } from "../symbols.ts"

export default [
  op(0xCC8658, "JML", ref.ShadowTargetEligible),
  op(0xCCC3BB, "JSL", ref.ItemDescription),
  op(0xCFB22F, "JSL", ref.VisualMapReset),
  op(0xCFC1F0, "JML", ref.ShadowDamage),
  op(0xCFCC1E, "JML", ref.VisualDispatch),
]
