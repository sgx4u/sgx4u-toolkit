import { describeValue } from "../utils/describe-value.util.js";
import {
    findPlaceholderAt,
    indexPlaceholders,
    type PlaceholderIndexType,
} from "../utils/placeholder-index.util.js";
import { readVault } from "../utils/vault.util.js";
import type { RedactionVaultType } from "../types/redaction-vault.type.js";
import type { CreateRestorationStreamArgumentsType } from "./create-restoration-stream.type.js";

/**
 * Returns a `TransformStream` that restores placeholders in model output, including placeholders split across chunks.
 *
 * Only a tail that could be the start of a placeholder is held back. The
 * joined output equals `restore` on the whole text.
 *
 * @throws {@link TypeError} When `vault` is not a vault.
 */
export function createRestorationStream(
    argumentsObject: CreateRestorationStreamArgumentsType,
): TransformStream<string, string> {
    const vault = readVault(argumentsObject.vault);
    const restorer = new StreamRestorer(vault);

    return new TransformStream<string, string>({
        transform: (chunk, controller) => {
            if (typeof chunk !== "string") {
                throw new TypeError(
                    `Each chunk must be a string. Received ${describeValue(chunk)}.`,
                );
            }
            const output = restorer.write(chunk);
            if (output.length > 0) controller.enqueue(output);
        },
        flush: (controller) => {
            const output = restorer.end();
            if (output.length > 0) controller.enqueue(output);
        },
    });
}

/** Restores the settled part of the buffered text. */
class StreamRestorer {
    readonly #originalValues: Record<string, string>;
    #pending = "";
    #placeholderCount = -1;
    #index: PlaceholderIndexType = indexPlaceholders([]);

    constructor(vault: RedactionVaultType) {
        this.#originalValues = vault.originalValuesByPlaceholder;
    }

    write(chunk: string): string {
        this.#pending += chunk;
        return this.#emit(false);
    }

    end(): string {
        return this.#emit(true);
    }

    #emit(isFinal: boolean): string {
        this.#refreshIndex();
        const buffer = this.#pending;
        let cut = isFinal ? buffer.length : this.#findCut(buffer);

        let output = "";
        let cursor = 0;
        for (let position = 0; position < cut; position += 1) {
            const placeholder = findPlaceholderAt({
                index: this.#index,
                text: buffer,
                position,
            });
            if (placeholder === undefined) continue;

            // A whole placeholder that crosses the cut is settled.
            const end = position + placeholder.length;
            cut = Math.max(cut, end);
            output +=
                buffer.slice(cursor, position) +
                (this.#originalValues[placeholder] as string);
            position = end - 1;
            cursor = end;
        }

        output += buffer.slice(cursor, cut);
        this.#pending = buffer.slice(cut);
        return output;
    }

    /** Start of the longest tail that is the start of some placeholder. */
    #findCut(buffer: string): number {
        const longestTail = Math.min(
            buffer.length,
            this.#index.longestPlaceholderLength,
        );
        for (let length = longestTail; length > 0; length -= 1) {
            const start = buffer.length - length;
            const group = this.#index.placeholdersByFirstCharacter.get(
                buffer.charAt(start),
            );
            const tail = buffer.slice(start);
            if (group?.some((placeholder) => placeholder.startsWith(tail))) {
                return start;
            }
        }
        return buffer.length;
    }

    /** Rebuilds the index when the vault has gained placeholders. */
    #refreshIndex(): void {
        const placeholders = Object.keys(this.#originalValues);
        if (placeholders.length === this.#placeholderCount) return;

        this.#placeholderCount = placeholders.length;
        this.#index = indexPlaceholders(placeholders);
    }
}
