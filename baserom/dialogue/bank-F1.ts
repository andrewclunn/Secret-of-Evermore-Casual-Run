import { message } from "../../src/text.ts"

// Display ID, CPU address, capacity before NUL, text. See docs/mappings.md#dialogue.
export default [
  ...message(0x001B, 0xF16800, 19, "Found a trade good."),
]
