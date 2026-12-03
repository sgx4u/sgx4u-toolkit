import { describeReceived } from "../describe-received/describe-received.js";

/**
 * Builds a thrown-error message that names the function, the parameter
 * or option path, what was expected, and the value that was received.
 *
 * @param functionName - The public function that is throwing, such as `take`.
 * @param parameterPath - The parameter or option path, such as `count` or
 * `options.maxAttempts`.
 * @param expected - What the argument must be, without a leading "to be".
 * @param value - The value the caller passed. It is labeled with
 * {@link describeReceived}.
 * @example
 * formatExpectedError("take", "count", "a non-negative integer", -1)
 * // 'take: expected "count" to be a non-negative integer, but received -1.'
 */
export function formatExpectedError(
    functionName: string,
    parameterPath: string,
    expected: string,
    value: unknown,
): string {
    return `${functionName}: expected "${parameterPath}" to be ${expected}, but received ${describeReceived(value)}.`;
}
