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
        style: readChoice({
            value: style,
            choices: booleanFormatStyles,
            defaultChoice: "true-false",
            functionName,
            path: stylePath,
        }),
        locale: readFormatLocale(locale, functionName, localePath),
        capitalization: readChoice({
            value: capitalization,
            choices: booleanCapitalizations,
            defaultChoice: "lower",
            functionName,
            path: capitalizationPath,
        }),
    };
}

/**
 * The member of `choices` that equals `value`, or `defaultChoice` when
 * `value` is omitted.
 *
 * @throws {@link TypeError} When `value` is provided and is not in `choices`.
 */
function readChoice<Choice extends string>({
    value,
    choices,
    defaultChoice,
    functionName,
    path,
}: {
    value: unknown;
    choices: readonly Choice[];
    defaultChoice: Choice;
    functionName: string;
    path: string;
}): Choice {
    if (value === undefined) return defaultChoice;

    const choice = choices.find((candidate) => candidate === value);
    if (choice !== undefined) return choice;

    throw new TypeError(
        formatExpectedError(
            functionName,
            path,
            `one of ${quotedList(choices)}`,
            value,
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

function quotedList(values: readonly string[]): string {
    const quoted = values.map((value) => JSON.stringify(value));

    return `${quoted.slice(0, -1).join(", ")}, or ${quoted.slice(-1).join("")}`;
}
