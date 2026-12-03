import { readCodePoint } from "../../utils/read-code-point.util.js";
import { confusablePrototype } from "../../utils/confusable-mapping.util.js";
import { assertString } from "../../utils/read-guard-options.util.js";

const defaultIgnorablePattern = /\p{Default_Ignorable_Code_Point}/gu;

/**
 * Returns the UTS #39 confusable skeleton of `text`.
 *
 * The skeleton is NFD, then every default-ignorable character removed (a
 * zero-width space, a soft hyphen, and the like), then each remaining
 * character replaced by its confusable prototype, then NFD again. It does not
 * apply the bidi skeleton. A few characters, such as `U+01C4`, map to a
 * prototype that has a prototype of its own, so a skeleton is for comparing
 * and is not a fixed point of this function.
 *
 * @throws {TypeError} When `text` is not a string.
 * @example
 * toConfusableSkeleton("a") === toConfusableSkeleton("\u0430"); // true
 */
export function toConfusableSkeleton(text: string): string {
    assertString(text, "text", "toConfusableSkeleton");

    const decomposed = text
        .normalize("NFD")
        .replace(defaultIgnorablePattern, "");
    let mapped = "";
    let index = 0;
    while (index < decomposed.length) {
        const current = readCodePoint(decomposed, index);
        if (current === undefined) break;
        mapped +=
            confusablePrototype(current.codePoint) ??
            decomposed.slice(index, current.nextIndex);
        index = current.nextIndex;
    }
    return mapped.normalize("NFD");
}
