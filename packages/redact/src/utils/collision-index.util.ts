/** Windows of one length that start with one character, and where reading resumes. */
interface WindowSetType {
    firstCharacter: string;
    length: number;
    /** Position in the whole text of the next window start to read. */
    nextStart: number;
    windows: Set<string>;
}

/** Tells whether a placeholder already appears in the text received so far. */
export interface CollisionCheckType {
    append: (chunk: string) => void;
    includes: (placeholder: string) => boolean;
}

/**
 * Answers "does the text contain this placeholder" without searching the
 * whole text for each placeholder.
 *
 * A placeholder's first character and length pick a set of every text
 * window that could equal it, read once. Appended text is read only for
 * the sets that already exist, so a stream stays linear in its input.
 */
export class CollisionIndex implements CollisionCheckType {
    readonly #chunks: string[];
    #length: number;
    /** The last characters before the newest chunk, for windows across chunks. */
    #tail = "";
    #longestLength = 0;
    readonly #windowSets = new Map<string, WindowSetType>();

    constructor(text: string) {
        this.#chunks = [text];
        this.#length = text.length;
    }

    append(chunk: string): void {
        const region = this.#tail + chunk;
        const regionStart = this.#length - this.#tail.length;
        for (const windowSet of this.#windowSets.values()) {
            readWindows({ windowSet, text: region, offset: regionStart });
        }

        this.#chunks.push(chunk);
        this.#length += chunk.length;
        this.#tail = region.slice(
            Math.max(0, region.length - this.#longestLength + 1),
        );
    }

    includes(placeholder: string): boolean {
        const { length } = placeholder;
        const firstCharacter = placeholder.charAt(0);
        const key = `${String(length)}:${firstCharacter}`;
        let windowSet = this.#windowSets.get(key);

        if (windowSet === undefined) {
            windowSet = {
                firstCharacter,
                length,
                nextStart: 0,
                windows: new Set(),
            };
            this.#windowSets.set(key, windowSet);
            readWindows({ windowSet, text: this.#flatten(), offset: 0 });
            if (length > this.#longestLength) {
                this.#longestLength = length;
                const text = this.#flatten();
                this.#tail = text.slice(Math.max(0, text.length - length + 1));
            }
        }

        return windowSet.windows.has(placeholder);
    }

    /** Joins the chunks once, so a later new set does not join them again. */
    #flatten(): string {
        if (this.#chunks.length > 1) {
            this.#chunks.splice(0, this.#chunks.length, this.#chunks.join(""));
        }
        return this.#chunks[0] as string;
    }
}

/** Adds every window of `text` that starts at or after `windowSet.nextStart`. */
function readWindows({
    windowSet,
    text,
    offset,
}: {
    windowSet: WindowSetType;
    text: string;
    offset: number;
}): void {
    const { firstCharacter, length } = windowSet;
    const lastStart = text.length - length;
    let position = text.indexOf(
        firstCharacter,
        Math.max(0, windowSet.nextStart - offset),
    );
    while (position !== -1 && position <= lastStart) {
        windowSet.windows.add(text.slice(position, position + length));
        position = text.indexOf(firstCharacter, position + 1);
    }
    windowSet.nextStart = Math.max(windowSet.nextStart, offset + lastStart + 1);
}
