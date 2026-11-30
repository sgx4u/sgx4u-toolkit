import { parseDurationText } from "@sgx4u/date-time";
import { clockDurationToMilliseconds } from "./clock-duration.util.js";

const retryInfoType = "type.googleapis.com/google.rpc.RetryInfo";
const quotaFailureType = "type.googleapis.com/google.rpc.QuotaFailure";

/** What a Gemini error body says about retrying. */
export type GeminiRetryReadType =
    { kind: "delay"; delay: number } | { kind: "stop" } | { kind: "none" };

/**
 * Reads a Gemini `RESOURCE_EXHAUSTED` body.
 *
 * `stop` means a `QuotaFailure` violation id contains `PerDay`: do not
 * retry soon. `delay` is the `RetryInfo.retryDelay` protobuf duration.
 * `none` means the body has neither.
 */
export function readGeminiRetry(body: unknown): GeminiRetryReadType {
    const details = readErrorDetails(body);
    if (details === undefined) return { kind: "none" };

    let delay: number | undefined;
    let dailyQuota = false;

    for (const detail of details) {
        if (!isRecord(detail)) continue;

        const detailType = detail["@type"];
        if (
            detailType === quotaFailureType &&
            hasPerDayQuota(detail.violations)
        ) {
            dailyQuota = true;
        }

        if (
            detailType === retryInfoType &&
            typeof detail.retryDelay === "string"
        ) {
            const duration = parseDurationText(detail.retryDelay);
            if (duration !== undefined) {
                const milliseconds = clockDurationToMilliseconds(duration);
                if (milliseconds !== undefined) delay = milliseconds;
            }
        }
    }

    if (dailyQuota) return { kind: "stop" };
    if (delay !== undefined) return { kind: "delay", delay };

    return { kind: "none" };
}

function readErrorDetails(body: unknown): readonly unknown[] | undefined {
    if (!isRecord(body) || !isRecord(body.error)) return undefined;
    if (!Array.isArray(body.error.details)) return undefined;

    return body.error.details;
}

function hasPerDayQuota(violations: unknown): boolean {
    if (!Array.isArray(violations)) return false;

    return violations.some((violation) => {
        if (!isRecord(violation)) return false;
        return (
            typeof violation.quotaId === "string" &&
            violation.quotaId.includes("PerDay")
        );
    });
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}
