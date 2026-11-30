import {
    defaultRetryableStatuses,
    llmRetryableStatuses,
} from "../constants/retryable-statuses.constants.js";
import { typeError } from "../utils/errors.util.js";
import type { RetryPresetType } from "./is-retryable-status.type.js";

/**
 * Reports whether an HTTP status is retried for `preset`.
 *
 * `default` retries 408, 429, 500, 502, 503, and 504. `llm` also retries
 * 409 and Anthropic's 529 overloaded status. 403 is not retried here:
 * GitHub uses 403 for some rate limits, and that is decided from the
 * rate-limit headers. A non-integer status returns `false`.
 *
 * @throws {@link TypeError} When `preset` is not `"default"` or `"llm"`.
 * @example
 * isRetryableStatus(429); // true
 */
export function isRetryableStatus(
    status: number,
    preset: RetryPresetType = "default",
): boolean {
    if (preset !== "default" && preset !== "llm") {
        throw typeError({
            functionName: "isRetryableStatus",
            name: "preset",
            requirement: '"default" or "llm"',
            received: preset,
        });
    }

    if (typeof status !== "number" || !Number.isInteger(status)) return false;

    const statuses =
        preset === "llm" ? llmRetryableStatuses : defaultRetryableStatuses;
    return statuses.has(status);
}
