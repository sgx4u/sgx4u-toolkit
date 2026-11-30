/**
 * Reads a finite decimal from header text.
 *
 * The whole trimmed value must be the number. Anything else, including
 * units and an HTTP date, returns `undefined`.
 */
export function parseDecimal(value: string): number | undefined {
    const trimmed = value.trim();
    if (!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(trimmed)) return undefined;

    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed)) return undefined;

    return parsed;
}
