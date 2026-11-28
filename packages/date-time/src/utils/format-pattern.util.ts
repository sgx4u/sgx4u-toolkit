import type { DatePartsType } from "../types/time.type.js";
import { dayOfYear, ISOWeekOfDate, weekOfDate } from "./week.util.js";
import { localeWeekInfo } from "./week.util.js";

const supportedTokens = new Set([
    "G",
    "GGGG",
    "y",
    "yy",
    "yyyy",
    "Y",
    "YYYY",
    "Q",
    "QQ",
    "QQQ",
    "QQQQ",
    "M",
    "MM",
    "MMM",
    "MMMM",
    "MMMMM",
    "L",
    "LL",
    "LLL",
    "LLLL",
    "w",
    "ww",
    "d",
    "dd",
    "D",
    "DDD",
    "E",
    "EEE",
    "EEEE",
    "EEEEE",
    "e",
    "ee",
    "a",
    "h",
    "hh",
    "H",
    "HH",
    "K",
    "KK",
    "k",
    "kk",
    "m",
    "mm",
    "s",
    "ss",
    "S",
    "SS",
    "SSS",
    "X",
    "XX",
    "XXX",
    "x",
    "xx",
    "xxx",
    "O",
    "OOOO",
    "z",
    "zzzz",
    "VV",
]);

/** One piece of a format pattern. */
type PatternPieceType =
    { kind: "literal"; text: string } | { kind: "field"; token: string };

/**
 * Splits a pattern into literals and field tokens.
 *
 * Text inside single quotes is literal. `''` is one quote. A run of the
 * same ASCII letter must be a supported token.
 *
 * @throws {@link RangeError} When a letter run is not a supported token.
 */
export function readPattern(pattern: string): PatternPieceType[] {
    if (typeof pattern !== "string") {
        throw new TypeError(
            `\`pattern\` must be a string; received ${typeof pattern}.`,
        );
    }

    const pieces: PatternPieceType[] = [];
    let index = 0;
    while (index < pattern.length) {
        const character = pattern[index] ?? "";
        if (character === "'") {
            const literal = readLiteral({ pattern, index });
            pieces.push({ kind: "literal", text: literal.text });
            index = literal.nextIndex;
            continue;
        }

        if (isAsciiLetter(character)) {
            let end = index + 1;
            while (end < pattern.length && pattern[end] === character) {
                end += 1;
            }

            const token = pattern.slice(index, end);
            if (!supportedTokens.has(token)) {
                throw new RangeError(
                    `\`pattern\` must use a supported token; received ${JSON.stringify(token)}.`,
                );
            }

            pieces.push({ kind: "field", token });
            index = end;
            continue;
        }

        let end = index + 1;
        while (
            end < pattern.length &&
            pattern[end] !== "'" &&
            !isAsciiLetter(pattern[end] ?? "")
        ) {
            end += 1;
        }

        pieces.push({ kind: "literal", text: pattern.slice(index, end) });
        index = end;
    }

    return pieces;
}

/**
 * Formats wall-clock fields with a pattern.
 *
 * Numeric fields use Latin digits. Names come from `Intl` for `locale`.
 *
 * @param parts - Wall-clock fields, including the weekday and offset.
 * @param locale - A BCP 47 tag or a list of tags.
 * @param instant - The instant, used when a token needs `Intl`.
 * @throws {@link RangeError} When the pattern contains an unknown token.
 */
export function formatWithPattern({
    parts,
    pattern,
    locale,
    timeZone,
    instant,
}: {
    parts: DatePartsType;
    pattern: string;
    locale: string | readonly string[] | undefined;
    timeZone: string;
    instant: number;
}): string {
    let text = "";
    for (const piece of readPattern(pattern)) {
        text +=
            piece.kind === "literal"
                ? piece.text
                : formatToken({
                      token: piece.token,
                      parts,
                      locale,
                      timeZone,
                      instant,
                  });
    }

    return text;
}

function readLiteral({ pattern, index }: { pattern: string; index: number }): {
    text: string;
    nextIndex: number;
} {
    let text = "";
    let cursor = index + 1;
    while (cursor < pattern.length) {
        if (pattern[cursor] === "'") {
            if (pattern[cursor + 1] === "'") {
                text += "'";
                cursor += 2;
                continue;
            }

            return { text, nextIndex: cursor + 1 };
        }
        text += pattern[cursor] ?? "";
        cursor += 1;
    }

    return { text, nextIndex: cursor };
}

function isAsciiLetter(character: string): boolean {
    return (
        (character >= "A" && character <= "Z") ||
        (character >= "a" && character <= "z")
    );
}

/** @param instant - The instant passed to `Intl`. */
function formatToken({
    token,
    parts,
    locale,
    timeZone,
    instant,
}: {
    token: string;
    parts: DatePartsType;
    locale: string | readonly string[] | undefined;
    timeZone: string;
    instant: number;
}): string {
    const quarter = (Math.floor((parts.month - 1) / 3) + 1) as 1 | 2 | 3 | 4;
    switch (token) {
        case "G":
            return intlPart({
                instant,
                locale,
                timeZone,
                fields: { era: "short" },
                partType: "era",
            });
        case "GGGG":
            return intlPart({
                instant,
                locale,
                timeZone,
                fields: { era: "long" },
                partType: "era",
            });
        case "y":
            return String(parts.year);
        case "yy":
            return pad({ value: Math.abs(parts.year) % 100, width: 2 });
        case "yyyy":
            return pad({ value: parts.year, width: 4 });
        case "Y":
        case "YYYY": {
            const weekYear = ISOWeekOfDate({
                year: parts.year,
                month: parts.month,
                day: parts.day,
            }).weekYear;

            return token === "Y"
                ? String(weekYear)
                : pad({ value: weekYear, width: 4 });
        }
        case "Q":
            return String(quarter);
        case "QQ":
            return pad({ value: quarter, width: 2 });
        case "QQQ":
            return `Q${String(quarter)}`;
        case "QQQQ":
            return `${String(quarter)} quarter`;
        case "M":
            return String(parts.month);
        case "MM":
        case "LL":
            return pad({ value: parts.month, width: 2 });
        case "L":
            return String(parts.month);
        case "MMM":
        case "LLL":
            return intlPart({
                instant,
                locale,
                timeZone,
                fields: { month: "short" },
                partType: "month",
            });
        case "MMMM":
        case "LLLL":
            return intlPart({
                instant,
                locale,
                timeZone,
                fields: { month: "long" },
                partType: "month",
            });
        case "MMMMM":
            return intlPart({
                instant,
                locale,
                timeZone,
                fields: { month: "narrow" },
                partType: "month",
            });
        case "w":
            return String(
                weekOfDate({
                    year: parts.year,
                    month: parts.month,
                    day: parts.day,
                    weekStartsOn: 1,
                    minimumDaysInFirstWeek: 4,
                }).week,
            );
        case "ww":
            return pad({
                value: weekOfDate({
                    year: parts.year,
                    month: parts.month,
                    day: parts.day,
                    weekStartsOn: 1,
                    minimumDaysInFirstWeek: 4,
                }).week,
                width: 2,
            });
        case "d":
            return String(parts.day);
        case "dd":
            return pad({ value: parts.day, width: 2 });
        case "D":
            return String(
                dayOfYear({
                    year: parts.year,
                    month: parts.month,
                    day: parts.day,
                }),
            );
        case "DDD":
            return pad({
                value: dayOfYear({
                    year: parts.year,
                    month: parts.month,
                    day: parts.day,
                }),
                width: 3,
            });
        case "E":
        case "EEE":
            return intlPart({
                instant,
                locale,
                timeZone,
                fields: { weekday: "short" },
                partType: "weekday",
            });
        case "EEEE":
            return intlPart({
                instant,
                locale,
                timeZone,
                fields: { weekday: "long" },
                partType: "weekday",
            });
        case "EEEEE":
            return intlPart({
                instant,
                locale,
                timeZone,
                fields: { weekday: "narrow" },
                partType: "weekday",
            });
        case "e":
            return String(localWeekday({ parts, locale }));
        case "ee":
            return pad({ value: localWeekday({ parts, locale }), width: 2 });
        case "a":
            return intlPart({
                instant,
                locale,
                timeZone,
                fields: { hour: "numeric", hourCycle: "h12" },
                partType: "dayPeriod",
            });
        case "h":
        case "hh":
            return clock({ value: hour12(parts.hour), width: token.length });
        case "H":
        case "HH":
            return clock({ value: parts.hour, width: token.length });
        case "K":
        case "KK":
            return clock({ value: parts.hour % 12, width: token.length });
        case "k":
        case "kk":
            return clock({
                value: parts.hour === 0 ? 24 : parts.hour,
                width: token.length,
            });
        case "m":
        case "mm":
            return clock({ value: parts.minute, width: token.length });
        case "s":
        case "ss":
            return clock({ value: parts.second, width: token.length });
        case "S":
            return String(Math.floor(parts.millisecond / 100));
        case "SS":
            return pad({ value: Math.floor(parts.millisecond / 10), width: 2 });
        case "SSS":
            return pad({ value: parts.millisecond, width: 3 });
        case "X":
        case "XX":
        case "XXX":
            return offsetToken({
                offsetMinutes: parts.offsetMinutes,
                width: token.length,
                useZulu: true,
            });
        case "x":
        case "xx":
        case "xxx":
            return offsetToken({
                offsetMinutes: parts.offsetMinutes,
                width: token.length,
                useZulu: false,
            });
        case "O":
            return intlPart({
                instant,
                locale,
                timeZone,
                fields: { timeZoneName: "shortOffset" },
                partType: "timeZoneName",
            });
        case "OOOO":
            return intlPart({
                instant,
                locale,
                timeZone,
                fields: { timeZoneName: "longOffset" },
                partType: "timeZoneName",
            });
        case "z":
            return intlPart({
                instant,
                locale,
                timeZone,
                fields: { timeZoneName: "short" },
                partType: "timeZoneName",
            });
        case "zzzz":
            return intlPart({
                instant,
                locale,
                timeZone,
                fields: { timeZoneName: "long" },
                partType: "timeZoneName",
            });
        case "VV":
            return timeZone;
        default:
            throw new RangeError(
                `\`pattern\` must use a supported token; received ${JSON.stringify(token)}.`,
            );
    }
}

/**
 * @param hour - An hour from 0 through 23.
 * @returns The 1 through 12 hour used by `h`.
 */
function hour12(hour: number): number {
    const remainder = hour % 12;
    return remainder === 0 ? 12 : remainder;
}

/**
 * @param width - `1` leaves it unpadded and `2` pads it.
 * @returns Latin digits.
 */
function clock({ value, width }: { value: number; width: number }): string {
    return width === 1 ? String(value) : pad({ value, width: 2 });
}

/**
 * @param value - A non-negative integer.
 * @returns Latin digits padded with zeros.
 */
function pad({ value, width }: { value: number; width: number }): string {
    const text = String(Math.abs(Math.trunc(value))).padStart(width, "0");
    return value < 0 ? `-${text}` : text;
}

/**
 * @param offsetMinutes - Minutes east of UTC.
 * @param width - 1, 2, or 3, selecting the ISO offset width.
 * @param useZulu - Whether zero is `Z`.
 */
function offsetToken({
    offsetMinutes,
    width,
    useZulu,
}: {
    offsetMinutes: number;
    width: number;
    useZulu: boolean;
}): string {
    if (offsetMinutes === 0 && useZulu) return "Z";

    const sign = offsetMinutes < 0 ? "-" : "+";
    const absolute = Math.abs(Math.round(offsetMinutes));
    const hours = Math.floor(absolute / 60);
    const minutes = absolute % 60;
    if (width === 1) return `${sign}${String(hours).padStart(2, "0")}`;
    if (width === 2) {
        return `${sign}${String(hours).padStart(2, "0")}${String(minutes).padStart(2, "0")}`;
    }

    return `${sign}${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

function localWeekday({
    parts,
    locale,
}: {
    parts: DatePartsType;
    locale: string | readonly string[] | undefined;
}): number {
    const tag = typeof locale === "string" ? locale : locale?.[0];
    const firstDay = localeWeekInfo(tag).firstDay;
    return ((parts.weekday - firstDay + 7) % 7) + 1;
}

/**
 * @param locale - The locale, or the runtime default.
 * @param fields - `Intl` field options.
 * @param partType - The `formatToParts` type to keep.
 * @returns The localized text, or an empty string when the part is absent.
 */
function intlPart({
    instant,
    locale,
    timeZone,
    fields,
    partType,
}: {
    instant: number;
    locale: string | readonly string[] | undefined;
    timeZone: string;
    fields: Intl.DateTimeFormatOptions;
    partType: Intl.DateTimeFormatPartTypes;
}): string {
    const formatter = new Intl.DateTimeFormat(locale, { ...fields, timeZone });
    const part = formatter
        .formatToParts(instant)
        .find((item) => item.type === partType);

    return part?.value ?? "";
}
