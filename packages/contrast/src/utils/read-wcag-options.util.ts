import type {
    WCAGContrastLevelType,
    WCAGContrastUsageType,
} from "../types/wcag-contrast.type.js";
import { formatExpectedError } from "@sgx4u/internal";

/** `level` from a contrast call, or `"AA"` when it was omitted. */
export function readContrastLevel(
    value: unknown,
    functionName: string,
): WCAGContrastLevelType {
    if (value === undefined) return "AA";
    if (value === "AA" || value === "AAA") return value;

    throw new TypeError(
        formatExpectedError(functionName, "level", '"AA" or "AAA"', value),
    );
}

/** `usage` from a contrast call, or `"normal-text"` when it was omitted. */
export function readContrastUsage(
    value: unknown,
    functionName: string,
): WCAGContrastUsageType {
    if (value === undefined) return "normal-text";
    if (
        value === "normal-text" ||
        value === "large-text" ||
        value === "non-text"
    ) {
        return value;
    }

    throw new TypeError(
        formatExpectedError(
            functionName,
            "usage",
            '"normal-text", "large-text", or "non-text"',
            value,
        ),
    );
}
