const patternByKey = new Map<string, RegExp | undefined>();

/**
 * The property escape for one Unicode `property` value, or `undefined` when
 * this JavaScript engine does not know the script.
 *
 * The generated script list follows Unicode 17.0.0. An engine with older
 * Unicode data, such as Node 22.12 with Unicode 16, throws `SyntaxError` for
 * a script added since, which would make every guard call throw. Such a
 * script's characters are unassigned to that engine, so skipping the name
 * loses nothing it could have matched.
 */
export function scriptPattern(
    property: "Script" | "Script_Extensions",
    scriptName: string,
): RegExp | undefined {
    const key = `${property}=${scriptName}`;
    if (!patternByKey.has(key)) {
        try {
            patternByKey.set(key, new RegExp(`\\p{${key}}`, "u"));
        } catch {
            patternByKey.set(key, undefined);
        }
    }
    return patternByKey.get(key);
}
