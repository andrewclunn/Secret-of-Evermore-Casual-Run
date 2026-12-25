import { clearText, showText, globalScript, nop } from "../../src/event.ts"
import { write } from "../../src/patch.ts"
import { box } from "../dialogue/windows.ts"

// A missing preset reuses the current window. Some sites leave it open
// for the following message. Padding belongs to the original event slot.
function message(site: number, id: number, close: boolean, preset?: typeof box[keyof typeof box]) {
  const open = preset === undefined ? [] : [...globalScript(preset), ...nop(4)]
  return write(site, ...open, ...showText(id), ...nop(1), ...(close ? [clearText, ...nop(1)] : []))
}

export default [
  write(0xDBB78E, ...nop(3)),
  write(0xDBB831, ...showText(0x221A)),
  write(0xDBB854, clearText, ...globalScript(box.style8C), ...nop(3)),
  message(0xDBBD5F, 0x21FF, true, box.borderless),
  message(0xDBBD6D, 0x2202, true, box.borderless),
  message(0xDBBD92, 0x2205, true, box.borderless),
  message(0xDBBDE0, 0x2208, false, box.borderless),
  message(0xDBBDEC, 0x221A, false),
  message(0xDBBE2A, 0x220E, false),
  message(0xDBBE3D, 0x221A, true),
  message(0xDBBE52, 0x2214, false, box.borderless),
  message(0xDBBE5E, 0x2217, false),
  message(0xDBBE64, 0x221A, false),
  message(0xDBBFB2, 0x221D, false),
  message(0xDBBFB8, 0x2220, true),
  message(0xDBC1AA, 0x2223, false, box.style8B),
  message(0xDBC1BA, 0x2226, true),
  message(0xDBC1D6, 0x2229, true, box.borderless),
  message(0xDBC252, 0x222C, true, box.borderless),
  message(0xDBC267, 0x222F, false, box.style8B),
  message(0xDBC297, 0x2232, false),
  message(0xDBC2A9, 0x2235, true),
  message(0xDBC2FA, 0x2238, true, box.style8C),
  message(0xDBC308, 0x223B, false, box.style8B),
  message(0xDBC31E, 0x223E, true),
  message(0xDBC3BE, 0x2241, true, box.style8C),
  message(0xDBC435, 0x2244, true, box.lower),
  message(0xDBC4D0, 0x224D, true, box.lower),
  message(0xDBC5B8, 0x2250, true, box.lower),
  message(0xDBC64F, 0x2253, true, box.lower),
  message(0xDBC6C2, 0x2256, false, box.lower),
  message(0xDBC6D2, 0x2259, true),
  message(0xDBC6F8, 0x225C, true, box.lower),
  write(0xDBCED3, ...nop(2)),
]
