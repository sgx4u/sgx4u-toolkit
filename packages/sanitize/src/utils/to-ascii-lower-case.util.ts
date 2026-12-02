/**
 * Lowercases A–Z only, leaving every other code unit unchanged.
 *
 * Unlike `toLowerCase`, this cannot turn a non-ASCII character into an
 * ASCII one: a Kelvin sign stays a Kelvin sign and is not read as `k`.
 */
export function toASCIILowerCase(value: string): string {
    let result = "";
    for (const character of value) {
        result +=
            character >= "A" && character <= "Z"
                ? String.fromCharCode(character.charCodeAt(0) + 32)
                : character;
    }
    return result;
}
