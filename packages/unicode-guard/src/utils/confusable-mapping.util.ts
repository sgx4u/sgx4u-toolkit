import { confusableMappingPayload } from "../data/confusables.data.js";
import { decodeBase64, readVarint } from "./decode-varint.util.js";

let confusableMapping: Map<number, string> | undefined;

/**
 * The confusable prototype for each source code point.
 *
 * The table is parsed on the first call. Characters that are not in the
 * table have no entry.
 */
export function confusablePrototype(codePoint: number): string | undefined {
    return loadConfusableMapping().get(codePoint);
}

function loadConfusableMapping(): Map<number, string> {
    if (confusableMapping !== undefined) return confusableMapping;

    const bytes = decodeBase64(confusableMappingPayload);
    const mapping = new Map<number, string>();
    const cursor = { index: 0 };
    let source = 0;
    while (cursor.index < bytes.length) {
        source += readVarint(bytes, cursor);
        const targetLength = readVarint(bytes, cursor);
        const target: number[] = [];
        for (let index = 0; index < targetLength; index += 1) {
            target.push(readVarint(bytes, cursor));
        }
        mapping.set(source, String.fromCodePoint(...target));
    }
    confusableMapping = mapping;
    return mapping;
}
