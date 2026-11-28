import {
    booleanCapitalizations,
    booleanFormatStyles,
} from "../constants/format-styles.constants.js";
import type {
    BooleanCapitalizationType,
    BooleanFormatStyleType,
} from "../types/format-options.type.js";
import { describeReceived } from "./describe-received.util.js";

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
 * @throws {TypeError} When a provided option is not one of the known values, or `locale` is not a string.
 */
export function resolveFormatOptions({
    style,
    locale,
    capitalization,
}: {
    style: unknown;
    locale: unknown;
    capitalization: unknown;
}): ResolvedFormatOptionsType {
    return {
        style: readStyle(style),
        locale: readFormatLocale(locale),
        capitalization: readCapitalization(capitalization),
    };
}

/**
 * @returns `"true-false"` when omitted.
 * @throws {TypeError} When `style` is not a known style.
 */
function readStyle(style: unknown): BooleanFormatStyleType {
    if (style === undefined) return "true-false";
    if (isBooleanFormatStyle(style)) return style;
    throw new TypeError(
        `style must be one of ${quotedList(booleanFormatStyles)}. Received ${describeReceived(style)}.`,
    );
}

/**
 * @returns `"en"` when omitted.
 * @throws {TypeError} When `locale` is provided and is not a string.
 */
function readFormatLocale(locale: unknown): string {
    if (locale === undefined) return "en";
    if (typeof locale !== "string") {
        throw new TypeError(
            `locale must be a string. Received ${describeReceived(locale)}.`,
        );
    }

    return locale;
}

/**
 * @returns `"lower"` when omitted.
 * @throws {TypeError} When `capitalization` is not a known setting.
 */
function readCapitalization(
    capitalization: unknown,
): BooleanCapitalizationType {
    if (capitalization === undefined) return "lower";
    if (isBooleanCapitalization(capitalization)) return capitalization;
    throw new TypeError(
        `capitalization must be one of ${quotedList(booleanCapitalizations)}. Received ${describeReceived(capitalization)}.`,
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
    if (quoted.length < 2) return quoted.join("");

    const leading = quoted.slice(0, -1);
    const last = quoted[quoted.length - 1];

    return `${leading.join(", ")}, or ${last ?? ""}`;
}
