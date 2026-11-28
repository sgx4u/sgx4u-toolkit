import {
    escapeHTMLCall,
    readHtmlEntityLevel,
    unescapeHTMLCall,
} from "../escape-html-entities/html-entity-codec.js";
import { describeReceived } from "../utils/describe-received.util.js";
import { isOptionsRecord } from "../utils/assertions.util.js";
import type {
    HTMLEntitiesConfigType,
    HTMLEntitiesToolkitType,
} from "./create-html-entities.type.js";

export type {
    HTMLEntitiesConfigType,
    HTMLEntitiesToolkitType,
} from "./create-html-entities.type.js";

const stringConfigKeys = new Set<string>([
    "locale",
    "unit",
    "keepConsecutiveUppercase",
    "mergeAmbiguousCharacters",
    "titleCaseStyle",
    "smallWords",
    "slugifySeparator",
    "slugifyLowerCase",
    "truncationOmission",
    "truncationLocation",
    "maskCharacter",
    "unmaskedStartLength",
    "unmaskedEndLength",
    "collatorSensitivity",
    "numericCollation",
    "normalizeForm",
    "wordsPerMinute",
    "templatePattern",
]);

/**
 * Returns escape and unescape functions bound to one entity level.
 *
 * A call can still pass `level` and override the bound value. The two
 * functions do not share mutable maps with another instance beyond the
 * module's lazy name tables. Known `StringConfigType` keys are accepted and
 * ignored. Any other key throws `RangeError`.
 *
 * @param config - Optional `level`. Omitted means `"html5"`.
 * @throws {@link TypeError} When `config` is not an object, or `level` is not a string.
 * @throws {@link RangeError} When `level` is unknown or a key is not recognized.
 */
export function createHTMLEntities(
    config: HTMLEntitiesConfigType = {},
): HTMLEntitiesToolkitType {
    if (!isOptionsRecord(config)) {
        throw new TypeError(
            `config must be an object. Received ${describeReceived(config)}.`,
        );
    }

    for (const key of Object.keys(config)) {
        if (key !== "level" && !stringConfigKeys.has(key)) {
            throw new RangeError(
                `Unknown HTML entity config key ${JSON.stringify(key)}.`,
            );
        }
    }

    const level = readHtmlEntityLevel({
        value: config.level,
        fallback: "html5",
    });
    const toolkit: HTMLEntitiesToolkitType = {
        escapeHTMLEntities(valueOrOptions: unknown): string | undefined {
            return escapeHTMLCall({ valueOrOptions, fallback: level });
        },
        unescapeHTMLEntities(valueOrOptions: unknown): string | undefined {
            return unescapeHTMLCall({ valueOrOptions, fallback: level });
        },
    };
    return toolkit;
}
