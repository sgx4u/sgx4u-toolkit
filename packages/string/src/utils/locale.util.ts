import { formatExpectedError } from "@sgx4u/internal";

/** A locale argument accepted by `Intl`. */
export type LocaleArgumentType = string | readonly string[];

/**
 * Reads a locale option.
 *
 * An omitted locale stays `undefined` so `Intl` uses the runtime locale on
 * that call. A locale `Intl` does not recognize is kept: `Intl` falls back.
 * An empty string is a programming mistake.
 *
 * @throws {@link TypeError} When `value` is present and is not a string or a list of strings.
 * @throws {@link RangeError} When a string is empty, or the list is empty or contains an empty string.
 */
export function readLocale({
    value,
    functionName,
    parameterPath = "locale",
}: {
    value: unknown;
    functionName: string;
    parameterPath?: string | undefined;
}): LocaleArgumentType | undefined {
    if (value === undefined) return undefined;
    if (typeof value === "string") {
        if (value.length === 0) {
            throw new RangeError(
                formatExpectedError(
                    functionName,
                    parameterPath,
                    "a non-empty string",
                    value,
                ),
            );
        }

        return value;
    }

    if (Array.isArray(value)) {
        if (value.length === 0) {
            throw new RangeError(
                formatExpectedError(
                    functionName,
                    parameterPath,
                    "a non-empty list of language tags",
                    value,
                ),
            );
        }

        const locales: string[] = [];
        for (let index = 0; index < value.length; index += 1) {
            const entry = value[index];
            if (typeof entry !== "string") {
                throw new TypeError(
                    formatExpectedError(
                        functionName,
                        `${parameterPath}[${String(index)}]`,
                        "a string",
                        entry,
                    ),
                );
            }

            if (entry.length === 0) {
                throw new RangeError(
                    formatExpectedError(
                        functionName,
                        `${parameterPath}[${String(index)}]`,
                        "a non-empty string",
                        entry,
                    ),
                );
            }

            locales.push(entry);
        }

        return locales;
    }

    throw new TypeError(
        formatExpectedError(
            functionName,
            parameterPath,
            "a string or a list of strings",
            value,
        ),
    );
}

/**
 * Copies a locale into the mutable list `Intl` constructors accept.
 *
 * @param locale - A locale already checked by `readLocale`, or `undefined`.
 */
export function localeForIntl(
    locale: LocaleArgumentType | undefined,
): Intl.LocalesArgument | undefined {
    if (locale === undefined || typeof locale === "string") return locale;

    return [...locale];
}
