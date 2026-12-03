import { rightToLeftScriptNames } from "../data/character-class.data.js";
import { scriptPattern } from "./script-pattern.util.js";

let rightToLeftLetterPattern: RegExp | undefined;

/**
 * Reports whether `text` contains a letter of a right-to-left script.
 *
 * Only letters count. ALM (U+061C), the Arabic number signs, and other
 * format characters carry Script=Arabic too, so a script-only test would let
 * ALM alone mark Latin text as right-to-left and keep the marks it should
 * strip.
 */
export function hasRightToLeftScript(text: string): boolean {
    // The lookahead intersects each script with \p{L} without the v flag,
    // which older Safari versions do not parse.
    rightToLeftLetterPattern ??= new RegExp(
        `(?=\\p{L})(?:${rightToLeftScriptNames
            .filter(
                (scriptName) =>
                    scriptPattern("Script", scriptName) !== undefined,
            )
            .map((scriptName) => `\\p{Script=${scriptName}}`)
            .join("|")})`,
        "u",
    );
    return rightToLeftLetterPattern.test(text);
}
