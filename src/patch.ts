// Addresses are canonical HiROM CPU addresses. Only the linker converts to file offsets.
export type Patch = { address: number, data: number[] }

export function write(address: number, ...data: number[]): Patch {
  return { address, data }
}

export function hex(source: string): number[] {
  const tokens = source.trim().split(/\s+/)
  if (!tokens.every(token => /^[0-9a-f]{2}$/i.test(token))) throw Error("Invalid hex: " + source)
  return tokens.map(token => parseInt(token, 16))
}

export function little(value: number, width = 2): number[] {
  if (!Number.isInteger(value) || value < 0 || value >= 256 ** width) {
    throw Error(`Value ${value} does not fit in ${width} bytes`)
  }
  return Array.from({ length: width }, (_, i) => (value >>> (8 * i)) & 255)
}

// Keep gaps untouched, even when every other byte is identical.
export function repeat(address: number, count: number, stride: number, ...data: number[]): Patch[] {
  if (!Number.isInteger(count) || count < 1 || !Number.isInteger(stride) || stride < data.length)
    throw Error("Invalid repeat at $" + address.toString(16))
  return Array.from({ length: count }, (_, i) => write(address + i * stride, ...data))
}

// Literal ASCII plus explicit control bytes (e.g. \x86). Never move a following pointer.
export function line(address: number, size: number, text: string): Patch {
  const data = Array.from(text, c => c.codePointAt(0)!)
  if (data.length !== size || data.some(b => b > 255))
    throw Error(`Text at $${address.toString(16)} needs ${size} single-byte characters, got ${data.length}`)
  return write(address, ...data)
}
