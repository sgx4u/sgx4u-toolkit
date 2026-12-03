import type { CaseNameType } from "../types/case-name.type.js";
import type { CaseConversionOptionsType } from "../types/case-conversion.type.js";
import type { TitleCaseStyleType } from "../types/string-unit.type.js";
import { readBoolean, readEnum } from "../utils/assertions.util.js";
import { formatExpectedError } from "@sgx4u/internal";

import { readLocale, type LocaleArgumentType } from "../utils/locale.util.js";
import { readOptionsCall } from "../utils/read-call.util.js";
import { toCamelCase } from "../to-camel-case/to-camel-case.js";
import { toCapitalCase } from "../to-capital-case/to-capital-case.js";
import { toConstantCase } from "../to-constant-case/to-constant-case.js";
import { toDotCase } from "../to-dot-case/to-dot-case.js";
import { toKebabCase } from "../to-kebab-case/to-kebab-case.js";
import { toLowerCase } from "../to-lower-case/to-lower-case.js";
import { toNoCase } from "../to-no-case/to-no-case.js";
import { toPascalCase } from "../to-pascal-case/to-pascal-case.js";
import { toPascalSnakeCase } from "../to-pascal-snake-case/to-pascal-snake-case.js";
import { toPathCase } from "../to-path-case/to-path-case.js";
import { toSentenceCase } from "../to-sentence-case/to-sentence-case.js";
import { toSnakeCase } from "../to-snake-case/to-snake-case.js";
import { toTitleCase } from "../to-title-case/to-title-case.js";
import { toTrainCase } from "../to-train-case/to-train-case.js";
import { toUpperCase } from "../to-upper-case/to-upper-case.js";
import type { ToTitleCaseOptionsType } from "../to-title-case/to-title-case.type.js";
import type { ConvertCaseOptionsType } from "./convert-case.type.js";

const caseNames = [
    "camel",
    "pascal",
    "snake",
    "kebab",
    "constant",
    "dot",
    "path",
    "train",
    "pascal-snake",
    "sentence",
    "title",
    "capital",
    "no-case",
    "lower",
    "upper",
] as const;

const titleStyles = ["capitalize-every-word", "apa", "chicago"] as const;

/**
 * Converts `value` to the named case.
 *
 * The input is not changed.
 *
 * @returns The converted string, or `undefined` when `value` is not a string.
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When `case` or `style` is not a known value, or `locale` is empty.
 */
export function convertCase(
    options: ConvertCaseOptionsType,
): string | undefined {
    const resolved = readOptionsCall({
        options,
        readOptions: readConvertCaseOptions,
    });
    if (resolved === undefined || typeof resolved.record.value !== "string") {
        return undefined;
    }

    return dispatchCase({
        value: resolved.record.value,
        options: resolved.options,
    });
}

/**
 * Reads and checks every option `convertCase` accepts.
 *
 * A bad `style` or `smallWords` throws even when `case` does not use it.
 *
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When `case` or `style` is not a known value, or `locale` is empty.
 */
function readConvertCaseOptions(record: Record<string, unknown>): {
    caseName: CaseNameType;
    locale: LocaleArgumentType | undefined;
    keepConsecutiveUppercase: boolean;
    mergeAmbiguousCharacters: boolean;
    style: TitleCaseStyleType;
    smallWords: readonly string[] | undefined;
} {
    return {
        caseName: readCaseName(record.case),
        locale: readLocale({
            value: record.locale,
            functionName: "convertCase",
        }),
        keepConsecutiveUppercase: readBoolean({
            name: "keepConsecutiveUppercase",
            value: record.keepConsecutiveUppercase,
            fallback: false,
            functionName: "convertCase",
        }),
        mergeAmbiguousCharacters: readBoolean({
            name: "mergeAmbiguousCharacters",
            value: record.mergeAmbiguousCharacters,
            fallback: false,
            functionName: "convertCase",
        }),
        style: readEnum({
            name: "style",
            value: record.style,
            allowed: titleStyles,
            fallback: "capitalize-every-word",
            functionName: "convertCase",
        }),
        smallWords: readSmallWords(record.smallWords),
    };
}

/** Sends `value` to the converter named by `caseName`. */
function dispatchCase({
    value,
    options,
}: {
    value: string;
    options: {
        caseName: CaseNameType;
        locale: LocaleArgumentType | undefined;
        keepConsecutiveUppercase: boolean;
        mergeAmbiguousCharacters: boolean;
        style: TitleCaseStyleType;
        smallWords: readonly string[] | undefined;
    };
}): string | undefined {
    const programming = programmingCaseOptions({
        value,
        locale: options.locale,
        keepConsecutiveUppercase: options.keepConsecutiveUppercase,
        mergeAmbiguousCharacters: options.mergeAmbiguousCharacters,
    });
    const withLocale = localeOptions({ value, locale: options.locale });
    if (options.caseName === "camel") return toCamelCase(programming);
    if (options.caseName === "pascal") return toPascalCase(programming);
    if (options.caseName === "snake") return toSnakeCase(programming);
    if (options.caseName === "kebab") return toKebabCase(programming);
    if (options.caseName === "constant") return toConstantCase(programming);
    if (options.caseName === "dot") return toDotCase(programming);
    if (options.caseName === "path") return toPathCase(programming);
    if (options.caseName === "train") return toTrainCase(programming);
    if (options.caseName === "pascal-snake") {
        return toPascalSnakeCase(programming);
    }

    if (options.caseName === "sentence") return toSentenceCase(withLocale);
    if (options.caseName === "title") {
        return toTitleCase(
            titleOptions({
                value,
                locale: options.locale,
                style: options.style,
                smallWords: options.smallWords,
            }),
        );
    }

    if (options.caseName === "capital") return toCapitalCase(withLocale);
    if (options.caseName === "no-case") return toNoCase(withLocale);
    if (options.caseName === "lower") return toLowerCase(withLocale);

    return toUpperCase(withLocale);
}

/**
 * Reads the required case name.
 *
 * @throws {@link TypeError} When `value` is missing or is not a string.
 * @throws {@link RangeError} When the string is not a known case.
 */
function readCaseName(value: unknown): CaseNameType {
    if (value === undefined) {
        throw new TypeError(
            formatExpectedError("convertCase", "case", "a string", value),
        );
    }

    return readEnum({
        name: "case",
        value,
        allowed: caseNames,
        fallback: "camel",
        functionName: "convertCase",
    });
}

/**
 * Reads an optional list of small words.
 *
 * @returns The list, or `undefined` when it was omitted.
 * @throws {@link TypeError} When `value` is present and is not a list of strings.
 */
function readSmallWords(value: unknown): readonly string[] | undefined {
    if (value === undefined) return undefined;
    if (!Array.isArray(value)) {
        throw new TypeError(
            formatExpectedError(
                "convertCase",
                "smallWords",
                "an array of strings",
                value,
            ),
        );
    }

    const words: string[] = [];
    for (let index = 0; index < value.length; index += 1) {
        const entry = value[index];
        if (typeof entry !== "string") {
            throw new TypeError(
                formatExpectedError(
                    "convertCase",
                    `smallWords[${index}]`,
                    "a string",
                    entry,
                ),
            );
        }

        words.push(entry);
    }

    return words;
}

/**
 * Builds programming-case options without setting an omitted locale to `undefined`.
 *
 * @param locale - Locale already checked, or `undefined` when omitted.
 * @param keepConsecutiveUppercase - Whether acronyms stay uppercase.
 * @param mergeAmbiguousCharacters - Whether letters and digits merge.
 */
function programmingCaseOptions({
    value,
    locale,
    keepConsecutiveUppercase,
    mergeAmbiguousCharacters,
}: {
    value: string;
    locale: LocaleArgumentType | undefined;
    keepConsecutiveUppercase: boolean;
    mergeAmbiguousCharacters: boolean;
}): CaseConversionOptionsType {
    const options: CaseConversionOptionsType = { value };
    if (locale !== undefined) {
        options.locale = locale;
    }

    if (keepConsecutiveUppercase) {
        options.keepConsecutiveUppercase = true;
    }

    if (mergeAmbiguousCharacters) {
        options.mergeAmbiguousCharacters = true;
    }

    return options;
}

/**
 * Builds locale options without setting an omitted locale to `undefined`.
 *
 * @param locale - Locale already checked, or `undefined` when omitted.
 */
function localeOptions({
    value,
    locale,
}: {
    value: string;
    locale: LocaleArgumentType | undefined;
}): { value: string; locale?: LocaleArgumentType } {
    if (locale === undefined) return { value };

    return { value, locale };
}

/**
 * Builds title-case options.
 *
 * @param locale - Locale already checked, or `undefined` when omitted.
 * @param smallWords - Caller list, or `undefined` for the style default.
 */
function titleOptions({
    value,
    locale,
    style,
    smallWords,
}: {
    value: string;
    locale: LocaleArgumentType | undefined;
    style: TitleCaseStyleType;
    smallWords: readonly string[] | undefined;
}): ToTitleCaseOptionsType {
    const options: ToTitleCaseOptionsType = { value, style };
    if (locale !== undefined) {
        options.locale = locale;
    }

    if (smallWords !== undefined) {
        options.smallWords = smallWords;
    }

    return options;
}
