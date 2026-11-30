import { redact } from "../redact/redact.js";
import { restore } from "../restore/restore.js";
import { readRedactionSettings } from "../utils/redaction-settings.util.js";
import type {
    CreateRedactorArgumentsType,
    RedactorType,
} from "./create-redactor.type.js";

/**
 * Returns `redact` and `restore` with default detectors, style, and placeholder format bound.
 *
 * The defaults are checked once, here. A field passed to a later call
 * replaces the stored default for that call. Redactors share no state:
 * each `redact` call starts a new vault unless one is passed.
 *
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When a detector name or `style` is unknown.
 * @example
 * const redactor = createRedactor({ detectors: ["email"], style: "mask" });
 * redactor.redact({ text: "jane@example.com" }).text; // "j***@example.com"
 */
export function createRedactor(
    defaults: CreateRedactorArgumentsType = {},
): RedactorType {
    readRedactionSettings(defaults, "createRedactor");
    const storedDefaults = copyDefinedDefaults(defaults);

    return {
        redact: (argumentsObject) =>
            redact({ ...storedDefaults, ...argumentsObject }),
        restore,
    };
}

/**
 * Keeps only the fields the caller set. The detector list is copied, so a
 * later change to the caller's array does not move the defaults.
 */
function copyDefinedDefaults(
    defaults: CreateRedactorArgumentsType,
): CreateRedactorArgumentsType {
    const stored: CreateRedactorArgumentsType = {};
    if (defaults.detectors !== undefined) {
        stored.detectors = [...defaults.detectors];
    }
    if (defaults.style !== undefined) stored.style = defaults.style;
    if (defaults.formatPlaceholder !== undefined) {
        stored.formatPlaceholder = defaults.formatPlaceholder;
    }
    return stored;
}
