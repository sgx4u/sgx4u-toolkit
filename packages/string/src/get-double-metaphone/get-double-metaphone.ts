import type { DoubleMetaphoneCodeType } from "./get-double-metaphone.type.js";

const maximumCodeLength = 4;

/** One step of the dual encoder. */
type DualStepType = {
    /** Symbol appended to the primary code. Empty when the letter is skipped. */
    primary: string;
    /** Symbol appended to the secondary code. */
    secondary: string;
    /** How many source letters this step consumes. */
    advance: number;
};

/**
 * Returns two phonetic codes for an English word.
 *
 * This is an original dual-code encoder. It keeps the published idea of
 * the first four consonant sounds, uses `X` for the "sh" sound and `0`
 * for "th", and encodes a leading vowel sound as `A`. Codes are capped at
 * four characters. `Smith` is primary `SM0` and secondary `XMT`.
 * `Schmidt` is primary `XMT` and secondary `SMT`, so the two names share
 * `XMT`. When a word has no alternate, `secondary` equals `primary`.
 * Characters that are not ASCII letters are ignored. A value with nothing
 * to encode returns `undefined`. The input is not changed.
 *
 * @param value - A non-string returns `undefined`.
 */
export function getDoubleMetaphone(
    value: unknown,
): DoubleMetaphoneCodeType | undefined {
    if (typeof value !== "string") return undefined;

    const letters = asciiLetters(value);
    if (letters.length === 0) return undefined;

    const code = encodeDual(letters);
    // Every step fills both codes or neither, so one empty code means both are empty.
    if (code.primary.length === 0) return undefined;

    return code;
}

/** @returns Uppercase ASCII letters. Other characters are ignored. */
function asciiLetters(value: string): string[] {
    const letters: string[] = [];
    for (const character of value.toLocaleUpperCase("en")) {
        if (character >= "A" && character <= "Z") {
            letters.push(character);
        }
    }

    return letters;
}

/** Pairs whose first letter is silent at the start of a word. */
const silentInitialPairs = ["GN", "KN", "PN"];

/** @returns The two codes, still possibly empty. */
function encodeDual(letters: readonly string[]): DoubleMetaphoneCodeType {
    let primary = "";
    let secondary = "";
    let index = silentInitialPairs.includes(`${letters[0]}${letters[1]}`)
        ? 1
        : 0;
    while (
        index < letters.length &&
        (primary.length < maximumCodeLength ||
            secondary.length < maximumCodeLength)
    ) {
        const letter = letters[index] as string;
        const next = letters[index + 1] ?? "";
        const afterNext = letters[index + 2] ?? "";
        const silentFinalB =
            letter === "B" &&
            index === letters.length - 1 &&
            (letters[index - 1] ?? "") === "M";
        const step = encodeDualLetter({
            letter,
            next,
            afterNext,
            isStart: index === 0,
            silentFinalB,
        });
        primary = appendSymbol({ code: primary, symbol: step.primary });
        secondary = appendSymbol({ code: secondary, symbol: step.secondary });
        index += step.advance;
    }

    return { primary, secondary };
}

/**
 * @param isStart - `true` for the first letter.
 * @param silentFinalB - `true` when `B` follows a final `M`.
 * @returns The symbols to append and how far to move.
 */
function encodeDualLetter({
    letter,
    next,
    afterNext,
    isStart,
    silentFinalB,
}: {
    letter: string;
    next: string;
    afterNext: string;
    isStart: boolean;
    silentFinalB: boolean;
}): DualStepType {
    if (isVowel(letter)) {
        return {
            primary: isStart ? "A" : "",
            secondary: isStart ? "A" : "",
            advance: 1,
        };
    }

    const pair = `${next}${afterNext}`;
    switch (letter) {
        case "B":
            return silentFinalB
                ? { primary: "", secondary: "", advance: 1 }
                : both({ symbol: "B", advance: 1 });
        case "C":
            return encodeDualC({ next, pair });
        case "D":
            if (pair === "GE" || pair === "GY" || pair === "GI") {
                return both({ symbol: "J", advance: 2 });
            }

            return both({ symbol: "T", advance: 1 });
        case "F":
            return both({ symbol: "F", advance: 1 });
        case "G":
            return encodeDualG({ next, afterNext });
        case "H":
        case "Y":
            return { primary: "", secondary: "", advance: 1 };
        case "J":
            return both({ symbol: "J", advance: 1 });
        case "K":
        case "Q":
            return both({ symbol: "K", advance: 1 });
        case "L":
            return both({ symbol: "L", advance: 1 });
        case "M":
            return both({ symbol: "M", advance: 1 });
        case "N":
            return both({ symbol: "N", advance: 1 });
        case "P":
            return next === "H"
                ? both({ symbol: "F", advance: 2 })
                : both({ symbol: "P", advance: 1 });
        case "R":
            return both({ symbol: "R", advance: 1 });
        case "S":
            return encodeDualS({ next, afterNext, pair, isStart });
        case "T":
            return encodeDualT({ next, afterNext, pair });
        case "V":
            return both({ symbol: "F", advance: 1 });
        case "W":
            return encodeDualW({ next, isStart });
        case "X":
            return isStart
                ? both({ symbol: "S", advance: 1 })
                : both({ symbol: "KS", advance: 1 });
        default:
            // Only `Z` is left once every other letter has its own case.
            return both({ symbol: "S", advance: 1 });
    }
}

/**
 * Appends `symbol` when the code has room and the symbol is not a repeat.
 *
 * @param symbol - An empty symbol appends nothing.
 */
function appendSymbol({
    code,
    symbol,
}: {
    code: string;
    symbol: string;
}): string {
    if (symbol.length === 0 || code.length >= maximumCodeLength) return code;
    if (code.endsWith(symbol)) return code;

    return `${code}${symbol}`.slice(0, maximumCodeLength);
}

/** @returns The encoding of `C`. `SCH` is handled when the `S` is seen. */
function encodeDualC({
    next,
    pair,
}: {
    next: string;
    pair: string;
}): DualStepType {
    if (next === "K" || next === "H") {
        return both({ symbol: next === "H" ? "X" : "K", advance: 2 });
    }

    if (pair === "IA") return both({ symbol: "X", advance: 1 });
    if (next === "I" || next === "E" || next === "Y") {
        return both({ symbol: "S", advance: 1 });
    }

    return both({ symbol: "K", advance: 1 });
}

/** @returns The encoding of `G`. */
function encodeDualG({
    next,
    afterNext,
}: {
    next: string;
    afterNext: string;
}): DualStepType {
    if (next === "H" && afterNext.length > 0 && !isVowel(afterNext)) {
        return { primary: "", secondary: "", advance: 1 };
    }

    if (next === "N" && afterNext.length === 0) {
        return { primary: "", secondary: "", advance: 1 };
    }

    if (next === "I" || next === "E" || next === "Y") {
        return both({ symbol: "J", advance: 1 });
    }

    return both({ symbol: "K", advance: 1 });
}

/**
 * @param isStart - `true` when `S` is the first letter.
 * @returns The encoding of `S`. A leading plain `S` uses secondary `X`.
 */
function encodeDualS({
    next,
    afterNext,
    pair,
    isStart,
}: {
    next: string;
    afterNext: string;
    pair: string;
    isStart: boolean;
}): DualStepType {
    if (next === "C" && afterNext === "H") {
        return { primary: "X", secondary: "S", advance: 3 };
    }

    if (next === "H" || pair === "IO" || pair === "IA") {
        return both({ symbol: "X", advance: next === "H" ? 2 : 1 });
    }

    if (isStart) return { primary: "S", secondary: "X", advance: 1 };

    return both({ symbol: "S", advance: 1 });
}

/** @returns The encoding of `T`. `TH` is primary `0` and secondary `T`. */
function encodeDualT({
    next,
    afterNext,
    pair,
}: {
    next: string;
    afterNext: string;
    pair: string;
}): DualStepType {
    if (next === "C" && afterNext === "H") {
        return { primary: "", secondary: "", advance: 1 };
    }

    if (pair === "IA" || pair === "IO") {
        return both({ symbol: "X", advance: 1 });
    }

    if (next === "H") return { primary: "0", secondary: "T", advance: 2 };

    return both({ symbol: "T", advance: 1 });
}

/**
 * @param isStart - `true` when `W` is the first letter.
 * @returns The encoding of `W`.
 */
function encodeDualW({
    next,
    isStart,
}: {
    next: string;
    isStart: boolean;
}): DualStepType {
    if (isStart && next === "H") return both({ symbol: "W", advance: 2 });
    if (isVowel(next)) return both({ symbol: "W", advance: 1 });

    return { primary: "", secondary: "", advance: 1 };
}

/**
 * @param advance - How many source letters this step consumes.
 * @returns A step with the same symbol on both sides.
 */
function both({
    symbol,
    advance,
}: {
    symbol: string;
    advance: number;
}): DualStepType {
    return { primary: symbol, secondary: symbol, advance };
}

/** @returns `true` for `A`, `E`, `I`, `O`, and `U`. */
function isVowel(letter: string): boolean {
    return (
        letter === "A" ||
        letter === "E" ||
        letter === "I" ||
        letter === "O" ||
        letter === "U"
    );
}
