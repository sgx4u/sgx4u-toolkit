/**
 * Whether `pattern` uses a feature Anthropic strict mode rejects.
 *
 * The rejected features are backreferences (`\1`, `\k<name>`), lookaround
 * (`(?=`, `(?!`, `(?<=`, `(?<!`), and word boundaries (`\b`, `\B`).
 * `\b` inside a character class is a backspace and is allowed. The scan
 * does not compile the pattern.
 */
export function patternUsesUnsupportedFeatures(pattern: string): boolean {
    let index = 0;
    let inClass = false;

    while (index < pattern.length) {
        const character = pattern[index];
        if (character === undefined) return false;

        if (character === "\\") {
            const next = pattern[index + 1];
            if (next === undefined) return false;
            if (!inClass && (next === "b" || next === "B")) return true;
            if (!inClass && next >= "1" && next <= "9") return true;
            if (next === "k") return true;
            index += 2;
            continue;
        }

        if (character === "[" && !inClass) {
            inClass = true;
            index += 1;
            continue;
        }

        if (character === "]" && inClass) {
            inClass = false;
            index += 1;
            continue;
        }

        if (!inClass && character === "(" && pattern[index + 1] === "?") {
            const flag = pattern[index + 2];
            if (flag === "=" || flag === "!") return true;
            if (flag === "<") {
                const lookbehind = pattern[index + 3];
                if (lookbehind === "=" || lookbehind === "!") return true;
            }
        }

        index += 1;
    }

    return false;
}
