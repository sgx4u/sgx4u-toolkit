/**
 * Shannon entropy of `value` in bits per character, over its UTF-16 code
 * units: 0 for one repeated character, at most log2 of the length.
 */
export function measureShannonEntropy(value: string): number {
    const counts = new Map<string, number>();
    for (let index = 0; index < value.length; index += 1) {
        const character = value.charAt(index);
        counts.set(character, (counts.get(character) ?? 0) + 1);
    }

    let entropy = 0;
    for (const count of counts.values()) {
        const share = count / value.length;
        entropy -= share * Math.log2(share);
    }
    return entropy;
}
