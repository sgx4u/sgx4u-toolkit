import { assertString } from "../../utils/read-guard-options.util.js";
import { resolvedScriptNames } from "../utils/resolve-scripts.util.js";

/**
 * Returns the resolved script set of `text`, ignoring Common and Inherited.
 *
 * Names are Unicode Script long names, sorted. A mixed string lists every
 * explicit script that appears. A string with no script characters returns
 * an empty array.
 *
 * @throws {TypeError} When `text` is not a string.
 * @example
 * getScripts("ねガ"); // ["Hiragana", "Katakana"]
 */
export function getScripts(text: string): string[] {
    assertString(text, "text", "getScripts");
    return resolvedScriptNames(text);
}
