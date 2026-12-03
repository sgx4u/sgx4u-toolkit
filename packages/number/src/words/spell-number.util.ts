/** One named power in a number-word scale. */
import { formatExpectedError } from "@sgx4u/internal";
export type WordScaleType = {
    value: bigint;
    name: string;
    ordinal: string;
};

/** Major and minor names for one currency. */
export type CurrencyUnitNamesType = {
    major: string;
    majorPlural: string;
    minor: string;
    minorPlural: string;
};

/** Word lists for one number-word locale. Scales carry the grouping. */
export type WordLanguageType = {
    ones: readonly string[];
    ordinalOnes: readonly string[];
    tens: readonly string[];
    ordinalTens: readonly string[];
    hundred: string;
    hundredOrdinal: string;
    scales: readonly WordScaleType[];
    currencies: Readonly<Record<string, CurrencyUnitNamesType>>;
    chequeMajor: Readonly<Record<string, string>>;
};

const maximumFractionDigits = 2;

/**
 * Spells an integer or a value with at most two decimal places.
 * Out-of-range and non-finite values return `undefined`.
 */
export function spellCardinal({
    value,
    language,
    ordinal,
}: {
    value: number | bigint;
    language: WordLanguageType;
    ordinal: boolean;
}): string | undefined {
    if (typeof value === "bigint") {
        return isSpellable({ value, language })
            ? spellBigInteger({ value, language, ordinal })
            : undefined;
    }
    if (!Number.isFinite(value)) return undefined;

    const negative = value < 0;
    const text = Math.abs(value).toString();
    if (text.includes("e")) return undefined;

    const [wholeText = "", fractionText] = text.split(".");
    if (
        fractionText !== undefined &&
        (ordinal || fractionText.length > maximumFractionDigits)
    ) {
        return undefined;
    }

    const wholeValue = BigInt(wholeText);
    if (!isSpellable({ value: wholeValue, language })) return undefined;

    const whole = spellBigInteger({ value: wholeValue, language, ordinal });
    const body =
        fractionText === undefined
            ? whole
            : `${whole} point ${fractionText
                  .split("")
                  .map((digit) =>
                      wordAt({ words: language.ones, index: Number(digit) }),
                  )
                  .join(" ")}`;

    return negative ? `minus ${body}` : body;
}

/** Parses cardinal or ordinal words from the same language. */
export function parseCardinal({
    value,
    language,
}: {
    value: string;
    language: WordLanguageType;
}): number | undefined {
    const tokens = value
        .trim()
        .toLowerCase()
        .split(/[\s-]+/)
        .filter((token) => token.length > 0 && token !== "and");
    if (tokens.length === 0) return undefined;

    let index = 0;
    let negative = false;
    if (tokens[0] === "minus") {
        negative = true;
        index += 1;
    }

    const pointIndex = tokens.indexOf("point", index);
    const wholeTokens =
        pointIndex === -1
            ? tokens.slice(index)
            : tokens.slice(index, pointIndex);
    const fractionTokens =
        pointIndex === -1 ? [] : tokens.slice(pointIndex + 1);
    const whole =
        wholeTokens.length === 0
            ? 0
            : readGroups({ tokens: wholeTokens, language });
    if (whole === undefined) return undefined;
    if (fractionTokens.length === 0) return negative ? -whole : whole;
    if (fractionTokens.length > maximumFractionDigits) return undefined;

    let fraction = "";
    for (const token of fractionTokens) {
        const digit = language.ones.indexOf(token);
        if (digit < 0 || digit > 9) return undefined;

        fraction += String(digit);
    }

    return Number(`${negative ? "-" : ""}${String(whole)}.${fraction}`);
}

/**
 * Currency words. Unknown three-letter codes use the code as the major name
 * and `"minor"` for the hundredth. Any other code throws `RangeError`.
 */
export function spellCurrency({
    value,
    currency,
    style,
    language,
    functionName,
}: {
    value: number;
    currency: string;
    style: "plain" | "cheque";
    language: WordLanguageType;
    functionName: string;
}): string | undefined {
    if (!Number.isFinite(value)) return undefined;
    if (style === "cheque" && value < 0) return undefined;

    const names = currencyNames({ currency, language, functionName });
    const negative = value < 0;
    const absolute = Math.abs(value);
    const roundedText = absolute.toFixed(2);
    if (roundedText.includes("e")) return undefined;

    const [majorText = "", fractionText = ""] = roundedText.split(".");
    const scaled =
        Number(majorText) * 100 +
        Number(fractionText.padEnd(2, "0").slice(0, 2));
    if (!Number.isSafeInteger(scaled)) return undefined;

    const major = Math.floor(scaled / 100);
    const minor = scaled % 100;
    const majorWords = spellBigInteger({
        value: BigInt(major),
        language,
        ordinal: false,
    });
    const minorWords = spellBigInteger({
        value: BigInt(minor),
        language,
        ordinal: false,
    });
    if (style === "cheque") {
        const label =
            language.chequeMajor[currency] ?? titleCase(names.majorPlural);
        const minorLabel = titleCase(
            minor === 1 ? names.minor : names.minorPlural,
        );
        const amount =
            minor === 0
                ? titleCase(majorWords)
                : `${titleCase(majorWords)} and ${titleCase(minorWords)} ${minorLabel}`;

        return `${label} ${amount} Only`;
    }

    const majorLabel = major === 1 ? names.major : names.majorPlural;
    const minorLabel = minor === 1 ? names.minor : names.minorPlural;
    const body =
        minor === 0
            ? `${majorWords} ${majorLabel}`
            : `${majorWords} ${majorLabel} and ${minorWords} ${minorLabel}`;
    return negative ? `minus ${body}` : body;
}

/** Whether `value` is below the top scale times one thousand, the largest spellable number. */
function isSpellable({
    value,
    language,
}: {
    value: bigint;
    language: WordLanguageType;
}): boolean {
    const [topScale = { value: 1n }] = scalesLargestFirst(language);

    return (value < 0n ? -value : value) < topScale.value * 1000n;
}

/** Spells an integer that `isSpellable` accepts. */
function spellBigInteger({
    value,
    language,
    ordinal,
}: {
    value: bigint;
    language: WordLanguageType;
    ordinal: boolean;
}): string {
    const negative = value < 0n;
    let remaining = negative ? -value : value;
    if (remaining === 0n) {
        return wordAt({
            words: ordinal ? language.ordinalOnes : language.ones,
            index: 0,
        });
    }
    const parts: string[] = [];
    for (const scale of scalesLargestFirst(language)) {
        if (remaining < scale.value) {
            continue;
        }

        const count = remaining / scale.value;
        remaining %= scale.value;
        parts.push(
            `${spellBelowScale({ value: count, language })} ${scale.name}`,
        );
    }

    if (remaining > 0n) {
        parts.push(spellBelowScale({ value: remaining, language }));
    }

    let text = parts.join(" ");
    if (ordinal) {
        text = ordinalizeLast({ text, language });
    }

    return negative ? `minus ${text}` : text;
}

function readGroups({
    tokens,
    language,
}: {
    tokens: readonly string[];
    language: WordLanguageType;
}): number | undefined {
    let total = 0;
    let current = 0;
    for (const token of tokens) {
        const value = tokenValue({ token, language });
        if (value === undefined) return undefined;
        if (value.kind === "scale") {
            current = (current === 0 ? 1 : current) * value.amount;
            total += current;
            current = 0;
            continue;
        }

        if (value.kind === "hundred") {
            current = (current === 0 ? 1 : current) * 100;
            continue;
        }
        current += value.amount;
    }

    const sum = total + current;
    return Number.isSafeInteger(sum) ? sum : undefined;
}

function currencyNames({
    currency,
    language,
    functionName,
}: {
    currency: string;
    language: WordLanguageType;
    functionName: string;
}): CurrencyUnitNamesType {
    const known = language.currencies[currency];
    if (known !== undefined) return known;
    if (!/^[A-Z]{3}$/.test(currency)) {
        throw new RangeError(
            formatExpectedError(
                functionName,
                "currency",
                "a known currency code",
                currency,
            ),
        );
    }

    return {
        major: currency,
        majorPlural: currency,
        minor: "minor",
        minorPlural: "minors",
    };
}

function titleCase(text: string): string {
    return text.replace(/\b[a-z]/g, (letter) => letter.toUpperCase());
}

function scalesLargestFirst(language: WordLanguageType): WordScaleType[] {
    return [...language.scales].sort((left, right) =>
        Number(right.value - left.value),
    );
}

/** Spells an integer below one thousand. */
function spellBelowScale({
    value,
    language,
}: {
    value: bigint;
    language: WordLanguageType;
}): string {
    const number = Number(value);
    const hundreds = Math.floor(number / 100);
    const rest = number % 100;
    const parts: string[] = [];
    if (hundreds > 0) {
        parts.push(
            `${wordAt({ words: language.ones, index: hundreds })} ${language.hundred}`,
        );
    }

    if (rest > 0 || parts.length === 0) {
        parts.push(spellBelowHundred({ value: rest, language }));
    }

    return parts.join(" ");
}

function ordinalizeLast({
    text,
    language,
}: {
    text: string;
    language: WordLanguageType;
}): string {
    const lastStart = text.lastIndexOf(" ") + 1;

    return `${text.slice(0, lastStart)}${ordinalToken({ token: text.slice(lastStart), language })}`;
}

function tokenValue({
    token,
    language,
}: {
    token: string;
    language: WordLanguageType;
}): { kind: "unit" | "hundred" | "scale"; amount: number } | undefined {
    const ordinalOne = language.ordinalOnes.indexOf(token);
    if (ordinalOne >= 0) return { kind: "unit", amount: ordinalOne };

    const one = language.ones.indexOf(token);
    if (one >= 0) return { kind: "unit", amount: one };

    const ordinalTen = language.ordinalTens.indexOf(token);
    if (ordinalTen >= 0) return { kind: "unit", amount: ordinalTen * 10 };

    const ten = language.tens.indexOf(token);
    if (ten >= 0) return { kind: "unit", amount: ten * 10 };
    if (token === language.hundred || token === language.hundredOrdinal) {
        return { kind: "hundred", amount: 100 };
    }
    const scale = language.scales.find(
        (entry) => entry.name === token || entry.ordinal === token,
    );
    if (scale !== undefined) {
        return { kind: "scale", amount: Number(scale.value) };
    }
    return undefined;
}

function spellBelowHundred({
    value,
    language,
}: {
    value: number;
    language: WordLanguageType;
}): string {
    if (value < 20) return wordAt({ words: language.ones, index: value });

    const ten = Math.floor(value / 10);
    const one = value % 10;
    const tenName = wordAt({ words: language.tens, index: ten });
    if (one === 0) return tenName;

    return `${tenName}-${wordAt({ words: language.ones, index: one })}`;
}

function ordinalToken({
    token,
    language,
}: {
    token: string;
    language: WordLanguageType;
}): string {
    if (token.includes("-")) {
        const [ten = "", one = ""] = token.split("-");

        return `${ten}-${ordinalToken({ token: one, language })}`;
    }

    const oneIndex = language.ones.indexOf(token);
    if (oneIndex >= 0) {
        return wordAt({ words: language.ordinalOnes, index: oneIndex });
    }

    const tenIndex = language.tens.indexOf(token);
    if (tenIndex >= 0) {
        return wordAt({ words: language.ordinalTens, index: tenIndex });
    }
    if (token === language.hundred) return language.hundredOrdinal;

    // Any other token that reaches this point is a scale name.
    const [scaleOrdinal = ""] = language.scales
        .filter((entry) => entry.name === token)
        .map((entry) => entry.ordinal);

    return scaleOrdinal;
}

/** The word at `index` in a list that holds every index the caller can ask for. */
function wordAt({
    words,
    index,
}: {
    words: readonly string[];
    index: number;
}): string {
    const [word = ""] = words.slice(index, index + 1);

    return word;
}
