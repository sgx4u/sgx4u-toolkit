import type { ToolSchemaProviderType } from "./tool-schema-provider.type.js";

/**
 * Keyword policy for one provider.
 *
 * `keptKeywords` is the allow list. A keyword that is not in it is dropped
 * or rewritten. MCP sets `passThrough` and ignores the allow list.
 */
export interface ProviderRulesType {
    /** Provider these rules describe. */
    provider: ToolSchemaProviderType;
    /** When true, the schema is copied and only the root type is checked. */
    passThrough: boolean;
    /** Keywords copied through, before provider-specific value checks. */
    keptKeywords: ReadonlySet<string>;
    /**
     * Allowed `format` values.
     *
     * `undefined` keeps every string format.
     */
    stringFormats: ReadonlySet<string> | undefined;
    /** OpenAI strict: every object lists every property and forbids extras. */
    closeObjects: boolean;
    /** Anthropic strict: object nodes must set `additionalProperties` to false. */
    requireAdditionalPropertiesFalse: boolean;
    /** OpenAI strict rejects a root that is not an object or that uses `anyOf`. */
    requireObjectRoot: boolean;
    /** Warn when the root `type` is not the string `"object"`, and still return the schema. */
    warnWhenRootIsNotObject: boolean;
    /** Recursive local `$ref` may stay in the schema. */
    allowRecursiveReferences: boolean;
    /** Emit a warning for a recursive local `$ref` even when it is kept. */
    warnOnRecursiveReferences: boolean;
    /** Nesting depth that produces a warning. `undefined` does not check. */
    maximumDepth: number | undefined;
    /** Total `properties` keys that produce a warning. */
    maximumProperties: number | undefined;
    /** Total `enum` values that produce a warning. */
    maximumEnumValues: number | undefined;
    /** Character budget for one enum that has more than `enumCharacterValueThreshold` values. */
    maximumEnumCharacters: number | undefined;
    /** Enum value count above which `maximumEnumCharacters` applies. */
    enumCharacterValueThreshold: number | undefined;
    /** Character budget for property names, definition names, enum values, and const values. */
    maximumNameAndEnumCharacters: number | undefined;
    /** Optional properties across one schema that produce a warning. */
    maximumOptionalParameters: number | undefined;
    /** Union-typed properties across one schema that produce a warning. */
    maximumUnionParameters: number | undefined;
    /** `oneOf` becomes `anyOf`. */
    rewriteOneOfToAnyOf: boolean;
    /** OpenAPI `nullable: true` becomes a null union. */
    rewriteNullable: boolean;
    /** `const` becomes a one-value `enum` when the provider has no `const`. */
    rewriteConstToEnum: boolean;
    /** `definitions` is moved into `$defs`. */
    moveDefinitionsToDefs: boolean;
    /** Reject `pattern` values that use backreferences, lookaround, or word boundaries. */
    restrictPattern: boolean;
    /** `minItems` values that may stay. `undefined` keeps every finite number. */
    allowedMinItems: ReadonlySet<number> | undefined;
    /** `enum` values must be strings, numbers, booleans, or null. */
    primitiveEnumOnly: boolean;
    /** `const` must be a string, number, boolean, or null. */
    primitiveConstOnly: boolean;
    /** `anyOf` cannot sit beside `type` or `properties`. */
    rejectAnyOfBesideType: boolean;
    /** Drop `allOf` when the branches conflict or mix composition keywords. */
    rejectConflictingAllOf: boolean;
}
