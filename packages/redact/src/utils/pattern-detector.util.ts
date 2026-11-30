import type {
    RedactionDetectorType,
    RedactionMatchType,
} from "../types/redaction-detector.type.js";

/** What a built-in detector is made of. */
interface PatternDetectorPartsType {
    entityType: string;
    /** A global expression whose matches are candidates. */
    pattern: RegExp;
    /** Longest text `pattern` can match. */
    maximumLength: number;
    /** Decides whether a candidate counts. Every candidate counts when omitted. */
    isValidMatch?: (value: string) => boolean;
    mask?: (value: string) => string;
}

/**
 * Builds a detector from an anchored expression and a validator.
 *
 * After each candidate the search restarts one character after its start,
 * not after its end. Every start position that has a match is therefore
 * found no matter where a scan begins, which is what lets a stream scan a
 * window of the text and agree with a scan of the whole text. Each pattern
 * uses a lookbehind so a start inside a longer token does not match.
 */
export function createPatternDetector(
    parts: PatternDetectorPartsType,
): RedactionDetectorType {
    const { entityType, pattern, maximumLength, isValidMatch, mask } = parts;

    const detector: RedactionDetectorType = {
        entityType,
        maximumLength,
        find: (text) => findPatternMatches({ text, pattern, isValidMatch }),
    };
    if (mask !== undefined) detector.mask = mask;
    return detector;
}

function findPatternMatches({
    text,
    pattern,
    isValidMatch,
}: {
    text: string;
    pattern: RegExp;
    isValidMatch: ((value: string) => boolean) | undefined;
}): RedactionMatchType[] {
    const matches: RedactionMatchType[] = [];
    const expression = new RegExp(pattern);

    for (
        let match = expression.exec(text);
        match !== null;
        match = expression.exec(text)
    ) {
        const value = match[0];
        if (value.length > 0 && (isValidMatch?.(value) ?? true)) {
            matches.push({
                start: match.index,
                end: match.index + value.length,
            });
        }
        expression.lastIndex = match.index + 1;
    }

    return matches;
}
