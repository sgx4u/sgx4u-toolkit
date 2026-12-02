/** ASCII whitespace as the HTML standard defines it. */
const asciiWhitespace = new Set(["\t", "\n", "\f", "\r", " "]);

/**
 * Returns every candidate URL in a `srcset` value.
 *
 * This follows the URL steps of the HTML standard's "parse a srcset
 * attribute" algorithm, so it finds the same URLs a browser would fetch.
 * A URL ends at whitespace. Trailing commas on a URL end its candidate.
 * Otherwise the descriptors run to the next comma outside parentheses.
 * Descriptors are skipped, not validated.
 */
export function readSrcsetURLs(value: string): string[] {
    const urls: string[] = [];
    let position = 0;

    while (position < value.length) {
        while (
            position < value.length &&
            (asciiWhitespace.has(value[position] as string) ||
                value[position] === ",")
        ) {
            position += 1;
        }

        const urlStart = position;
        while (
            position < value.length &&
            !asciiWhitespace.has(value[position] as string)
        ) {
            position += 1;
        }

        let url = value.slice(urlStart, position);
        if (url === "") {
            break;
        }

        if (url.endsWith(",")) {
            url = url.replace(/,+$/u, "");
        } else {
            position = skipDescriptors(value, position);
        }

        urls.push(url);
    }

    return urls;
}

/** Returns the position after the comma that ends the descriptors. */
function skipDescriptors(value: string, start: number): number {
    let isInsideParentheses = false;

    for (let position = start; position < value.length; position += 1) {
        const character = value[position];
        if (isInsideParentheses) {
            isInsideParentheses = character !== ")";
        } else if (character === "(") {
            isInsideParentheses = true;
        } else if (character === ",") {
            return position + 1;
        }
    }

    return value.length;
}
