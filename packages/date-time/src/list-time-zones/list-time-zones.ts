/**
 * Returns the IANA time zones this runtime knows.
 *
 * An older runtime without `Intl.supportedValuesOf` returns an empty list.
 *
 * @example
 * listTimeZones().includes("Africa/Abidjan"); // true
 */
export function listTimeZones(): string[] {
    const intl = Intl as unknown as {
        supportedValuesOf?: (key: "timeZone") => string[];
    };
    if (typeof intl.supportedValuesOf !== "function") return [];

    return intl.supportedValuesOf("timeZone");
}
