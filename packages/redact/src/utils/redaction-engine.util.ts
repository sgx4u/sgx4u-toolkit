import type { RedactionDetectorType } from "../types/redaction-detector.type.js";
import type { RedactionFindingType } from "../types/redaction-finding.type.js";
import type { CollisionCheckType } from "./collision-index.util.js";
import { describeReceived } from "./describe-received.util.js";
import { maskValue } from "./mask-value.util.js";
import type { RedactionSettingsType } from "./redaction-settings.util.js";
import { assignPlaceholder, type VaultStateType } from "./vault.util.js";

/** One detector match, before overlaps are resolved. */
export interface CandidateType {
    start: number;
    end: number;
    /** Position of the detector in the settings, the tie-break. */
    detectorIndex: number;
    detector: RedactionDetectorType;
}

/**
 * Runs every detector over `text`.
 *
 * @throws {@link RangeError} When a detector returns a range outside `text` or an empty one.
 */
export function findCandidates({
    text,
    detectors,
    functionName,
}: {
    text: string;
    detectors: readonly RedactionDetectorType[];
    functionName: string;
}): CandidateType[] {
    const candidates: CandidateType[] = [];

    detectors.forEach((detector, detectorIndex) => {
        for (const match of detector.find(text)) {
            const { start, end } = match;
            if (!isRange({ start, end, length: text.length })) {
                throw new RangeError(
                    `${functionName} detectors: the ${detector.entityType} detector returned a match outside the text or with no characters. Received { start: ${describeReceived(start)}, end: ${describeReceived(end)} }.`,
                );
            }
            candidates.push({ start, end, detectorIndex, detector });
        }
    });

    return candidates;
}

/**
 * Keeps the longest of overlapping candidates. A tie goes to the detector
 * listed first, then to the earlier start. The result is sorted by start.
 *
 * Choices only interact inside a group of candidates that overlap, so the
 * result for one group does not depend on text outside it.
 */
export function selectFindings({
    candidates,
    textLength,
}: {
    candidates: readonly CandidateType[];
    textLength: number;
}): CandidateType[] {
    const byPriority = [...candidates].sort(
        (first, second) =>
            second.end - second.start - (first.end - first.start) ||
            first.detectorIndex - second.detectorIndex ||
            first.start - second.start,
    );

    // Every kept finding is at least as long as a later candidate, so if
    // they overlap, the finding covers the candidate's first or last
    // position. Checking those two positions is enough.
    const isTaken = new Uint8Array(textLength);
    const selected: CandidateType[] = [];
    for (const candidate of byPriority) {
        if (
            isTaken[candidate.start] === 1 ||
            isTaken[candidate.end - 1] === 1
        ) {
            continue;
        }
        isTaken.fill(1, candidate.start, candidate.end);
        selected.push(candidate);
    }

    return selected.sort((first, second) => first.start - second.start);
}

/**
 * Replaces each finding in `text[segmentStart, segmentEnd)`.
 *
 * `positionOffset` turns a position in `text` into a position in the
 * caller's whole input, for the findings.
 *
 * @throws {@link TypeError} When a custom `mask` returns a non-string.
 */
export function replaceFindings({
    text,
    segmentStart,
    segmentEnd,
    positionOffset,
    findings,
    settings,
    state,
    collisions,
}: {
    text: string;
    segmentStart: number;
    segmentEnd: number;
    positionOffset: number;
    findings: readonly CandidateType[];
    settings: RedactionSettingsType;
    state: VaultStateType;
    collisions: CollisionCheckType;
}): { text: string; findings: RedactionFindingType[] } {
    let output = "";
    let cursor = segmentStart;
    const replaced: RedactionFindingType[] = [];

    for (const finding of findings) {
        const value = text.slice(finding.start, finding.end);
        const entityType = finding.detector.entityType;
        const placeholder =
            settings.style === "mask"
                ? maskFinding({
                      detector: finding.detector,
                      value,
                      functionName: settings.functionName,
                  })
                : assignPlaceholder({
                      state,
                      settings,
                      entityType,
                      value,
                      collisions,
                  });

        output += text.slice(cursor, finding.start) + placeholder;
        cursor = finding.end;
        replaced.push({
            entityType,
            start: finding.start + positionOffset,
            end: finding.end + positionOffset,
            placeholder,
        });
    }

    output += text.slice(cursor, segmentEnd);
    return { text: output, findings: replaced };
}

function maskFinding({
    detector,
    value,
    functionName,
}: {
    detector: RedactionDetectorType;
    value: string;
    functionName: string;
}): string {
    const masked: unknown = (detector.mask ?? maskValue)(value);
    if (typeof masked === "string") return masked;
    throw new TypeError(
        `${functionName} detectors: the ${detector.entityType} detector mask must return a string. Received ${describeReceived(masked)}.`,
    );
}

function isRange({
    start,
    end,
    length,
}: {
    start: unknown;
    end: unknown;
    length: number;
}): boolean {
    return (
        Number.isSafeInteger(start) &&
        Number.isSafeInteger(end) &&
        (start as number) >= 0 &&
        (start as number) < (end as number) &&
        (end as number) <= length
    );
}
