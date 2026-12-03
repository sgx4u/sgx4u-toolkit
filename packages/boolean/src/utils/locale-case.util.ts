/**
 * Folds an English token the way the default lists are stored.
 *
 * `İ` is replaced before `toLowerCase()`. Turkish and Azeri uppercase turns
 * `i` into `İ`, and `İ.toLowerCase()` is `i` plus a combining dot, not `i`.
 * `formatBoolean` writes that `İ` inside `disabled` when `locale` is `tr`
 * or `az` and `capitalization` is `"upper"`. English tokens stay on this
 * fold even when a locale is set, so ASCII `DISABLED` still matches under
 * Turkish rules. Locale case folding would turn that `I` into dotless `ı`.
 */
export function foldEnglishToken({
    token,
    caseSensitive,
}: {
    token: string;
    caseSensitive: boolean;
}): string {
    const canonical = toCanonicalComposition(token);
    if (caseSensitive) return canonical;

    const lowered = canonical.replaceAll("İ", "i").toLowerCase();
    return toCanonicalComposition(lowered);
}

/**
 * Folds a locale or custom word the way those sets are stored.
 *
 * `locale` selects `toLocaleLowerCase` so Turkish `I` and `İ` follow that
 * language. An omitted locale uses `toLowerCase()`, matching English tokens
 * except for the dotted capital `İ` handled by `foldEnglishToken`.
 */
export function foldLocaleToken({
    token,
    caseSensitive,
    locale,
}: {
    token: string;
    caseSensitive: boolean;
    locale: string | undefined;
}): string {
    const canonical = toCanonicalComposition(token);
    if (caseSensitive) return canonical;

    const lowered =
        locale === undefined
            ? canonical.toLowerCase()
            : localeLowerCase({ text: canonical, locale });

    return toCanonicalComposition(lowered);
}

/**
 * NFC form of `text`.
 *
 * `sí` and `s` plus a combining acute are the same word. Hangul syllables
 * and their jamo spellings are too. Comparison uses this form on both sides.
 */
export function toCanonicalComposition(text: string): string {
    return text.normalize("NFC");
}

/**
 * `toLocaleLowerCase` throws `RangeError` when `locale` is structurally
 * invalid, such as `""` or `fr_FR`. That tag is ordinary data, so the
 * result falls back to `toLowerCase()`.
 */
export function localeLowerCase({
    text,
    locale,
}: {
    text: string;
    locale: string;
}): string {
    try {
        return text.toLocaleLowerCase(locale);
    } catch {
        return text.toLowerCase();
    }
}
