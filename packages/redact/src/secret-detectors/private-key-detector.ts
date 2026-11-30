import type { RedactionMatchType } from "../types/redaction-detector.type.js";
import type { PendingMatchDetectorType } from "../utils/pending-match.util.js";

// gitleaks rule `private-key`:
// (?i)-----BEGIN[ A-Z0-9_-]{0,100}PRIVATE KEY(?: BLOCK)?-----[\s\S-]{64,}?KEY(?: BLOCK)?-----
// The lazy body is found with an index search instead of the expression,
// which keeps a text full of unterminated headers linear.
const headerPattern =
    /-----BEGIN[ A-Z0-9_-]{0,100}PRIVATE KEY(?: BLOCK)?-----/gi;
const footerPattern = /KEY(?: BLOCK)?-----/gi;
const shortestBodyLength = 64;
// An 8192-bit RSA key in PEM is about 6.4 kB, so a block is capped at
// 16 384 characters and a stream never holds more than that.
const longestBlockLength = 16_384;
const longestHeaderLength = 132;

interface TextRangeType {
    start: number;
    end: number;
}

/**
 * Finds PEM private key blocks (`BEGIN ... PRIVATE KEY`), using the
 * gitleaks `private-key` rule.
 *
 * Letter case is ignored. The block ends at the first `KEY-----` at least
 * 64 characters after the header, and is at most 16 384 characters long.
 */
export const privateKeyDetector: PendingMatchDetectorType = {
    entityType: "PRIVATE_KEY",
    find: findPrivateKeyBlocks,
    findPendingStart: findPrivateKeyPendingStart,
};

function findPrivateKeyBlocks(text: string): RedactionMatchType[] {
    const blocks: RedactionMatchType[] = [];
    const footers = findAll(footerPattern, text);
    let footerIndex = 0;

    for (const header of findAll(headerPattern, text)) {
        const bodyEnd = header.end + shortestBodyLength;
        // Headers come in order, so the first usable footer only moves on.
        while (
            footerIndex < footers.length &&
            (footers[footerIndex] as TextRangeType).start < bodyEnd
        ) {
            footerIndex += 1;
        }
        const footer = footers[footerIndex];
        if (footer === undefined) break;
        if (footer.end - header.start <= longestBlockLength) {
            blocks.push({ start: header.start, end: footer.end });
        }
    }

    return blocks;
}

/**
 * The first header with no footer yet may still become a block, and so may
 * a header cut off by the end of the text. Footers only come later for
 * later headers, so every header after the first one without a footer has
 * none either.
 */
function findPrivateKeyPendingStart(text: string): number {
    const cutOffHeaderStart = Math.max(0, text.length - longestHeaderLength);
    const footers = findAll(footerPattern, text);
    const lastFooter = footers.at(-1);

    for (const header of findAll(headerPattern, text)) {
        if (header.start >= cutOffHeaderStart) break;
        const bodyEnd = header.end + shortestBodyLength;
        const hasFooter =
            lastFooter !== undefined && lastFooter.start >= bodyEnd;
        const canStillGrow = header.start + longestBlockLength > text.length;
        if (!hasFooter && canStillGrow) return header.start;
    }

    return cutOffHeaderStart;
}

/** Every match of a global expression, restarting one character after each start. */
function findAll(pattern: RegExp, text: string): TextRangeType[] {
    const ranges: TextRangeType[] = [];
    const expression = new RegExp(pattern);
    for (
        let match = expression.exec(text);
        match !== null;
        match = expression.exec(text)
    ) {
        ranges.push({ start: match.index, end: match.index + match[0].length });
        expression.lastIndex = match.index + 1;
    }
    return ranges;
}
