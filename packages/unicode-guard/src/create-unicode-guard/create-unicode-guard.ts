import { findHiddenCharacters as findHiddenCharactersRoot } from "../find-hidden-characters/find-hidden-characters.js";
import type { FindHiddenCharactersOptions } from "../find-hidden-characters/find-hidden-characters.type.js";
import { guardText as guardTextRoot } from "../guard-text/guard-text.js";
import type {
    GuardTextOptions,
    GuardTextResult,
    KeepPolicy,
} from "../guard-text/guard-text.type.js";
import { hasHiddenCharacters as hasHiddenCharactersRoot } from "../has-hidden-characters/has-hidden-characters.js";
import type { HasHiddenCharactersOptions } from "../has-hidden-characters/has-hidden-characters.type.js";
import { revealHiddenText } from "../reveal-hidden-text/reveal-hidden-text.js";
import { stripHiddenCharacters as stripHiddenCharactersRoot } from "../strip-hidden-characters/strip-hidden-characters.js";
import type { StripHiddenCharactersOptions } from "../strip-hidden-characters/strip-hidden-characters.type.js";
import {
    assertOptionsObject,
    readGuardOptions,
} from "../utils/read-guard-options.util.js";
import type {
    UnicodeGuard,
    UnicodeGuardOptions,
} from "./create-unicode-guard.type.js";

/**
 * Returns the guard functions with `options` bound as the defaults.
 *
 * A defined field on a later call replaces the bound value for that call.
 * An omitted field, or one set to `undefined`, keeps the bound value.
 * Two instances do not share option objects. Creating one does not change
 * the package functions. Validation runs now.
 *
 * @throws {TypeError} When `options` is not an object, or an option has the wrong type.
 * @example
 * createUnicodeGuard({ mode: "escape" }).guardText("a\u200Bb").text; // "a<U+200B>b"
 */
export function createUnicodeGuard(
    options?: UnicodeGuardOptions,
): UnicodeGuard {
    if (options !== undefined) {
        assertOptionsObject(options, "options", "createUnicodeGuard");
        const initial: GuardTextOptions = {};
        if (options.mode !== undefined) initial.mode = options.mode;
        if (options.normalize !== undefined)
            initial.normalize = options.normalize;
        if (options.keep !== undefined) initial.keep = options.keep;
        readGuardOptions(initial, "createUnicodeGuard");
    }

    const boundKeep = copyKeep(options?.keep);
    const boundMode = options?.mode;
    const boundNormalize = options?.normalize;

    return {
        guardText(
            text: string,
            callOptions?: GuardTextOptions,
        ): GuardTextResult {
            if (callOptions !== undefined) {
                assertOptionsObject(callOptions, "options", "guardText");
            }
            return guardTextRoot(
                text,
                mergeGuardOptions({
                    boundMode,
                    boundNormalize,
                    boundKeep,
                    callOptions,
                }),
            );
        },
        findHiddenCharacters(
            text: string,
            callOptions?: FindHiddenCharactersOptions,
        ) {
            if (callOptions !== undefined) {
                assertOptionsObject(
                    callOptions,
                    "options",
                    "findHiddenCharacters",
                );
            }
            return findHiddenCharactersRoot(
                text,
                mergeKeepOptions(boundKeep, callOptions),
            );
        },
        stripHiddenCharacters(
            text: string,
            callOptions?: StripHiddenCharactersOptions,
        ): string {
            if (callOptions !== undefined) {
                assertOptionsObject(
                    callOptions,
                    "options",
                    "stripHiddenCharacters",
                );
            }
            const stripOptions: StripHiddenCharactersOptions = {
                ...mergeKeepOptions(boundKeep, callOptions),
            };
            if (callOptions?.normalize !== undefined) {
                stripOptions.normalize = callOptions.normalize;
            } else if (boundNormalize !== undefined) {
                stripOptions.normalize = boundNormalize;
            }
            return stripHiddenCharactersRoot(text, stripOptions);
        },
        hasHiddenCharacters(
            text: string,
            callOptions?: HasHiddenCharactersOptions,
        ): boolean {
            if (callOptions !== undefined) {
                assertOptionsObject(
                    callOptions,
                    "options",
                    "hasHiddenCharacters",
                );
            }
            return hasHiddenCharactersRoot(
                text,
                mergeKeepOptions(boundKeep, callOptions),
            );
        },
        revealHiddenText,
    };
}

function mergeGuardOptions({
    boundMode,
    boundNormalize,
    boundKeep,
    callOptions,
}: {
    boundMode: UnicodeGuardOptions["mode"];
    boundNormalize: UnicodeGuardOptions["normalize"];
    boundKeep: KeepPolicy;
    callOptions: GuardTextOptions | undefined;
}): GuardTextOptions {
    const merged: GuardTextOptions = {};
    const mode = callOptions?.mode ?? boundMode;
    if (mode !== undefined) merged.mode = mode;
    const normalize = callOptions?.normalize ?? boundNormalize;
    if (normalize !== undefined) merged.normalize = normalize;
    const keep = mergeKeep(boundKeep, callOptions?.keep);
    if (
        keep.emojiSequences !== undefined ||
        keep.joinersInScripts !== undefined ||
        keep.directionalMarksInRightToLeftText !== undefined ||
        keep.bidiControls !== undefined
    ) {
        merged.keep = keep;
    }
    return merged;
}

function mergeKeepOptions(
    boundKeep: KeepPolicy,
    callOptions: { keep?: KeepPolicy } | undefined,
): { keep?: KeepPolicy } {
    const keep = mergeKeep(boundKeep, callOptions?.keep);
    if (
        keep.emojiSequences === undefined &&
        keep.joinersInScripts === undefined &&
        keep.directionalMarksInRightToLeftText === undefined &&
        keep.bidiControls === undefined
    ) {
        return {};
    }
    return { keep };
}

function mergeKeep(
    bound: KeepPolicy,
    call: KeepPolicy | undefined,
): KeepPolicy {
    const merged = copyKeep(bound);
    if (call === undefined) return merged;
    if (call.emojiSequences !== undefined) {
        merged.emojiSequences = call.emojiSequences;
    }
    if (call.joinersInScripts !== undefined) {
        merged.joinersInScripts = call.joinersInScripts;
    }
    if (call.directionalMarksInRightToLeftText !== undefined) {
        merged.directionalMarksInRightToLeftText =
            call.directionalMarksInRightToLeftText;
    }
    if (call.bidiControls !== undefined)
        merged.bidiControls = call.bidiControls;
    return merged;
}

function copyKeep(keep: KeepPolicy | undefined): KeepPolicy {
    if (keep === undefined) return {};
    const copy: KeepPolicy = {};
    if (keep.emojiSequences !== undefined) {
        copy.emojiSequences = keep.emojiSequences;
    }
    if (keep.joinersInScripts !== undefined) {
        copy.joinersInScripts = keep.joinersInScripts;
    }
    if (keep.directionalMarksInRightToLeftText !== undefined) {
        copy.directionalMarksInRightToLeftText =
            keep.directionalMarksInRightToLeftText;
    }
    if (keep.bidiControls !== undefined) copy.bidiControls = keep.bidiControls;
    return copy;
}
