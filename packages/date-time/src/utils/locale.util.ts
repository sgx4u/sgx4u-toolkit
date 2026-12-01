import { rangeError, typeError } from "./error.util.js";

/**
 * Guards a locale passed by a caller or by `createDateTime`.
 *
 * An omitted locale uses the runtime default and does not throw.
 *
 * @param locale - A BCP 47 tag, a list of tags, or `undefined`.
 * @param parameterPath - The parameter or option path, such as `locale` or
 * `config.locale`.
 * @throws {@link TypeError} When `locale` is not a string or a list of strings.
 * @throws {@link RangeError} When a tag is not a BCP 47 language tag.
 */
export function assertLocale({
    functionName,
    locale,

    parameterPath = "locale",
}: {
    locale: string | readonly string[] | undefined;
    functionName: string;
    parameterPath?: string | undefined;
}): void {
    if (locale === undefined) return;
    if (typeof locale === "string") {
        assertLocaleTag({ tag: locale, functionName, parameterPath });
        return;
    }

    if (!Array.isArray(locale) || locale.length === 0) {
        throw typeError({
            functionName,

            argumentName: parameterPath,
            requirement: "a BCP 47 language tag or a list of tags",
            value: locale,
        });
    }

    for (let index = 0; index < locale.length; index += 1) {
        const tag = locale[index];
        if (typeof tag !== "string") {
            throw typeError({
                functionName,

                argumentName: `${parameterPath}[${String(index)}]`,
                requirement: "a BCP 47 language tag",
                value: tag,
            });
        }

        assertLocaleTag({
            tag,
            functionName,
            parameterPath: `${parameterPath}[${String(index)}]`,
        });
    }
}

/**
 * @param tag - One BCP 47 tag.
 * @throws {@link RangeError} When `Intl` rejects the tag.
 */
function assertLocaleTag({
    tag,
    functionName,
    parameterPath,
}: {
    tag: string;
    functionName: string;
    parameterPath: string;
}): void {
    if (tag === "") {
        throw rangeError({
            functionName,

            argumentName: parameterPath,
            requirement: "a BCP 47 language tag",
            value: tag,
        });
    }

    try {
        Intl.getCanonicalLocales(tag);
    } catch {
        throw rangeError({
            functionName,

            argumentName: parameterPath,
            requirement: "a BCP 47 language tag",
            value: tag,
        });
    }
}
