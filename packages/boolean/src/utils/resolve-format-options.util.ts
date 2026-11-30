import {
    booleanCapitalizations,
    booleanFormatStyles,
} from "../constants/format-styles.constants.js";
import type {
    BooleanCapitalizationType,
    BooleanFormatStyleType,
} from "../format-boolean/format-boolean.type.js";
import { formatExpectedError } from "@sgx4u/internal";

/** Style, locale, and capitalization after validation. */
export type ResolvedFormatOptionsType = {
    style: BooleanFormatStyleType;
    locale: string;
    capitalization: BooleanCapitalizationType;
};

/**
 * Validates format options and fills the defaults.
 *
 * `value` is not inspected. An omitted style is `"true-false"`, an omitted
 * locale is `"en"`, and an omitted capitalization is `"lower"`.
 *
 * @throws {@link TypeError} When a provided option is not one of the known values, or `locale` is not a string.
 */
export function resolveFormatOptions({
    style,
    locale,
    capitalization,
    functionName,
    stylePath,
    localePath,
    capitalizationPath,
}: {
    style: unknown;
    locale: unknown;
    capitalization: unknown;
    functionName: string;
    stylePath: string;
    localePath: string;
    capitalizationPath: string;
}): ResolvedFormatOptionsType {
    return {
        style: readStyle(style, functionName, stylePath),
        locale: readFormatLocale(locale, functionName, localePath),
        capitalization: readCapitalization(
            capitalization,
            functionName,
            capitalizationPath,
        ),
    };
}

/**
 * @returns `"true-false"` when omitted.
 * @throws {@link TypeError} When `style` is not a known style.
 */
function readStyle(
    style: unknown,
    functionName: string,
    stylePath: string,
): BooleanFormatStyleType {
    if (style === undefined) return "true-false";
    if (isBooleanFormatStyle(style)) return style;
    throw new TypeError(
        formatExpectedError(
            functionName,
            stylePath,
            `one of ${quotedList(booleanFormatStyles)}`,
            style,
        ),
    );
}

/**
 * @returns `"en"` when omitted.
 * @throws {@link TypeError} When `locale` is provided and is not a string.
 */
function readFormatLocale(
    locale: unknown,
    functionName: string,
    localePath: string,
): string {
    if (locale === undefined) return "en";
    if (typeof locale !== "string") {
        throw new TypeError(
            formatExpectedError(functionName, localePath, "a string", locale),
        );
    }

    return locale;
}

/**
 * @returns `"lower"` when omitted.
 * @throws {@link TypeError} When `capitalization` is not a known setting.
 */
function readCapitalization(
    capitalization: unknown,
    functionName: string,
    capitalizationPath: string,
): BooleanCapitalizationType {
    if (capitalization === undefined) return "lower";
    if (isBooleanCapitalization(capitalization)) return capitalization;
    throw new TypeError(
        formatExpectedError(
            functionName,
            capitalizationPath,
            `one of ${quotedList(booleanCapitalizations)}`,
            capitalization,
        ),
    );
}

function isBooleanFormatStyle(value: unknown): value is BooleanFormatStyleType {
    return booleanFormatStyles.some((style) => style === value);
}

function isBooleanCapitalization(
    value: unknown,
): value is BooleanCapitalizationType {
    return booleanCapitalizations.some(
        (capitalization) => capitalization === value,
    );
}

function quotedList(values: readonly string[]): string {
    const quoted = values.map((value) => JSON.stringify(value));

    return `${quoted.slice(0, -1).join(", ")}, or ${quoted.slice(-1).join("")}`;
}
