import { line } from "../../src/patch.ts"

export default [
  line(0xFD0000, 134, "\x96Thanks for fighting off the creatures outside our village.\x86Please take this Magic Gourd. They say it can bring your shadow to life!\x86\x00"),
  line(0xFD0100, 173, "\x96That Magic Gourd lets your shadow fight alongside you.\x86When your portrait has a blue outline, press START on Controller 3 to summon it.\x86Press START again to send it away.\x86\x00"),
]
