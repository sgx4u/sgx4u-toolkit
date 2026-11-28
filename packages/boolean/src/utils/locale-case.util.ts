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

/** A structurally invalid tag uses `toUpperCase()` instead of throwing. */
export function localeUpperCase({
    text,
    locale,
}: {
    text: string;
    locale: string;
}): string {
    try {
        return text.toLocaleUpperCase(locale);
    } catch {
        return text.toUpperCase();
    }
}
