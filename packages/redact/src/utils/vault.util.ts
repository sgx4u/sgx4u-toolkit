import type { RedactionVaultType } from "../types/redaction-vault.type.js";
import type { CollisionCheckType } from "./collision-index.util.js";
import { describeReceived, formatExpectedError } from "@sgx4u/internal";
import type { RedactionSettingsType } from "./redaction-settings.util.js";

/** A vault being filled, with the reverse lookup that keeps one placeholder per value. */
export interface VaultStateType {
    vault: RedactionVaultType;
    placeholderByValue: Map<string, string>;
}

/**
 * Starts from a copy of `vault`, or an empty vault. The caller's vault is
 * never changed.
 *
 * @throws {@link TypeError} When `vault` does not have the vault shape.
 */
export function createVaultState(
    vault: unknown,
    functionName: string,
): VaultStateType {
    const copy: RedactionVaultType = {
        originalValuesByPlaceholder: {},
        lastIndexByEntityType: {},
    };
    const placeholderByValue = new Map<string, string>();
    if (vault === undefined) return { vault: copy, placeholderByValue };

    const source = readVault(vault, functionName);
    for (const [placeholder, value] of Object.entries(
        source.originalValuesByPlaceholder,
    )) {
        setOwnValue(copy.originalValuesByPlaceholder, placeholder, value);
        if (!placeholderByValue.has(value)) {
            placeholderByValue.set(value, placeholder);
        }
    }
    for (const [entityType, index] of Object.entries(
        source.lastIndexByEntityType,
    )) {
        setOwnValue(copy.lastIndexByEntityType, entityType, index);
    }

    return { vault: copy, placeholderByValue };
}

/**
 * Checks the vault shape and returns it typed.
 *
 * @throws {@link TypeError} When `vault` is not a vault.
 */
export function readVault(
    vault: unknown,
    functionName: string,
): RedactionVaultType {
    if (isVault(vault)) return vault;
    throw new TypeError(
        formatExpectedError(
            functionName,
            "vault",
            "{ originalValuesByPlaceholder, lastIndexByEntityType }",
            vault,
        ),
    );
}

/**
 * Returns the placeholder for `value`, reusing the one the vault already
 * has. A new one takes the next index whose placeholder is neither in the
 * vault nor anywhere in the text `collisions` indexes.
 *
 * @throws {@link TypeError} When `formatPlaceholder` returns an empty or non-string value.
 * @throws {@link RangeError} When `formatPlaceholder` returns the same text for two indexes.
 */
export function assignPlaceholder({
    state,
    settings,
    entityType,
    value,
    collisions,
}: {
    state: VaultStateType;
    settings: RedactionSettingsType;
    entityType: string;
    value: string;
    collisions: CollisionCheckType;
}): string {
    const existing = state.placeholderByValue.get(value);
    if (existing !== undefined) return existing;

    const { vault } = state;
    const triedPlaceholders = new Set<string>();
    let index = readLastIndex(vault, entityType);
    let placeholder: string;
    do {
        index += 1;
        placeholder = formatPlaceholder({ settings, entityType, index });
        if (triedPlaceholders.has(placeholder)) {
            throw new RangeError(
                `${settings.functionName}: expected "formatPlaceholder" to return a different placeholder for each index, but received ${describeReceived(placeholder)} twice.`,
            );
        }
        triedPlaceholders.add(placeholder);
    } while (
        Object.hasOwn(vault.originalValuesByPlaceholder, placeholder) ||
        collisions.includes(placeholder)
    );

    setOwnValue(vault.originalValuesByPlaceholder, placeholder, value);
    setOwnValue(vault.lastIndexByEntityType, entityType, index);
    state.placeholderByValue.set(value, placeholder);
    return placeholder;
}

function formatPlaceholder({
    settings,
    entityType,
    index,
}: {
    settings: RedactionSettingsType;
    entityType: string;
    index: number;
}): string {
    const placeholder: unknown = settings.formatPlaceholder(entityType, index);
    if (typeof placeholder === "string" && placeholder.length > 0) {
        return placeholder;
    }
    throw new TypeError(
        `${settings.functionName}: expected "formatPlaceholder" to return a non-empty string, but received ${describeReceived(placeholder)}.`,
    );
}

function readLastIndex(vault: RedactionVaultType, entityType: string): number {
    return Object.hasOwn(vault.lastIndexByEntityType, entityType)
        ? (vault.lastIndexByEntityType[entityType] as number)
        : 0;
}

/**
 * Writes an own property, so a key such as `__proto__` from a custom
 * placeholder or entity type is stored as data.
 */
function setOwnValue<Value>(
    record: Record<string, Value>,
    key: string,
    value: Value,
): void {
    Object.defineProperty(record, key, {
        value,
        enumerable: true,
        writable: true,
        configurable: true,
    });
}

function isVault(value: unknown): value is RedactionVaultType {
    if (typeof value !== "object" || value === null) return false;

    const { originalValuesByPlaceholder, lastIndexByEntityType } =
        value as Partial<RedactionVaultType>;
    return (
        isRecordOf(
            originalValuesByPlaceholder,
            (item) => typeof item === "string",
        ) &&
        isRecordOf(
            lastIndexByEntityType,
            (item) => Number.isSafeInteger(item) && (item as number) >= 0,
        )
    );
}

function isRecordOf(
    value: unknown,
    isItem: (item: unknown) => boolean,
): value is Record<string, unknown> {
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
        return false;
    }
    return Object.values(value).every((item) => isItem(item));
}
