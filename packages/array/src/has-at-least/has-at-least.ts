import type { HasAtLeastParamsType } from "./has-at-least.type.js";
import { readParams } from "../utils/params.util.js";

/**
 * Reports whether an array has at least `count` items.
 *
 * `array.length >= count` decides the result. The array is not mutated.
 * A non-array `array`, a `count` that is not a finite number, and a
 * non-object argument all return `false`. This function does not throw.
 */
export function hasAtLeast(params: HasAtLeastParamsType): boolean;
/**
 * @returns `false` when `params` is not an object.
 */
export function hasAtLeast(
    params:
        null | undefined | string | number | boolean | bigint | symbol | object,
): false;
export function hasAtLeast(params: unknown): boolean {
    const parsed = readParams<HasAtLeastParamsType>(params);
    if (parsed === undefined) return false;
    if (!Array.isArray(parsed.array)) return false;
    if (typeof parsed.count !== "number" || !Number.isFinite(parsed.count))
        return false;
    return parsed.array.length >= parsed.count;
}
