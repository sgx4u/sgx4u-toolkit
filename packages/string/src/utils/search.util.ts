import { localeForIntl, type LocaleArgumentType } from "./locale.util.js";

/**
 * Lowercases `value` when `ignoreCase` is set.
 *
 * @param ignoreCase - Whether to fold case.
 */
export function foldSearchText({
    value,
    ignoreCase,
    locale,
}: {
    value: string;
    ignoreCase: boolean;
    locale: LocaleArgumentType | undefined;
}): string {
    if (!ignoreCase) return value;

    return value.toLocaleLowerCase(localeForIntl(locale));
}
