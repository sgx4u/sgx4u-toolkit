import { unicodeScriptNames } from "../data/script-names.data.js";
import { scriptPattern } from "./script-pattern.util.js";

const scriptByCodePoint = new Map<number, string | undefined>();

/**
 * UTS #39 requires the joiner context to be a single script after Common and
 * Inherited characters are ignored.
 */
export function isSingleExplicitScript(codePoints: readonly number[]): boolean {
    let scriptName: string | undefined;
    for (const codePoint of codePoints) {
        const found = explicitScript(codePoint);
        if (found === undefined) continue;
        if (scriptName === undefined) {
            scriptName = found;
            continue;
        }
        if (scriptName !== found) return false;
    }
    return scriptName !== undefined;
}

/**
 * The Script property of `codePoint`, ignoring Common, Inherited, and Unknown.
 *
 * The result is cached. Joiner rules ask for this only for the few characters
 * around a joiner, not for every character of the string.
 */
export function explicitScript(codePoint: number): string | undefined {
    if (scriptByCodePoint.has(codePoint)) {
        return scriptByCodePoint.get(codePoint);
    }
    if (codePoint >= 0xd800 && codePoint <= 0xdfff) {
        scriptByCodePoint.set(codePoint, undefined);
        return undefined;
    }

    const character = String.fromCodePoint(codePoint);
    let found: string | undefined;
    for (const scriptName of unicodeScriptNames) {
        if (scriptPattern("Script", scriptName)?.test(character)) {
            found = scriptName;
            break;
        }
    }
    scriptByCodePoint.set(codePoint, found);
    return found;
}
