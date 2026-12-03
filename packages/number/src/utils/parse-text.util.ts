import { formatExpectedError } from "@sgx4u/internal";
import type { ByteStandardSettingType } from "../types/byte-standard.type.js";
import { multiplyDecimal } from "./decimal-arithmetic.util.js";
import {
    assertCurrency,
    assertLocale,
    getNumberFormatter,
    readLocaleSymbols,
} from "./intl-locale.util.js";

const plainDecimalPattern = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;
const formatCharacterPattern =
    /[\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/g;

/**
 * Parses a finite number or a plain decimal string.
 *
 * Grouping separators, currency symbols, and the words `NaN` and `Infinity`
 * are rejected. `-0` is preserved.
 */
export function parsePlainNumber(value: unknown): number | undefined {
    if (typeof value === "number") {
        return Number.isFinite(value) ? value : undefined;
    }
    if (typeof value !== "string") return undefined;

    const text = value.trim();
    if (!plainDecimalPattern.test(text)) return undefined;

    const parsed = Number(text);
    return Number.isFinite(parsed) ? parsed : undefined;
}

/**
 * Parses a percentage. A finite number is divided by 100. A string may include
 * the locale percent sign. `"25%"`, `"25 %"`, and `25` are all `0.25`.
 */
export function parsePercentText({
    value,
    locale,
    functionName,
}: {
    value: string | number;
    locale?: string | readonly string[] | undefined;
    functionName: string;
}): number | undefined {
    if (typeof value === "number") {
        return Number.isFinite(value) ? value / 100 : undefined;
    }
    if (typeof value !== "string") return undefined;
    if (locale !== undefined) {
        assertLocale({ locale, functionName });
    }

    const normalized = normalizeLocaleNumber({
        value,
        locale,
        allowPercent: true,
    });
    if (normalized === undefined) return undefined;

    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? parsed / 100 : undefined;
}

/**
 * Strips a currency symbol or code, then parses a locale number.
 *
 * An invalid `locale` or `currency`, when passed, throws `RangeError`.
 */
export function parseCurrencyText({
    value,
    locale,
    currency,
    functionName,
}: {
    value: string;
    locale?: string | readonly string[] | undefined;
    currency?: string | undefined;
    functionName: string;
}): number | undefined {
    if (locale !== undefined) {
        assertLocale({ locale, functionName });
    }

    if (currency !== undefined) {
        assertCurrency({ currency, locale, functionName });
    }

    let text = value.replace(formatCharacterPattern, "").trim();
    const accounting = /^\(.*\)$/s.test(text);
    if (accounting) {
        text = text.slice(1, -1).trim();
    }

    if (currency !== undefined) {
        for (const token of currencyTokens({ currency, locale })) {
            text = text.split(token).join("");
        }
    } else {
        text = stripLooseAffixes(text);
    }

    const parsed = parseLocaleNumberText({ value: text, locale, functionName });
    if (!accounting || parsed === undefined) return parsed;

    // Parentheses mean negative. A minus sign inside them contradicts that.
    if (parsed < 0 || Object.is(parsed, -0)) return undefined;

    return 0 - parsed;
}

/**
 * Parses a byte or bit size such as `"1.34 kB"` or `"1 KiB"`.
 *
 * The result is a count of bytes. Bit units are divided by 8.
 * `standard` chooses the scale for an ambiguous unit such as `KB` or `MB`.
 */
export function parseBytesText({
    value,
    standard,
    functionName,
}: {
    value: string;
    standard: ByteStandardSettingType;
    functionName: string;
}): number | undefined {
    if (standard !== "SI" && standard !== "IEC" && standard !== "auto") {
        throw new RangeError(
            formatExpectedError(
                functionName,
                "standard",
                '"SI", "IEC", or "auto"',
                standard,
            ),
        );
    }

    const match =
        /^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*([A-Za-z]+)\s*$/.exec(
            value,
        );
    if (match === null) return undefined;

    const [, magnitudeText = "", unitText = ""] = match;
    const magnitude = Number(magnitudeText);
    const factor = byteFactor({ unit: unitText, standard });
    if (!Number.isFinite(magnitude) || factor === undefined) return undefined;

    // A decimal product keeps `16.15 MB` at `16150000`; `16.15 * 1e6` is not.
    return multiplyDecimal({ first: magnitude, second: factor });
}

function currencyTokens({
    currency,
    locale,
}: {
    currency: string;
    locale: string | readonly string[] | undefined;
}): readonly string[] {
    const displays = ["symbol", "narrowSymbol", "code", "name"] as const;
    const tokens = new Set<string>([
        currency,
        currency.toUpperCase(),
        currency.toLowerCase(),
    ]);
    for (const currencyDisplay of displays) {
        const parts = getNumberFormatter({
            locale,
            options: {
                style: "currency",
                currency,
                currencyDisplay,
            },
        }).formatToParts(1);
        for (const part of parts) {
            if (part.type === "currency") {
                tokens.add(part.value);
            }
        }
    }

    return [...tokens].sort((left, right) => right.length - left.length);
}

/**
 * Removes one leading run and one trailing non-digit run, keeping only the
 * signs from them, so `-$5`, `$5-`, and `5 USD-` keep their sign.
 *
 * Used when no currency code was passed, so a mark such as `₹` can be
 * dropped before locale parsing. The scan is linear. Digits include
 * non-Latin decimal digits. The Unicode minus sign counts as `-`. Two signs
 * stay in the text, so the locale parser rejects it.
 */
function stripLooseAffixes(text: string): string {
    const normalized = text.replaceAll("\u2212", "-");
    let start = 0;
    while (
        start < normalized.length &&
        isAffixCharacter(normalized.charAt(start))
    ) {
        start += 1;
    }

    let end = normalized.length;
    while (end > start && !isDecimalDigit(normalized.charAt(end - 1))) {
        end -= 1;
    }

    const signs = (normalized.slice(0, start) + normalized.slice(end)).replace(
        /[^+-]/g,
        "",
    );

    return `${signs}${normalized.slice(start, end)}`;
}

/**
 * Parses a locale-formatted number. An invalid `locale` throws `RangeError`.
 */
export function parseLocaleNumberText({
    value,
    locale,
    functionName,
}: {
    value: string;
    locale?: string | readonly string[] | undefined;
    functionName: string;
}): number | undefined {
    if (locale !== undefined) {
        assertLocale({ locale, functionName });
    }

    const normalized = normalizeLocaleNumber({
        value,
        locale,
        allowPercent: false,
    });
    if (normalized === undefined) return undefined;

    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? parsed : undefined;
}

function normalizeLocaleNumber({
    value,
    locale,
    allowPercent,
}: {
    value: string;
    locale: string | readonly string[] | undefined;
    allowPercent: boolean;
}): string | undefined {
    const symbols = readLocaleSymbols(locale);
    let text = value.replace(formatCharacterPattern, "").trim();
    if (text.length === 0) return undefined;

    const percentAtEnd = findAffix({
        text,
        candidates: [symbols.percentSign, "%"],
        position: "end",
    });
    const percentAtStart = findAffix({
        text,
        candidates: [symbols.percentSign, "%"],
        position: "start",
    });
    if (
        (percentAtEnd !== undefined || percentAtStart !== undefined) &&
        !allowPercent
    ) {
        return undefined;
    }
    if (percentAtEnd !== undefined) {
        text = text.slice(0, -percentAtEnd.length).trim();
    } else if (percentAtStart !== undefined) {
        text = text.slice(percentAtStart.length).trim();
    }

    let sign = "";
    const minusAtStart = findAffix({
        text,
        candidates: [symbols.minusSign, "-"],
        position: "start",
    });
    const plusAtStart = findAffix({
        text,
        candidates: [symbols.plusSign, "+"],
        position: "start",
    });
    const minusAtEnd = findAffix({
        text,
        candidates: [symbols.minusSign, "-"],
        position: "end",
    });
    if (minusAtStart !== undefined) {
        sign = "-";
        text = text.slice(minusAtStart.length).trim();
    } else if (plusAtStart !== undefined) {
        text = text.slice(plusAtStart.length).trim();
    } else if (minusAtEnd !== undefined) {
        sign = "-";
        text = text.slice(0, -minusAtEnd.length).trim();
    }
    text = replaceDigits({ text, digits: symbols.digits });
    text = stripGroup({ text, group: symbols.group });
    if (symbols.decimal !== ".") {
        text = text.split(symbols.decimal).join(".");
    }

    if (symbols.exponentSeparator.toLowerCase() !== "e") {
        text = text.split(symbols.exponentSeparator).join("e");
    }
    text = text.replace(/[\s\u00a0\u202f]/g, "");
    if (text.startsWith("+") || text.startsWith("-")) return undefined;

    const candidate = `${sign}${text}`;
    if (!plainDecimalPattern.test(candidate)) return undefined;

    return candidate;
}

function byteFactor({
    unit,
    standard,
}: {
    unit: string;
    standard: ByteStandardSettingType;
}): number | undefined {
    const structural = /^(?:([kmgtpe])(i)?)?(byte|bit|b)s?$/i.exec(unit);
    if (structural === null) return undefined;

    const [, prefix, iecMarker, kind = ""] = structural;
    const power =
        prefix === undefined ? 0 : "kmgtpe".indexOf(prefix.toLowerCase()) + 1;
    let base = 1000;
    if (iecMarker !== undefined) {
        base = 1024;
    } else if (prefix === "k") {
        base = 1000;
    } else if (prefix === "K") {
        base = standard === "SI" ? 1000 : 1024;
    } else if (prefix !== undefined) {
        base = standard === "IEC" ? 1024 : 1000;
    }

    const bits = kind.toLowerCase() === "bit";
    const scaled = base ** power;
    return bits ? scaled / 8 : scaled;
}

/** The first candidate that `text` starts or ends with. The locale form comes first. */
function findAffix({
    text,
    candidates,
    position,
}: {
    text: string;
    candidates: readonly string[];
    position: "start" | "end";
}): string | undefined {
    return candidates.find((candidate) =>
        position === "start"
            ? text.startsWith(candidate)
            : text.endsWith(candidate),
    );
}

function replaceDigits({
    text,
    digits,
}: {
    text: string;
    digits: readonly string[];
}): string {
    let replaced = text;
    const pairs = digits
        .map((digit, index) => ({ digit, index }))
        .filter((pair) => pair.digit !== String(pair.index))
        .sort((left, right) => right.digit.length - left.digit.length);
    for (const pair of pairs) {
        replaced = replaced.split(pair.digit).join(String(pair.index));
    }

    return replaced;
}

function stripGroup({ text, group }: { text: string; group: string }): string {
    let stripped = text.split(group).join("");
    if (/^\s$/u.test(group) || group === "\u202f" || group === "\u00a0") {
        stripped = stripped.replace(/[\s\u00a0\u202f]/g, "");
    }

    return stripped;
}

/** Whether `character` can sit before the number: a mark, sign, or space. */
function isAffixCharacter(character: string): boolean {
    return !isDecimalDigit(character) && character !== "." && character !== ",";
}

function isDecimalDigit(character: string): boolean {
    return /^\p{Nd}$/u.test(character);
}
