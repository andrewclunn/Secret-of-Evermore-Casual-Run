import { message } from "../../src/text.ts"

// Display ID, CPU address, capacity before NUL, text. See docs/mappings.md#dialogue.
export default [
  ...message(0x08A6, 0xFD0000, 133, "\x96Thanks for fighting off the creatures outside our village.\x86Please take this Magic Gourd. They say it can bring your shadow to life!\x86"),
  ...message(0x08A9, 0xFD0100, 172, "\x96That Magic Gourd lets your shadow fight alongside you.\x86When your portrait has a blue outline, press START on Controller 3 to summon it.\x86Press START again to send it away.\x86"),
]
