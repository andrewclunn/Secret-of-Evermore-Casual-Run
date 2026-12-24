import { call, skip, end, clearText, globalScript, nop } from "../../src/event.ts"
import { write } from "../../src/patch.ts"
import { box } from "../dialogue/windows.ts"

export default [
  write(0xD4CB6A, clearText, ...globalScript(box.lower), ...nop(1)),
  write(0xD4D12A, ...call(0xFA8000), end),
  write(0xD4D154, 0x39),
  write(0xD4D197, 0x39),
  write(0xD4D54A, ...call(0xFCE400), ...skip(0x005F)),
  write(0xD4D551, 0x03),
  write(0xD4DE21, ...call(0xF69200, "canonical").slice(1)),
  write(0xD4DE76, ...call(0xF69200, "canonical").slice(1)),
  write(0xD4E268, 0x56),
  write(0xD4E72D, ...call(0xF69600, "canonical")),
  write(0xD4E741, ...call(0xF69600, "canonical")),
  write(0xD4E76D, ...call(0xF69600, "canonical"), end),
  write(0xD4E790, ...call(0xF69600, "canonical")),
]
