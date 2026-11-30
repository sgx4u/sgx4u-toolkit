import { isPlainObject } from "@sgx4u/object";
import type {
    ToolSchemaIoType,
    ToolSchemaLossyModeType,
    ToolSchemaProviderType,
} from "../types/tool-schema-provider.type.js";
import { describeReceived } from "@sgx4u/internal";

/** Normalized options for one conversion. */
export interface ToolSchemaSettingsType {
    schema: unknown;
    provider: ToolSchemaProviderType;
    lossy: ToolSchemaLossyModeType;
    io: ToolSchemaIoType;
    fineTuned: boolean;
}

const providerNames = new Set<ToolSchemaProviderType>([
    "openai",
    "anthropic",
    "gemini",
    "mcp",
]);

const lossyModes = new Set<ToolSchemaLossyModeType>([
    "drop",
    "describe",
    "error",
]);

const ioModes = new Set<ToolSchemaIoType>(["input", "output"]);

/**
 * Reads `options` into the settings every converter shares.
 *
 * `boundProvider` fixes the provider for a subpath function. A missing or
 * invalid `provider`, `lossy`, `io`, or `fineTuned` throws `TypeError`. A
 * missing `schema` throws too. Whether `schema` is a schema is decided later
 * and returns `undefined` from the converter instead of throwing.
 */
export function readToolSchemaSettings(
    options: unknown,
    boundProvider?: ToolSchemaProviderType,
): ToolSchemaSettingsType {
    if (!isPlainObject(options)) {
        throw new TypeError(
            `options must be an object. Received ${describeReceived(options)}.`,
        );
    }
    if (!Object.hasOwn(options, "schema") || options.schema === undefined) {
        throw new TypeError("schema is required. Received undefined.");
    }

    const provider = boundProvider ?? options.provider;
    if (!isProvider(provider)) {
        throw new TypeError(
            `provider must be "openai", "anthropic", "gemini", or "mcp". Received ${describeReceived(provider)}.`,
        );
    }

    const lossy = options.lossy === undefined ? "describe" : options.lossy;
    if (!isLossyMode(lossy)) {
        throw new TypeError(
            `lossy must be "drop", "describe", or "error". Received ${describeReceived(options.lossy)}.`,
        );
    }

    const io = options.io === undefined ? "input" : options.io;
    if (!isIo(io)) {
        throw new TypeError(
            `io must be "input" or "output". Received ${describeReceived(options.io)}.`,
        );
    }

    const fineTuned =
        options.fineTuned === undefined ? false : options.fineTuned;
    if (typeof fineTuned !== "boolean") {
        throw new TypeError(
            `fineTuned must be a boolean. Received ${describeReceived(options.fineTuned)}.`,
        );
    }

    return {
        schema: options.schema,
        provider,
        lossy,
        io,
        fineTuned,
    };
}

function isProvider(value: unknown): value is ToolSchemaProviderType {
    return (
        typeof value === "string" &&
        providerNames.has(value as ToolSchemaProviderType)
    );
}

function isLossyMode(value: unknown): value is ToolSchemaLossyModeType {
    return (
        typeof value === "string" &&
        lossyModes.has(value as ToolSchemaLossyModeType)
    );
}

function isIo(value: unknown): value is ToolSchemaIoType {
    return typeof value === "string" && ioModes.has(value as ToolSchemaIoType);
}
