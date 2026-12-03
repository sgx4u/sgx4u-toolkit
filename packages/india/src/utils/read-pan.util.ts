import type {
    PanHolderType,
    PanHolderTypeCode,
    ParsedPanType,
} from "../parse-pan/parse-pan.type.js";
import { readAsciiCode } from "./read-ascii-code.util.js";

const panPattern = /^[A-Z]{5}[0-9]{4}[A-Z]$/i;

// The fourth character is the holder class. PAN has no public check digit,
// so the last letter is not in this map.
const panHolderTypeByCode = {
    A: "association of persons",
    B: "body of individuals",
    C: "company",
    F: "firm",
    G: "government",
    H: "Hindu undivided family",
    J: "artificial juridical person",
    L: "local authority",
    P: "individual",
    T: "trust",
} as const satisfies Record<PanHolderTypeCode, PanHolderType>;

/**
 * Returns the uppercase PAN and its holder class, or `undefined` when
 * `value` is not `AAAAA9999A` with a known fourth character.
 */
export function readPan(value: unknown): ParsedPanType | undefined {
    const pan = readAsciiCode(value, panPattern);
    if (pan === undefined) return undefined;

    const holderTypeCode = pan.charAt(3);
    if (!isPanHolderTypeCode(holderTypeCode)) return undefined;

    return {
        pan: pan,
        holderType: panHolderTypeByCode[holderTypeCode],
        holderTypeCode,
    };
}

function isPanHolderTypeCode(code: string): code is PanHolderTypeCode {
    return Object.hasOwn(panHolderTypeByCode, code);
}
