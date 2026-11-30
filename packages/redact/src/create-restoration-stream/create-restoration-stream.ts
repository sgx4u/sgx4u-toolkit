import { formatExpectedError } from "@sgx4u/internal";
import {
    findPlaceholderAt,
    indexPlaceholders,
    isPlaceholderPrefix,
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
 * @example
 * const restored = modelReply.pipeThrough(createRestorationStream({ vault }));
 * // "Hello <EMA" + "IL_ADDRESS_1>!" comes out as "Hello jane@example.com!".
 */
export function createRestorationStream(
    argumentsObject: CreateRestorationStreamArgumentsType,
): TransformStream<string, string> {
    if (typeof argumentsObject !== "object" || argumentsObject === null) {
        throw new TypeError(
            formatExpectedError(
                "createRestorationStream",
                "argumentsObject",
                "an object",
                argumentsObject,
            ),
        );
    }
    const vault = readVault(argumentsObject.vault, "createRestorationStream");
    const restorer = new StreamRestorer(vault);

    return new TransformStream<string, string>({
        transform: (chunk, controller) => {
            if (typeof chunk !== "string") {
                throw new TypeError(
                    formatExpectedError(
                        "createRestorationStream",
                        "chunk",
                        "a string",
                        chunk,
                    ),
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
    readonly #vault: RedactionVaultType;
    #pending = "";
    #revision = -1;
    #index: PlaceholderIndexType = indexPlaceholders([]);

    constructor(vault: RedactionVaultType) {
        this.#vault = vault;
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
                (this.#vault.originalValuesByPlaceholder[
                    placeholder
                ] as string);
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
            const tail = buffer.slice(start);
            if (isPlaceholderPrefix({ index: this.#index, text: tail })) {
                return start;
            }
        }
        return buffer.length;
    }

    /**
     * Rebuilds the index when the vault has gained placeholders.
     *
     * Every placeholder a redaction adds raises an index in
     * `lastIndexByEntityType`, so the sum of those few numbers detects
     * growth without listing every placeholder on each chunk.
     */
    #refreshIndex(): void {
        let revision = 0;
        for (const index of Object.values(this.#vault.lastIndexByEntityType)) {
            revision += index + 1;
        }
        if (revision === this.#revision) return;

        this.#revision = revision;
        this.#index = indexPlaceholders(
            Object.keys(this.#vault.originalValuesByPlaceholder),
        );
    }
}
