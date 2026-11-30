import { readCodePoint } from "../../utils/read-code-point.util.js";
import { confusablePrototype } from "../../utils/confusable-mapping.util.js";
import { assertString } from "../../utils/read-guard-options.util.js";

/**
 * Returns the UTS #39 confusable skeleton of `text`.
 *
 * The skeleton is NFD, then each character replaced by its confusable
 * prototype, then NFD again. It does not apply the bidi skeleton.
 *
 * @throws {TypeError} When `text` is not a string.
 * @example
 * toConfusableSkeleton("a") === toConfusableSkeleton("\u0430"); // true
 */
export function toConfusableSkeleton(text: string): string {
    assertString(text, "text", "toConfusableSkeleton");

    const decomposed = text.normalize("NFD");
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
