import { ideographicVariationPayload } from "../../data/ideographic-variation.data.js";
import { decodeBase64, readVarint } from "../../utils/decode-varint.util.js";

let registeredSequences: Set<number> | undefined;

/**
 * Reports whether `base` + `selector` is in the Ideographic Variation Database.
 *
 * Selectors outside U+E0100..U+E011F are not in that database's current
 * registration, so they are not packed into the table.
 */
export function isRegisteredSequence(base: number, selector: number): boolean {
    const selectorOffset = selector - 0xe0100;
    if (selectorOffset < 0 || selectorOffset > 31) return false;
    return loadRegisteredSequences().has(base * 32 + selectorOffset);
}

/** Decodes the table on the first lookup and reuses it after that. */
function loadRegisteredSequences(): Set<number> {
    if (registeredSequences !== undefined) return registeredSequences;

    const bytes = decodeBase64(ideographicVariationPayload);
    const sequences = new Set<number>();
    const cursor = { index: 0 };
    let base = 0;
    while (cursor.index < bytes.length) {
        base += readVarint(bytes, cursor);
        const selectorOffset = readVarint(bytes, cursor);
        sequences.add(base * 32 + selectorOffset);
    }
    registeredSequences = sequences;
    return sequences;
}
