import type {
    PANHolderType,
    PANHolderTypeCode,
    ParsedPANType,
} from "../parse-pan/parse-pan.type.js";

const panPattern = /^[A-Z]{5}[0-9]{4}[A-Z]$/;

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
} as const satisfies Record<PANHolderTypeCode, PANHolderType>;

/**
 * Returns the uppercase PAN and its holder class, or `undefined` when
 * `value` is not `AAAAA9999A` with a known fourth character.
 */
export function readPAN(value: unknown): ParsedPANType | undefined {
    if (typeof value !== "string") return undefined;

    const pan = value.trim().toUpperCase();
    if (!panPattern.test(pan)) return undefined;

    const holderTypeCode = pan.charAt(3);
    if (!isPANHolderTypeCode(holderTypeCode)) return undefined;

    return {
        PAN: pan,
        holderType: panHolderTypeByCode[holderTypeCode],
        holderTypeCode,
    };
}

function isPANHolderTypeCode(code: string): code is PANHolderTypeCode {
    return Object.hasOwn(panHolderTypeByCode, code);
}
