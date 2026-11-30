import {
    escapeHTMLCall,
    readHtmlEntityLevel,
    unescapeHTMLCall,
} from "../utils/html-entity-codec.util.js";
import { formatExpectedError } from "@sgx4u/internal";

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
            formatExpectedError(
                "createHTMLEntities",
                "config",
                "an object",
                config,
            ),
        );
    }

    for (const key of Object.keys(config)) {
        if (key !== "level" && !stringConfigKeys.has(key)) {
            throw new RangeError(
                `createHTMLEntities: expected "config" not to contain the unknown key ${JSON.stringify(key)}.`,
            );
        }
    }

    const level = readHtmlEntityLevel({
        value: config.level,
        fallback: "html5",
        functionName: "createHTMLEntities",
    });
    const toolkit: HTMLEntitiesToolkitType = {
        escapeHTMLEntities(valueOrOptions: unknown): string | undefined {
            return escapeHTMLCall({
                valueOrOptions,
                fallback: level,
                functionName: "createHTMLEntities",
            });
        },
        unescapeHTMLEntities(valueOrOptions: unknown): string | undefined {
            return unescapeHTMLCall({
                valueOrOptions,
                fallback: level,
                functionName: "createHTMLEntities",
            });
        },
    };
    return toolkit;
}
