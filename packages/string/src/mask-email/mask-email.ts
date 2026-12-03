import {
    readBoolean,
    readInteger,
    readOptionalString,
} from "../utils/assertions.util.js";
import { formatExpectedError } from "@sgx4u/internal";

import { readStringCall } from "../utils/read-call.util.js";
import { splitIntoUnits } from "../utils/units.util.js";
import type { MaskEmailOptionsType } from "./mask-email.type.js";

/** Settings after defaults and checks have been applied. */
type MaskEmailSettingsType = {
    /** The first grapheme of the mask text. */
    mask: string;
    /** Visible graphemes at the start of the local part. */
    unmaskedLocalLength: number;
    /** Whether the domain is copied unchanged. */
    unmaskedDomain: boolean;
};

/**
 * Masks the local part of an email address.
 *
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When `unmaskedLocalLength` is negative or not an integer, or `maskCharacter` is empty.
 * `jane@example.com` becomes `j***@example.com` with the defaults. The
 * address is split on the first `@`. When there is no `@`, the result is
 * `undefined`. A local part shorter than `unmaskedLocalLength` stays
 * visible. The input is not changed.
 */
export function maskEmail(value: string): string | undefined;
/**
 * @returns The masked address, or `undefined` when `value` is not a string or has no `@`.
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When `unmaskedLocalLength` is negative or not an integer, or `maskCharacter` is empty.
 */
export function maskEmail(options: MaskEmailOptionsType): string | undefined;
/** @returns The masked address, or `undefined` when the text is not a usable address. */
export function maskEmail(valueOrOptions: unknown): string | undefined {
    const resolved = readStringCall({
        valueOrOptions,
        readOptions: readMaskEmailOptions,
    });
    if (resolved === undefined) return undefined;

    return maskAddress({ value: resolved.value, settings: resolved.options });
}

/**
 * @param record - The options object, or an empty object for a bare string.
 * @returns Checked mask settings.
 */
function readMaskEmailOptions(
    record: Record<string, unknown>,
): MaskEmailSettingsType {
    return {
        mask: readMaskGrapheme(record.maskCharacter),
        unmaskedLocalLength: readInteger({
            name: "unmaskedLocalLength",
            value: record.unmaskedLocalLength,
            minimum: 0,
            maximum: undefined,
            fallback: 1,
            functionName: "maskEmail",
        }),
        unmaskedDomain: readBoolean({
            name: "unmaskedDomain",
            value: record.unmaskedDomain,
            fallback: true,
            functionName: "maskEmail",
        }),
    };
}

/** @returns The masked address, or `undefined` when there is no `@`. */
function maskAddress({
    value,
    settings,
}: {
    value: string;
    settings: MaskEmailSettingsType;
}): string | undefined {
    const atIndex = value.indexOf("@");
    if (atIndex === -1) return undefined;

    const local = value.slice(0, atIndex);
    const domain = value.slice(atIndex + 1);
    return `${maskLocal({ local, settings })}@${maskDomain({ domain, settings })}`;
}

/** @returns The first grapheme of the mask. */
function readMaskGrapheme(value: unknown): string {
    const maskCharacter =
        readOptionalString({
            name: "maskCharacter",
            value,
            functionName: "maskEmail",
        }) ?? "*";
    if (maskCharacter.length === 0) {
        throw new RangeError(
            formatExpectedError(
                "maskEmail",
                "maskCharacter",
                "a non-empty string",
                maskCharacter,
            ),
        );
    }

    return splitIntoUnits({
        value: maskCharacter,
        unit: "grapheme",
    })[0] as string;
}

/** @returns The local part, masked when it is long enough. */
function maskLocal({
    local,
    settings,
}: {
    local: string;
    settings: MaskEmailSettingsType;
}): string {
    const graphemes = splitIntoUnits({ value: local, unit: "grapheme" });
    if (graphemes.length <= settings.unmaskedLocalLength) return local;

    const visible = graphemes.slice(0, settings.unmaskedLocalLength).join("");
    const maskedCount = graphemes.length - settings.unmaskedLocalLength;
    return `${visible}${settings.mask.repeat(maskedCount)}`;
}

/** @returns The domain, copied or masked. */
function maskDomain({
    domain,
    settings,
}: {
    domain: string;
    settings: MaskEmailSettingsType;
}): string {
    if (settings.unmaskedDomain) return domain;

    let masked = "";
    for (const grapheme of splitIntoUnits({
        value: domain,
        unit: "grapheme",
    })) {
        masked += grapheme === "." ? grapheme : settings.mask;
    }

    return masked;
}
