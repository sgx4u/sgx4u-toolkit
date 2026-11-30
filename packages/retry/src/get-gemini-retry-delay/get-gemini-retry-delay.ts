import { readGeminiRetry } from "../utils/gemini-retry.util.js";

/**
 * Returns the Gemini retry delay in milliseconds.
 *
 * The body is a parsed JSON object. A `RetryInfo` detail supplies
 * `retryDelay` as a protobuf duration string such as `"14s"`. A
 * `QuotaFailure` whose `quotaId` contains `PerDay` returns `undefined`,
 * which means do not retry soon. Gemini sends no rate-limit headers, so
 * this is the only delay it provides. Malformed bodies return `undefined`.
 *
 * @example
 * getGeminiRetryDelay({
 *   error: {
 *     details: [
 *       {
 *         "@type": "type.googleapis.com/google.rpc.RetryInfo",
 *         retryDelay: "14s",
 *       },
 *     ],
 *   },
 * }); // 14000
 */
export function getGeminiRetryDelay(body: unknown): number | undefined {
    const decision = readGeminiRetry(body);
    return decision.kind === "delay" ? decision.delay : undefined;
}
