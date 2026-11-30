import { describeReceived, formatExpectedError } from "@sgx4u/internal";
import { maximumSequenceLength } from "../constants/number-defaults.constants.js";
import { addDecimal } from "./decimal-arithmetic.util.js";

/**
 * Builds `[start, end)` or `[start, end]` using decimal steps.
 *
 * Throws `RangeError` when `start`, `end`, or `step` is not finite, `step`
 * is zero or has the wrong sign, or the sequence would be longer than
 * {@link maximumSequenceLength}.
 */
export function createNumericSequence({
    start,
    end,
    step,
    includeEnd,
    functionName,
}: {
    start: number;
    end: number;
    step: number;
    includeEnd: boolean;
    functionName: string;
}): number[] {
    if (
        !Number.isFinite(start) ||
        !Number.isFinite(end) ||
        !Number.isFinite(step)
    ) {
        throw new RangeError(
            `${functionName}: expected "start", "end", and "step" to be finite numbers, but received start ${describeReceived(start)}, end ${describeReceived(end)}, step ${describeReceived(step)}.`,
        );
    }

    if (step === 0) {
        throw new RangeError(
            formatExpectedError(
                functionName,
                "step",
                "a non-zero number",
                step,
            ),
        );
    }

    if (start < end && step < 0) {
        throw new RangeError(
            `${functionName}: expected "step" to be positive when "start" is less than "end", but received ${describeReceived(step)}.`,
        );
    }

    if (start > end && step > 0) {
        throw new RangeError(
            `${functionName}: expected "step" to be negative when "start" is greater than "end", but received ${describeReceived(step)}.`,
        );
    }

    if (start === end) return includeEnd ? [start] : [];

    const values: number[] = [];
    let current = start;
    while (values.length <= maximumSequenceLength) {
        const pastEnd = step > 0 ? current > end : current < end;
        if (pastEnd) {
            break;
        }

        const onEnd = current === end;
        if (onEnd && !includeEnd) {
            break;
        }

        values.push(current);
        if (onEnd) {
            break;
        }

        const next = addDecimal({ first: current, second: step });
        if (next === undefined || Object.is(next, current)) {
            break;
        }
        current = next;
    }

    if (values.length > maximumSequenceLength) {
        throw new RangeError(
            `${functionName}: expected the range length to be at most ${String(maximumSequenceLength)}, but received ${describeReceived(values.length)}.`,
        );
    }

    return values;
}

/**
 * Builds a half-open bigint range. Throws `RangeError` for a zero step, the
 * wrong sign, or a length above {@link maximumSequenceLength}.
 */
export function createBigIntSequence({
    start,
    end,
    step,
    functionName,
}: {
    start: bigint;
    end: bigint;
    step: bigint;
    functionName: string;
}): bigint[] {
    if (step === 0n) {
        throw new RangeError(
            formatExpectedError(
                functionName,
                "step",
                "a non-zero bigint",
                step,
            ),
        );
    }

    if (start < end && step < 0n) {
        throw new RangeError(
            `${functionName}: expected "step" to be positive when "start" is less than "end", but received ${describeReceived(step)}.`,
        );
    }

    if (start > end && step > 0n) {
        throw new RangeError(
            `${functionName}: expected "step" to be negative when "start" is greater than "end", but received ${describeReceived(step)}.`,
        );
    }

    const values: bigint[] = [];
    for (
        let current = start;
        step > 0n ? current < end : current > end;
        current += step
    ) {
        values.push(current);
        if (values.length > maximumSequenceLength) {
            throw new RangeError(
                `${functionName}: expected the range length to be at most ${String(maximumSequenceLength)}, but received ${describeReceived(values.length)}.`,
            );
        }
    }

    return values;
}
