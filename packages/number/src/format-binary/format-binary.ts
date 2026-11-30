import type { FormatBinaryArgumentsType } from "./format-binary.type.js";
import { toBase } from "../to-base/to-base.js";

/**
 * Formats an integer as binary. `prefix` defaults to `true`.
 */
export function formatBinary(
    formatBinaryArguments: FormatBinaryArgumentsType,
): string | undefined {
    return toBase({
        value: formatBinaryArguments.value,
        base: 2,
        prefix: formatBinaryArguments.prefix ?? true,
        minimumDigits: formatBinaryArguments.minimumDigits ?? 1,
    });
}
