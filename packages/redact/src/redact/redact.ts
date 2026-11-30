import { CollisionIndex } from "../utils/collision-index.util.js";
import { describeValue } from "../utils/describe-value.util.js";
import {
    findCandidates,
    replaceFindings,
    selectFindings,
} from "../utils/redaction-engine.util.js";
import { readRedactionSettings } from "../utils/redaction-settings.util.js";
import { createVaultState } from "../utils/vault.util.js";
import type { RedactArgumentsType, RedactResultType } from "./redact.type.js";

/**
 * Replaces personal data and secrets in text with reversible placeholders or masks.
 *
 * The same value always gets the same placeholder within one vault, and a
 * new placeholder never matches text already in the input. Overlapping
 * matches keep the longest; a tie goes to the detector listed first. The
 * input text and vault are not changed.
 *
 * @throws {@link TypeError} When `text` is not a string, or an option or the vault has the wrong shape.
 * @throws {@link RangeError} When a detector name or `style` is unknown, a custom detector returns a bad range, or `formatPlaceholder` repeats itself.
 * @example
 * redact({ text: "Mail jane@example.com" }).text; // "Mail <EMAIL_ADDRESS_1>"
 */
export function redact(argumentsObject: RedactArgumentsType): RedactResultType {
    const { text } = argumentsObject;
    if (typeof text !== "string") {
        throw new TypeError(
            `text must be a string. Received ${describeValue(text)}.`,
        );
    }

    const settings = readRedactionSettings(argumentsObject);
    const state = createVaultState(argumentsObject.vault);

    const candidates = findCandidates({ text, detectors: settings.detectors });
    const replaced = replaceFindings({
        text,
        segmentStart: 0,
        segmentEnd: text.length,
        positionOffset: 0,
        findings: selectFindings({
            candidates,
            textLength: text.length,
        }),
        settings,
        state,
        collisions: new CollisionIndex(text),
    });

    return {
        text: replaced.text,
        vault: state.vault,
        findings: replaced.findings,
    };
}
