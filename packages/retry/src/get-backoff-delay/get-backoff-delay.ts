import {
    defaultBackoffFactor,
    defaultMaximumDelayMilliseconds,
    defaultMinimumDelayMilliseconds,
} from "../constants/retry-defaults.constants.js";
import {
    assertDelayRange,
    assertNonNegativeNumber,
    assertPositiveInteger,
    assertPositiveNumber,
} from "../utils/assert-number.util.js";
import { rangeError, typeError } from "../utils/errors.util.js";
import type {
    GetBackoffDelayOptionsType,
    JitterModeType,
} from "./get-backoff-delay.type.js";

/**
 * Returns the delay before `attempt`, in milliseconds.
 *
 * The delay before attempt 1 is 0. Later attempts use
 * `minimumDelay * factor^(attempt - 2)`, capped at `maximumDelay`, then
 * jitter. The same options always return the same delay when `random` does.
 * `options` is not modified.
 *
 * @throws {@link TypeError} When `options` is not an object, or an option has the wrong type.
 * @throws {@link RangeError} When a number option is out of range, `minimumDelay` is greater than `maximumDelay`, or `random` does not return a finite number.
 * @example
 * getBackoffDelay({ attempt: 3, jitter: "none" }); // 1000
 */
export function getBackoffDelay(options: GetBackoffDelayOptionsType): number {
    const resolved = resolveBackoffOptions(options);
    const exponential = exponentialDelay(resolved);
    return applyJitter({
        delay: exponential,
        jitter: resolved.jitter,
        randomUnit: readRandomUnit(resolved.random),
    });
}

type ResolvedBackoffOptionsType = {
    attempt: number;
    minimumDelay: number;
    maximumDelay: number;
    factor: number;
    jitter: JitterModeType;
    random: () => number;
};

function resolveBackoffOptions(
    options: GetBackoffDelayOptionsType,
): ResolvedBackoffOptionsType {
    if (
        options === null ||
        typeof options !== "object" ||
        Array.isArray(options)
    ) {
        throw typeError({
            functionName: "getBackoffDelay",
            name: "options",
            requirement: "an object",
            received: options,
        });
    }

    const attempt = assertPositiveInteger({
        functionName: "getBackoffDelay",
        name: "options.attempt",
        value: options.attempt,
    });
    const minimumDelay =
        options.minimumDelay === undefined
            ? defaultMinimumDelayMilliseconds
            : assertNonNegativeNumber({
                  functionName: "getBackoffDelay",
                  name: "options.minimumDelay",
                  value: options.minimumDelay,
              });
    const maximumDelay =
        options.maximumDelay === undefined
            ? defaultMaximumDelayMilliseconds
            : assertNonNegativeNumber({
                  functionName: "getBackoffDelay",
                  name: "options.maximumDelay",
                  value: options.maximumDelay,
              });
    assertDelayRange({
        functionName: "getBackoffDelay",
        minimumDelay,
        maximumDelay,
    });

    const factor =
        options.factor === undefined
            ? defaultBackoffFactor
            : assertPositiveNumber({
                  functionName: "getBackoffDelay",
                  name: "options.factor",
                  value: options.factor,
              });
    const jitter = assertJitter(options.jitter);
    const random = options.random ?? Math.random;
    if (typeof random !== "function") {
        throw typeError({
            functionName: "getBackoffDelay",
            name: "options.random",
            requirement: "a function",
            received: random,
        });
    }

    return { attempt, minimumDelay, maximumDelay, factor, jitter, random };
}

/**
 * Delay before `attempt` with no jitter.
 *
 * Attempt 1 has not failed yet, so there is nothing to wait for. A product
 * that overflows is already past any finite cap.
 */
function exponentialDelay(options: ResolvedBackoffOptionsType): number {
    if (options.attempt <= 1) return 0;

    const exponent = options.attempt - 2;
    const raw = options.minimumDelay * options.factor ** exponent;
    if (!Number.isFinite(raw)) return options.maximumDelay;

    return Math.min(options.maximumDelay, Math.max(0, raw));
}

function readRandomUnit(random: () => number): number {
    const value = random();
    if (typeof value !== "number" || !Number.isFinite(value)) {
        throw rangeError({
            functionName: "getBackoffDelay",
            name: "options.random",
            requirement: "a function that returns a finite number",
            received: value,
        });
    }

    if (value < 0) return 0;
    if (value > 1) return 1;
    return value;
}

function applyJitter({
    delay,
    jitter,
    randomUnit,
}: {
    delay: number;
    jitter: JitterModeType;
    randomUnit: number;
}): number {
    if (jitter === "none" || delay === 0) return delay;
    if (jitter === "equal") return delay / 2 + randomUnit * (delay / 2);

    return randomUnit * delay;
}

function assertJitter(jitter: JitterModeType | undefined): JitterModeType {
    if (jitter === undefined) return "full";
    if (jitter === "full" || jitter === "equal" || jitter === "none") {
        return jitter;
    }

    throw typeError({
        functionName: "getBackoffDelay",
        name: "options.jitter",
        requirement: '"full", "equal", or "none"',
        received: jitter,
    });
}
