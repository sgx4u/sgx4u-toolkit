import type { RedactionDetectorType } from "../types/redaction-detector.type.js";
import { CollisionIndex } from "../utils/collision-index.util.js";
import { describeReceived } from "../utils/describe-received.util.js";
import { hasPendingStart } from "../utils/pending-match.util.js";
import {
    type CandidateType,
    findCandidates,
    replaceFindings,
    selectFindings,
} from "../utils/redaction-engine.util.js";
import {
    readRedactionSettings,
    type RedactionSettingsType,
} from "../utils/redaction-settings.util.js";
import { createVaultState, type VaultStateType } from "../utils/vault.util.js";
import type {
    CreateRedactionStreamArgumentsType,
    RedactionStreamType,
} from "./create-redaction-stream.type.js";

// Room for lookarounds: a pattern reads at most two characters before its
// start and two after its end.
const contextLength = 8;
const undeclaredMaximumLength = 256;

/**
 * Returns a `TransformStream` that redacts text as it flows, catching values split across chunks.
 *
 * Text is held back until no match can still change, then written out.
 * For any split of the input, the joined output and the vault equal what
 * `redact` returns for the whole text, except that a placeholder is only
 * kept clear of text the stream has already received.
 *
 * @throws {@link TypeError} When an option or the vault has the wrong type.
 * @throws {@link RangeError} When a detector name or `style` is unknown, or `holdBack` is not a non-negative integer.
 * @example
 * const { stream, vault } = createRedactionStream();
 * const redacted = textStream.pipeThrough(stream);
 * // "Mail jane@exa" + "mple.com" comes out as "Mail <EMAIL_ADDRESS_1>".
 */
export function createRedactionStream(
    argumentsObject: CreateRedactionStreamArgumentsType = {},
): RedactionStreamType {
    const settings = readRedactionSettings(
        argumentsObject,
        "createRedactionStream",
    );
    const state = createVaultState(
        argumentsObject.vault,
        "createRedactionStream",
    );
    const holdBack = readHoldBack(argumentsObject.holdBack, settings.detectors);
    const redactor = new StreamRedactor({ settings, state, holdBack });

    const stream = new TransformStream<string, string>({
        transform: (chunk, controller) => {
            if (typeof chunk !== "string") {
                throw new TypeError(
                    `createRedactionStream chunk must be a string. Received ${describeReceived(chunk)}.`,
                );
            }
            const output = redactor.write(chunk);
            if (output.length > 0) controller.enqueue(output);
        },
        flush: (controller) => {
            const output = redactor.end();
            if (output.length > 0) controller.enqueue(output);
        },
    });

    return { stream, vault: state.vault };
}

function readHoldBack(
    value: unknown,
    detectors: readonly RedactionDetectorType[],
): number {
    if (value === undefined) {
        let longest = 0;
        for (const detector of detectors) {
            if (hasPendingStart(detector)) continue;
            longest = Math.max(
                longest,
                detector.maximumLength ?? undeclaredMaximumLength,
            );
        }
        return longest + contextLength;
    }

    if (Number.isSafeInteger(value) && (value as number) >= 0) {
        return value as number;
    }
    throw new RangeError(
        `createRedactionStream holdBack must be a non-negative integer. Received ${describeReceived(value)}.`,
    );
}

/**
 * Buffers text and writes out the part whose findings are settled.
 *
 * The buffer keeps a few characters of text already written, so
 * lookbehinds see the same characters as in the whole text. A cut is moved
 * back until no candidate crosses it; every candidate before the cut then
 * belongs to a group of overlapping candidates that more text cannot
 * change.
 */
class StreamRedactor {
    readonly #settings: RedactionSettingsType;
    readonly #state: VaultStateType;
    readonly #holdBack: number;
    #context = "";
    #pending = "";
    readonly #collisions = new CollisionIndex("");
    #position = 0;
    /** Pending length below which a new scan is skipped; see `write`. */
    #nextScanLength = 0;

    constructor({
        settings,
        state,
        holdBack,
    }: {
        settings: RedactionSettingsType;
        state: VaultStateType;
        holdBack: number;
    }) {
        this.#settings = settings;
        this.#state = state;
        this.#holdBack = holdBack;
    }

    write(chunk: string): string {
        this.#pending += chunk;
        this.#collisions.append(chunk);
        // A long stretch that could not be written yet, such as a chain of
        // overlapping matches, is scanned again only once it has doubled.
        // Rescanning it on every chunk would make the stream quadratic.
        if (this.#pending.length < this.#nextScanLength) return "";

        const positionBefore = this.#position;
        const output = this.#emit(false);
        this.#nextScanLength =
            this.#position === positionBefore &&
            this.#pending.length > this.#holdBack
                ? this.#pending.length * 2
                : 0;
        return output;
    }

    end(): string {
        return this.#emit(true);
    }

    #emit(isFinal: boolean): string {
        const buffer = this.#context + this.#pending;
        const offset = this.#context.length;
        const latestCut = isFinal ? buffer.length : this.#findLatestCut(buffer);
        // Nothing can be written yet, so skip running the detectors.
        if (latestCut <= offset) return "";

        const candidates = findCandidates({
            text: buffer,
            detectors: this.#settings.detectors,
            functionName: this.#settings.functionName,
        }).filter((candidate) => candidate.start >= offset);
        const cut = moveCutBeforeCandidates({
            cut: latestCut,
            offset,
            candidates,
        });
        if (cut <= offset) return "";

        const settled = candidates.filter((candidate) => candidate.end <= cut);
        const replaced = replaceFindings({
            text: buffer,
            segmentStart: offset,
            segmentEnd: cut,
            positionOffset: this.#position - offset,
            findings: selectFindings({
                candidates: settled,
                textLength: buffer.length,
            }),
            settings: this.#settings,
            state: this.#state,
            collisions: this.#collisions,
        });

        const written = buffer.slice(offset, cut);
        this.#position += written.length;
        this.#pending = buffer.slice(cut);
        this.#context = buffer.slice(Math.max(0, cut - contextLength), cut);
        return replaced.text;
    }

    /** The cut before looking at candidates: hold-back and pending matches. */
    #findLatestCut(buffer: string): number {
        let cut = buffer.length - this.#holdBack;
        for (const detector of this.#settings.detectors) {
            if (hasPendingStart(detector)) {
                cut = Math.min(cut, detector.findPendingStart(buffer));
            }
        }
        return cut;
    }
}

/**
 * Moves `cut` back to the start of every candidate that crosses it.
 *
 * Going through candidates from the latest start to the earliest, a moved
 * cut can only be crossed by a candidate not yet visited, so one pass is
 * enough.
 */
function moveCutBeforeCandidates({
    cut,
    offset,
    candidates,
}: {
    cut: number;
    offset: number;
    candidates: readonly CandidateType[];
}): number {
    const byLatestStart = [...candidates].sort(
        (first, second) => second.start - first.start,
    );
    let movedCut = cut;
    for (const candidate of byLatestStart) {
        if (movedCut <= offset) break;
        if (candidate.start < movedCut && candidate.end > movedCut) {
            movedCut = candidate.start;
        }
    }
    return movedCut;
}
