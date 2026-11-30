import { CollisionIndex } from "../utils/collision-index.util.js";
import { describeReceived } from "../utils/describe-received.util.js";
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
 * @throws {@link TypeError} When the argument is not an object, `text` is not a string, or an option or the vault has the wrong shape.
 * @throws {@link RangeError} When a detector name or `style` is unknown, a custom detector returns a bad range, or `formatPlaceholder` repeats itself.
 * @example
 * redact({ text: "Mail jane@example.com" }).text; // "Mail <EMAIL_ADDRESS_1>"
 */
export function redact(argumentsObject: RedactArgumentsType): RedactResultType {
    const settings = readRedactionSettings(argumentsObject, "redact");
    const { text } = argumentsObject;
    if (typeof text !== "string") {
        throw new TypeError(
            `redact text must be a string. Received ${describeReceived(text)}.`,
        );
    }

    const state = createVaultState(argumentsObject.vault, "redact");

    const candidates = findCandidates({
        text,
        detectors: settings.detectors,
        functionName: "redact",
    });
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
