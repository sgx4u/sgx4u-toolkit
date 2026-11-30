import type { FormatOctalArgumentsType } from "./format-octal.type.js";
import { toBase } from "../to-base/to-base.js";

/**
 * Formats an integer as octal. `prefix` defaults to `true`.
 */
export function formatOctal(
    formatOctalArguments: FormatOctalArgumentsType,
): string | undefined {
    return toBase({
        value: formatOctalArguments.value,
        base: 8,
        prefix: formatOctalArguments.prefix ?? true,
        minimumDigits: formatOctalArguments.minimumDigits ?? 1,
    });
}
