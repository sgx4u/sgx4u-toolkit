import { toConfusableSkeleton } from "../to-confusable-skeleton/to-confusable-skeleton.js";
import {
    assertOptionsObject,
    assertString,
} from "../../utils/read-guard-options.util.js";
import type { AreConfusableOptions } from "./are-confusable.type.js";

/**
 * Reports whether two different strings have the same confusable skeleton.
 *
 * @throws {TypeError} When `options` is not an object, or either string is not a string.
 * @example
 * areConfusable({ first: "a", second: "\u0430" }); // true
 */
export function areConfusable(options: AreConfusableOptions): boolean {
    assertOptionsObject(options, "options", "areConfusable");
    assertString(options.first, "options.first", "areConfusable");
    assertString(options.second, "options.second", "areConfusable");
    if (options.first === options.second) return false;
    return (
        toConfusableSkeleton(options.first) ===
        toConfusableSkeleton(options.second)
    );
}
