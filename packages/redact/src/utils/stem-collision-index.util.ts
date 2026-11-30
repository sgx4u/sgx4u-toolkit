import type { CollisionCheckType } from "./collision-index.util.js";

/** How far past its stem a placeholder may run and still be tracked. */
const longestSuffixLength = 32;

/** Windows that start with one stem, and where reading resumes. */
interface StemWindowsType {
    stem: string;
    /** Position in the whole text of the next stem occurrence to read. */
    nextStart: number;
    windows: Set<string>;
}

/**
 * Answers "has the stream received this placeholder" with memory that
 * grows with placeholder lookalikes, not with the text.
 *
 * Every placeholder of an entity type starts with a stem, such as
 * `<EMAIL_ADDRESS_`. Only text that starts with a stem is kept, as the
 * windows up to 32 characters past it; the rest of the text is dropped
 * once read, except a short tail. A placeholder that matches no stem is
 * checked against the tail only.
 */
export class StemCollisionIndex implements CollisionCheckType {
    readonly #stemWindows: StemWindowsType[];
    readonly #tailLength: number;
    #tail = "";
    #length = 0;

    constructor(stems: readonly string[]) {
        this.#stemWindows = stems.map((stem) => ({
            stem,
            nextStart: 0,
            windows: new Set(),
        }));
        this.#tailLength =
            Math.max(0, ...stems.map((stem) => stem.length)) +
            longestSuffixLength;
    }

    append(chunk: string): void {
        const region = this.#tail + chunk;
        const regionStart = this.#length - this.#tail.length;
        for (const stemWindows of this.#stemWindows) {
            readStemWindows({ stemWindows, text: region, offset: regionStart });
        }

        this.#length += chunk.length;
        this.#tail = region.slice(
            Math.max(0, region.length - this.#tailLength),
        );
    }

    includes(placeholder: string): boolean {
        if (this.#tail.includes(placeholder)) return true;

        return this.#stemWindows.some(
            ({ stem, windows }) =>
                placeholder.length - stem.length <= longestSuffixLength &&
                placeholder.startsWith(stem) &&
                windows.has(placeholder),
        );
    }
}

/**
 * Records the windows of every stem occurrence whose 32 characters past
 * the stem have all arrived. Later occurrences wait in the tail.
 */
function readStemWindows({
    stemWindows,
    text,
    offset,
}: {
    stemWindows: StemWindowsType;
    text: string;
    offset: number;
}): void {
    const { stem, windows } = stemWindows;
    const windowLength = stem.length + longestSuffixLength;
    const lastStart = text.length - windowLength;
    let position = text.indexOf(
        stem,
        Math.max(0, stemWindows.nextStart - offset),
    );
    while (position !== -1 && position <= lastStart) {
        for (
            let length = stem.length + 1;
            length <= windowLength;
            length += 1
        ) {
            windows.add(text.slice(position, position + length));
        }
        position = text.indexOf(stem, position + 1);
    }
    // Without a waiting occurrence, a stem cut off at the end is the
    // earliest one still to come.
    const nextStart =
        position === -1 ? Math.max(0, text.length - stem.length + 1) : position;
    stemWindows.nextStart = Math.max(stemWindows.nextStart, offset + nextStart);
}
