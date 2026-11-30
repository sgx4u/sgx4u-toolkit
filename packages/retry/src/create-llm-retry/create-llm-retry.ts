import { createRetry } from "../create-retry/create-retry.js";
import { getRateLimitReset } from "../get-rate-limit-reset/get-rate-limit-reset.js";
import { isRetryableStatus } from "../is-retryable-status/is-retryable-status.js";
import type {
    RetryFailureContextType,
    RetryInstanceType,
} from "../retry/retry.type.js";
import { isTimeoutError } from "../utils/abort-scope.util.js";
import { typeError } from "../utils/errors.util.js";
import { readGeminiRetry } from "../utils/gemini-retry.util.js";
import type { CreateLLMRetryOptionsType } from "./create-llm-retry.type.js";

/**
 * Returns `retry` with the `llm` preset and provider rate-limit delays.
 *
 * The preset retries 409 and 529 as well as the default statuses, and a
 * 403 whose rate-limit headers ask for a wait. The delay is the longest of
 * `Retry-After`, `getRateLimitReset`, a Gemini `RetryInfo` delay, and a
 * caller `getRetryDelay`. `maximumDelay` still caps that wait, so raise it
 * when a provider reset is longer than 30 seconds. A Gemini per-day quota,
 * or an Anthropic 429 whose body is a spend cap and whose headers give no
 * delay, is not retried. Pass `readBody` to enable those body checks.
 * `preset` is always `"llm"`. A caller `shouldRetry` replaces the default
 * decision.
 *
 * @throws {@link TypeError} When `options` is not an object, or an option has the wrong type.
 * @throws {@link RangeError} When a number option is out of range.
 * @example
 * const client = createLLMRetry();
 * await client.retry({ run: async () => "done" }); // "done"
 */
export function createLLMRetry(
    options: CreateLLMRetryOptionsType = {},
): RetryInstanceType {
    if (
        options === null ||
        typeof options !== "object" ||
        Array.isArray(options)
    ) {
        throw typeError({
            name: "options",
            requirement: "an object",
            received: options,
        });
    }

    if (
        options.readBody !== undefined &&
        typeof options.readBody !== "function"
    ) {
        throw typeError({
            name: "readBody",
            requirement: "a function",
            received: options.readBody,
        });
    }

    if (
        options.shouldRetry !== undefined &&
        typeof options.shouldRetry !== "function"
    ) {
        throw typeError({
            name: "shouldRetry",
            requirement: "a function",
            received: options.shouldRetry,
        });
    }

    if (
        options.getRetryDelay !== undefined &&
        typeof options.getRetryDelay !== "function"
    ) {
        throw typeError({
            name: "getRetryDelay",
            requirement: "a function",
            received: options.getRetryDelay,
        });
    }

    const readBody = options.readBody;
    const callerShouldRetry = options.shouldRetry;
    const callerGetRetryDelay = options.getRetryDelay;
    const respectRetryAfter = options.respectRetryAfter ?? true;
    const bodies = new WeakMap<Response, Promise<unknown>>();

    const readCachedBody = (
        response: Response,
    ): Promise<unknown> | undefined => {
        if (readBody === undefined) return undefined;

        const cached = bodies.get(response);
        if (cached !== undefined) return cached;

        const pending = Promise.resolve().then(() => readBody(response));
        bodies.set(response, pending);
        return pending;
    };

    const retryOptions = omitBodyReader(options);

    return createRetry({
        ...retryOptions,
        preset: "llm",
        shouldRetry: async (context) => {
            if (callerShouldRetry !== undefined) {
                return callerShouldRetry(context);
            }

            if (context.response !== undefined && readBody !== undefined) {
                const body = await readCachedBody(context.response);
                if (
                    body !== undefined &&
                    readGeminiRetry(body).kind === "stop"
                ) {
                    return false;
                }
                if (
                    body !== undefined &&
                    getRateLimitReset(context.response) === undefined &&
                    isSpendCapBody(body)
                ) {
                    return false;
                }
            }

            if (context.response !== undefined) {
                if (isRetryableStatus(context.response.status, "llm")) {
                    return true;
                }

                return (
                    context.response.status === 403 &&
                    getRateLimitReset(context.response) !== undefined
                );
            }

            return (
                context.error instanceof TypeError ||
                isTimeoutError(context.error)
            );
        },
        getRetryDelay: (context) =>
            providerDelay({
                context,
                respectRetryAfter,
                readCachedBody,
                callerGetRetryDelay,
            }),
    });
}

async function providerDelay({
    context,
    respectRetryAfter,
    readCachedBody,
    callerGetRetryDelay,
}: {
    context: RetryFailureContextType;
    respectRetryAfter: boolean;
    readCachedBody: (response: Response) => Promise<unknown> | undefined;
    callerGetRetryDelay: CreateLLMRetryOptionsType["getRetryDelay"];
}): Promise<number | undefined> {
    const delays: number[] = [];

    if (respectRetryAfter && context.response !== undefined) {
        const reset = getRateLimitReset(context.response);
        if (reset !== undefined) delays.push(reset.delay);

        const body = await readCachedBody(context.response);
        if (body !== undefined) {
            const gemini = readGeminiRetry(body);
            if (gemini.kind === "delay") delays.push(gemini.delay);
        }
    }

    if (callerGetRetryDelay !== undefined) {
        const callerDelay = await callerGetRetryDelay(context);
        if (callerDelay !== undefined) delays.push(callerDelay);
    }

    if (delays.length === 0) return undefined;

    return Math.max(...delays);
}

/**
 * Anthropic's spend-cap 429 sends no reset header. A body that says so
 * should not be retried on a timer.
 */
function isSpendCapBody(body: unknown): boolean {
    if (!isRecord(body)) return false;

    const error = isRecord(body.error) ? body.error : body;
    const type = typeof error.type === "string" ? error.type : "";
    const message = typeof error.message === "string" ? error.message : "";
    const text = `${type}\n${message}`.toLowerCase();

    return (
        text.includes("spend") ||
        text.includes("credit balance") ||
        text.includes("billing")
    );
}

function omitBodyReader(
    options: CreateLLMRetryOptionsType,
): Omit<CreateLLMRetryOptionsType, "readBody"> {
    const copy: CreateLLMRetryOptionsType = { ...options };
    delete copy.readBody;
    return copy;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}
