import { readInteger, readOptionalString } from "../utils/assertions.util.js";
import { readStringCall } from "../utils/read-call.util.js";
import { splitIntoUnits } from "../utils/units.util.js";
import type { ToFilenameOptionsType } from "./to-filename.type.js";

/**
 * Windows device names that cannot be a file stem, ignoring case.
 *
 * `COM` and `LPT` are reserved only for the digits 1 through 9.
 */
const reservedDeviceNames: ReadonlySet<string> = new Set([
    "CON",
    "PRN",
    "AUX",
    "NUL",
    "COM1",
    "COM2",
    "COM3",
    "COM4",
    "COM5",
    "COM6",
    "COM7",
    "COM8",
    "COM9",
    "LPT1",
    "LPT2",
    "LPT3",
    "LPT4",
    "LPT5",
    "LPT6",
    "LPT7",
    "LPT8",
    "LPT9",
]);

const reservedCharacters: ReadonlySet<string> = new Set([
    "<",
    ">",
    ":",
    '"',
    "/",
    "\\",
    "|",
    "?",
    "*",
]);

/** Settings after defaults and checks have been applied. */
type ToFilenameSettingsType = {
    /** Safe replacement for a reserved or control run. */
    replacement: string;
    /** Grapheme cap. At least 1. */
    maximumLength: number;
};

/**
 * Turns `value` into one safe file name.
 *
 * The input should be a base name, not a path. `\` and `/` are replaced;
 * they are not treated as directories. Reserved characters
 * `<>:"/\\|?*` and control characters (`U+0000`–`U+001F` and
 * `U+007F`–`U+009F`) are replaced. A run of those characters becomes one
 * replacement. Trailing ASCII spaces and periods are removed. An empty
 * result becomes `_`. `CON`, `PRN`, `AUX`, `NUL`, `COM1`–`COM9`, and
 * `LPT1`–`LPT9` get `_` appended to the stem, including names such as
 * `CON.txt`. The input is not changed.
 *
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When `maximumLength` is below 1 or is not an integer.
 * @example
 * toFilename("CON.txt"); // "CON_.txt"
 */
export function toFilename(value: string): string;
/**
 * @returns The safe name, or `undefined` when `value` is not a string.
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When `maximumLength` is below 1 or is not an integer.
 */
export function toFilename(options: ToFilenameOptionsType): string | undefined;
/** @returns The safe name, or `undefined` when the text is not a string. */
export function toFilename(valueOrOptions: unknown): string | undefined {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: readToFilenameOptions,
    });
    if (resolved === undefined) return undefined;

    return buildFilename({ value: resolved.value, settings: resolved.options });
}

/**
 * @param record - The options object, or an empty object for a bare string.
 * @returns Checked settings.
 */
function readToFilenameOptions(
    record: Record<string, unknown>,
): ToFilenameSettingsType {
    const requested =
        readOptionalString({
            name: "replacement",
            value: record.replacement,
            functionName: "toFilename",
        }) ?? "-";

    return {
        replacement: sanitizeReplacement(requested),
        maximumLength: readInteger({
            name: "maximumLength",
            value: record.maximumLength,
            minimum: 1,
            maximum: undefined,
            fallback: 255,
            functionName: "toFilename",
        }),
    };
}

/** @returns One safe segment. */
function buildFilename({
    value,
    settings,
}: {
    value: string;
    settings: ToFilenameSettingsType;
}): string {
    let cleaned = trimTrailingDotsAndSpaces(
        replaceReservedRuns({ value, replacement: settings.replacement }),
    );
    if (cleaned.length === 0) {
        cleaned = "_";
    }
    cleaned = suffixReservedDeviceName(cleaned);

    return limitFilenameLength({
        value: cleaned,
        maximumLength: settings.maximumLength,
    });
}

/** Removes reserved and control characters from a replacement. */
function sanitizeReplacement(replacement: string): string {
    let sanitized = "";
    for (const character of replacement) {
        if (!isReservedOrControl(character)) {
            sanitized += character;
        }
    }

    return sanitized;
}

/** @returns `value` without trailing ASCII spaces or periods. */
function trimTrailingDotsAndSpaces(value: string): string {
    let end = value.length;
    while (end > 0) {
        const character = value[end - 1];
        if (character !== "." && character !== " ") {
            break;
        }
        end -= 1;
    }

    return value.slice(0, end);
}

/**
 * Replaces each run of reserved or control characters with one replacement.
 *
 * Characters that are already safe, including hyphens the caller wrote,
 * stay as they are.
 *
 * @param replacement - It may be empty.
 * @returns A new string.
 */
function replaceReservedRuns({
    value,
    replacement,
}: {
    value: string;
    replacement: string;
}): string {
    let result = "";
    let pendingReplacement = false;
    for (const character of value) {
        if (isReservedOrControl(character)) {
            pendingReplacement = true;
            continue;
        }

        if (pendingReplacement) {
            result += replacement;
            pendingReplacement = false;
        }
        result += character;
    }

    if (pendingReplacement) {
        result += replacement;
    }

    return result;
}

/** @returns The name, with `_` inserted after a reserved stem. */
function suffixReservedDeviceName(value: string): string {
    const dotIndex = value.indexOf(".");
    const stem = dotIndex === -1 ? value : value.slice(0, dotIndex);
    if (!isReservedDeviceStem(stem)) return value;

    const extension = dotIndex === -1 ? "" : value.slice(dotIndex);
    return `${stem}_${extension}`;
}

/**
 * Shortens `value` to `maximumLength` graphemes and repairs the tail.
 *
 * A slice that lands on a reserved device name replaces the last grapheme
 * of the stem with `_`, so the length does not grow.
 *
 * @param value - The cleaned name, already suffixed when it was reserved.
 */
function limitFilenameLength({
    value,
    maximumLength,
}: {
    value: string;
    maximumLength: number;
}): string {
    const graphemes = splitIntoUnits({ value, unit: "grapheme" });
    if (graphemes.length <= maximumLength) return value;

    const shortened = trimTrailingDotsAndSpaces(
        graphemes.slice(0, maximumLength).join(""),
    );
    if (shortened.length === 0) return "_";

    // A name that already had a reserved stem was suffixed before the cut, so
    // only a cut that lands exactly on a reserved name needs fixing here.
    if (!isReservedDeviceStem(shortened)) return shortened;

    const head = splitIntoUnits({ value: shortened, unit: "grapheme" })
        .slice(0, -1)
        .join("");
    return `${head}_`;
}

/** @returns `true` for a Windows reserved character or a control character. */
function isReservedOrControl(character: string): boolean {
    if (reservedCharacters.has(character)) return true;

    const codePoint = character.codePointAt(0) as number;
    return (
        (codePoint >= 0 && codePoint <= 0x1f) ||
        (codePoint >= 0x7f && codePoint <= 0x9f)
    );
}

/** @returns `true` when Windows reserves that device name. */
function isReservedDeviceStem(stem: string): boolean {
    return reservedDeviceNames.has(stem.toLocaleUpperCase("en"));
}
