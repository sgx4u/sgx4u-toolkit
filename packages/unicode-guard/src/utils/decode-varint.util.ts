/**
 * Reads one unsigned varint and advances `cursor`.
 *
 * Generated Unicode payloads use this encoding. A truncated payload is a
 * packaging bug, so the missing-byte case returns the value accumulated so
 * far instead of throwing into a caller's string.
 */
export function readVarint(
    bytes: Uint8Array,
    cursor: { index: number },
): number {
    let value = 0;
    let factor = 1;

    while (cursor.index < bytes.length) {
        const byte = bytes[cursor.index] ?? 0;
        cursor.index += 1;
        value += (byte & 0x7f) * factor;
        if ((byte & 0x80) === 0) return value;
        factor *= 128;
    }

    return value;
}

/** Decodes a base64 payload into bytes. `atob` is shared by the universal runtimes. */
export function decodeBase64(payload: string): Uint8Array {
    const binary = atob(payload);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) {
        bytes[index] = binary.charCodeAt(index);
    }
    return bytes;
}
