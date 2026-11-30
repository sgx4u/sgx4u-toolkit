import type { RedactionDetectorType } from "../types/redaction-detector.type.js";

/**
 * A built-in detector whose matches can be too long for a fixed hold-back
 * window. Instead of `maximumLength` it reports where the earliest match
 * that more text could still change may begin.
 */
export interface PendingMatchDetectorType extends RedactionDetectorType {
    findPendingStart: (text: string) => number;
}

/** Whether `detector` reports its own pending start. */
export function hasPendingStart(
    detector: RedactionDetectorType,
): detector is PendingMatchDetectorType {
    return (
        typeof (detector as Partial<PendingMatchDetectorType>)
            .findPendingStart === "function"
    );
}
