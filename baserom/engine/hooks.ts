import { hook } from "../../src/cpu.ts"
import { ref } from "../symbols.ts"

// Sizes span whole US instructions. The hook fills the unused tail with NOPs.
export default [
  hook(0xCC8658, ref.ShadowTargetEligible, 6, "JML"),
  hook(0xCCC3BB, ref.ItemDescription, 11),
  hook(0xCFB22F, ref.VisualMapReset, 6),
  hook(0xCFC1F0, ref.ShadowDamage, 5, "JML"),
  hook(0xCFCC1E, ref.VisualDispatch, 6, "JML"),
]
