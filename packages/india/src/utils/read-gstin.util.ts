import { gstinStateNameByCode } from "../data/gstin-state-names.data.js";
import type { ParsedGSTINType } from "../parse-gstin/parse-gstin.type.js";
import { readAsciiCode } from "./read-ascii-code.util.js";
import { readPAN } from "./read-pan.util.js";

const gstinPattern = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/i;

const base36Alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/**
 * Returns the GSTIN parts, or `undefined` when `value` is not a regular
 * 15-character GSTIN. A UIN or non-resident number that is not this
 * shape is rejected. TDS and TCS numbers that use the regular shape
 * are accepted, because that shape has no separate marker for them.
 */
export function readGSTIN(value: unknown): ParsedGSTINType | undefined {
    const gstin = readAsciiCode(value, gstinPattern);
    if (gstin === undefined) return undefined;

    const stateCode = gstin.slice(0, 2);
    const stateName = gstinStateNameByCode[stateCode];
    if (stateName === undefined) return undefined;

    const pan = gstin.slice(2, 12);
    if (readPAN(pan) === undefined) return undefined;

    const checkCharacter = gstin.charAt(14);
    if (checkCharacter !== gstinCheckCharacter(gstin.slice(0, 14))) {
        return undefined;
    }

    return {
        GSTIN: gstin,
        stateCode,
        stateName,
        PAN: pan,
        entityNumber: gstin.charAt(12),
        checkCharacter,
    };
}

/**
 * Base-36 check for the first 14 characters.
 *
 * Weights alternate 1, 2, starting at 1. Each product contributes its
 * base-36 quotient plus its remainder. The check is
 * `(36 - sum mod 36) mod 36`.
 */
function gstinCheckCharacter(body: string): string {
    let sum = 0;

    for (let index = 0; index < body.length; index += 1) {
        const value = base36Alphabet.indexOf(body.charAt(index));
        const product = value * (index % 2 === 0 ? 1 : 2);
        sum += Math.floor(product / 36) + (product % 36);
    }

    return base36Alphabet.charAt((36 - (sum % 36)) % 36);
}
