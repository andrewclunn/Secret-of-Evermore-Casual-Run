// Map resource at $CC98C9. The outer length includes mode and decoded length.
// Read only the declared output. The final zero code can straddle the slot.
export function unpack(block: Buffer) {
  if (block.length < 5 || block.readUInt16LE() + 2 !== block.length || block[2] !== 3)
    throw Error("Invalid mode 3 header")
  const out = Buffer.alloc(block.readUInt16LE(3))
  let bit = 40
  function read(width: number) {
    if (bit + width > block.length * 8) throw Error("Truncated mode 3 stream")
    let value = 0
    while (width--) {
      value = value * 2 + ((block[bit >> 3] >> (7 - (bit & 7))) & 1)
      bit++
    }
    return value
  }
  let pos = 0
  while (pos < out.length) {
    if (read(1)) {
      out[pos++] = read(8)
      continue
    }
    const index = read(12) - 1
    const length = read(4) + 2
    // Find the latest output byte in this dictionary slot. Copies may overlap.
    let from = pos - 1 - ((pos - 1 - index) & 4095)
    if (index < 0 || from < 0 || pos + length > out.length)
      throw Error("Invalid mode 3 reference")
    for (let i = 0; i < length; i++) out[pos++] = out[from++]
  }
  return out
}

// White Castle fits in one dictionary. Keep the outer size fixed so the
// loader finds the next block even when a different encoding is shorter.
export function packSmall(data: Buffer, capacity: number) {
  if (data.length > 4095 || !Number.isInteger(capacity) || capacity < 5 || capacity > 65537)
    throw Error("Invalid small map resource size")
  const block = Buffer.alloc(capacity)
  block.writeUInt16LE(capacity - 2)
  block[2] = 3
  block.writeUInt16LE(data.length, 3)

  // Minimize total bits from each position through the terminating zero code.
  const cost = new Uint32Array(data.length + 1)
  const count = new Uint8Array(data.length)
  const source = new Uint16Array(data.length)
  cost[data.length] = 17
  for (let i = data.length - 1; i >= 0; i--) {
    cost[i] = 9 + cost[i + 1]
    count[i] = 1
    for (let j = 0; j < i; j++) {
      for (let n = 1; n <= 17 && i + n <= data.length; n++) {
        if (data[j + n - 1] !== data[i + n - 1]) break
        if (n >= 2 && 17 + cost[i + n] < cost[i]) {
          cost[i] = 17 + cost[i + n]
          count[i] = n
          source[i] = j + 1
        }
      }
    }
  }
  if (40 + cost[0] > capacity * 8) throw Error("Edited map exceeds compressed slot")
  let bit = 40
  function emit(value: number, width: number) {
    while (width--) {
      block[bit >> 3] |= ((value >> width) & 1) << (7 - (bit & 7))
      bit++
    }
  }
  for (let i = 0; i < data.length; i += count[i]) {
    if (count[i] === 1) emit(0x100 | data[i], 9)
    else emit((source[i] << 4) | (count[i] - 2), 17)
  }
  return block // zero-filled terminator and padding
}
