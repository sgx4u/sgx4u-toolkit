import { not } from "../not/not.js";

/**
 * Flips a primitive boolean, with the same result as `not`.
 *
 * The result is the same as `not`. `toggle` is the everyday name. A value
 * that is not a primitive boolean returns `undefined`. The function never
 * throws.
 *
 * @example
 * toggle(false); // true
 */
export function toggle(value: unknown): boolean | undefined {
    return not(value);
}
