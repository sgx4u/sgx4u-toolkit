import { isPlainObject } from "@sgx4u/object";
import { parseJSONPointer } from "@sgx4u/object/json-patch";
import type { JsonSchemaObjectType } from "../types/json-schema-object.type.js";
import type { ProviderRulesType } from "../types/provider-rules.type.js";
import type {
    ToolSchemaLossyModeType,
    ToolSchemaWarningActionType,
} from "../types/tool-schema-provider.type.js";
import { describeDroppedKeyword } from "./describe-constraint.util.js";
import {
    cloneJsonValue,
    isJsonPrimitive,
    setOwn,
} from "./json-document.util.js";
import { patternUsesUnsupportedFeatures } from "./pattern-features.util.js";
import {
    findRecursiveSchemaPointers,
    referenceTargetPointer,
} from "./reference-cycles.util.js";
import { schemaPointer } from "./schema-pointer.util.js";

/** A warning plus whether it stops a schema from being returned. */
export interface RecordedSchemaWarning {
    path: string;
    keyword: string;
    action: ToolSchemaWarningActionType;
    message: string;
    /** `"error"` mode withholds the schema when this is true. */
    blocksSchema: boolean;
}

interface TransformState {
    rules: ProviderRulesType;
    lossy: ToolSchemaLossyModeType;
    warnings: RecordedSchemaWarning[];
    recursivePointers: ReadonlySet<string>;
    /**
     * Root `definitions` names that clashed with `$defs` and were dropped,
     * or `undefined` when the root `definitions` is not moved.
     */
    droppedDefinitionNames: ReadonlySet<string> | undefined;
    path: (string | number)[];
    stack: object[];
}

const supportedTypeNames = new Set([
    "string",
    "number",
    "integer",
    "boolean",
    "object",
    "array",
    "null",
]);

const schemaMapKeywords = new Set([
    "properties",
    "patternProperties",
    "$defs",
    "definitions",
]);

const schemaArrayKeywords = new Set(["anyOf", "allOf", "oneOf", "prefixItems"]);

const numericKeywords = new Set([
    "minimum",
    "maximum",
    "exclusiveMinimum",
    "exclusiveMaximum",
    "multipleOf",
    "minLength",
    "maxLength",
    "maxItems",
]);

/**
 * Annotations that do not change what the schema accepts.
 *
 * Dropping one does not withhold the schema in `"error"` mode, and
 * `"describe"` mode adds no sentence for it.
 */
const annotationKeywords = new Set([
    "$schema",
    "$id",
    "$comment",
    "$anchor",
    "$vocabulary",
    "examples",
    "example",
    "deprecated",
    "readOnly",
    "writeOnly",
]);

/**
 * Copies `document` into a provider schema.
 *
 * The input object is only read. Keyword decisions come from `rules`.
 * `"describe"` appends one sentence per dropped keyword. The returned
 * warnings say which changes withhold the schema.
 */
export function transformSchemaDocument(
    document: JsonSchemaObjectType,
    rules: ProviderRulesType,
    lossy: ToolSchemaLossyModeType,
): { schema: JsonSchemaObjectType; warnings: RecordedSchemaWarning[] } {
    const warnings: RecordedSchemaWarning[] = [];
    const state: TransformState = {
        rules,
        lossy,
        warnings,
        recursivePointers: findRecursiveSchemaPointers(document),
        droppedDefinitionNames: findDroppedDefinitionNames(document, rules),
        path: [],
        stack: [],
    };
    return {
        schema: transformSchemaObject(document, state),
        warnings,
    };
}

/**
 * Root `definitions` names that `moveDefinitions` will drop because the
 * root `$defs` already has them.
 *
 * Returns `undefined` when the root `definitions` stays where it is, so
 * `#/definitions` references are left alone.
 */
function findDroppedDefinitionNames(
    document: JsonSchemaObjectType,
    rules: ProviderRulesType,
): ReadonlySet<string> | undefined {
    if (!rules.moveDefinitionsToDefs || !isPlainObject(document.definitions)) {
        return undefined;
    }
    const definitions =
        isPlainObject(document.$defs) && rules.keptKeywords.has("$defs")
            ? document.$defs
            : {};
    return new Set(
        Object.keys(document.definitions).filter((name) =>
            Object.hasOwn(definitions, name),
        ),
    );
}

/** Whether `node` describes an object, including a nullable object. */
export function isObjectSchemaNode(node: JsonSchemaObjectType): boolean {
    if (typeIncludes(node, "object")) return true;
    if (isPlainObject(node.properties)) return true;
    if (isPlainObject(node.patternProperties)) return true;
    if ("additionalProperties" in node) return true;
    return false;
}

function transformSchemaObject(
    node: JsonSchemaObjectType,
    state: TransformState,
): JsonSchemaObjectType {
    if (state.stack.includes(node)) {
        // The pointer names the cyclic node itself, not a "schema" child of it.
        state.warnings.push({
            path: schemaPointer(state.path),
            keyword: "schema",
            action: "dropped",
            message: "Removed a cyclic schema object.",
            blocksSchema: state.lossy === "error",
        });
        return {};
    }

    state.stack.push(node);
    const output: JsonSchemaObjectType = {};
    const sentences: string[] = [];
    const rules = state.rules;
    const willHaveAnyOf =
        Array.isArray(node.anyOf) ||
        (rules.rewriteOneOfToAnyOf && Array.isArray(node.oneOf));
    let nullable = false;

    try {
        for (const key of Object.keys(node)) {
            if (
                rules.rejectAnyOfBesideType &&
                willHaveAnyOf &&
                (key === "type" || key === "properties")
            ) {
                removeKeyword(
                    state,
                    sentences,
                    key,
                    `${key} cannot sit beside anyOf for this provider.`,
                    true,
                );
                continue;
            }
            if (key === "definitions" && rules.moveDefinitionsToDefs) continue;
            if (
                key === "additionalProperties" &&
                (rules.closeObjects || rules.requireAdditionalPropertiesFalse)
            ) {
                continue;
            }

            const value = node[key];
            if (key === "nullable" && rules.rewriteNullable) {
                if (value === true) nullable = true;
                else {
                    removeKeyword(
                        state,
                        sentences,
                        key,
                        "Dropped nullable.",
                        false,
                    );
                }
                continue;
            }
            if (key === "$ref") {
                if (
                    typeof value === "string" &&
                    rules.keptKeywords.has("$ref")
                ) {
                    applyReference(output, value, state, sentences);
                } else {
                    removeKeyword(state, sentences, key, "Removed $ref.", true);
                }
                continue;
            }
            if (key === "oneOf" && rules.rewriteOneOfToAnyOf) {
                rewriteOneOf(output, node, value, state, sentences);
                continue;
            }
            if (key === "const" && rules.rewriteConstToEnum) {
                rewriteConst(output, node, value, state, sentences);
                continue;
            }
            if (!rules.keptKeywords.has(key)) {
                if (annotationKeywords.has(key)) {
                    // Nothing the model must follow is lost, so no sentence
                    // is written, even in "describe" mode.
                    recordWarning(
                        state,
                        state.path,
                        key,
                        "dropped",
                        `Dropped the ${key} annotation.`,
                        false,
                    );
                } else {
                    removeKeyword(
                        state,
                        sentences,
                        key,
                        describeDroppedKeyword(key, value),
                        true,
                    );
                }
                continue;
            }
            copyKeptKeyword(output, key, value, state, sentences);
        }

        if (rules.moveDefinitionsToDefs && isPlainObject(node.definitions)) {
            moveDefinitions(output, node.definitions, state, sentences);
        }
        if (nullable) {
            const keyword = addNullToSchema(output);
            if (keyword) {
                recordWarning(
                    state,
                    state.path,
                    "nullable",
                    "rewritten",
                    "Rewrote nullable to a null union.",
                    false,
                );
            }
        }
        closeObject(output, node, state, sentences);
        if (sentences.length > 0) appendSentences(output, sentences);
        return output;
    } finally {
        state.stack.pop();
    }
}

function copyKeptKeyword(
    output: JsonSchemaObjectType,
    key: string,
    value: unknown,
    state: TransformState,
    sentences: string[],
): void {
    const rules = state.rules;
    if (key === "format") {
        if (
            typeof value === "string" &&
            (rules.stringFormats === undefined ||
                rules.stringFormats.has(value))
        ) {
            setOwn(output, key, value);
            return;
        }
        removeKeyword(
            state,
            sentences,
            key,
            describeDroppedKeyword(key, value),
            true,
        );
        return;
    }
    if (key === "pattern") {
        if (
            typeof value === "string" &&
            !(rules.restrictPattern && patternUsesUnsupportedFeatures(value))
        ) {
            setOwn(output, key, value);
            return;
        }
        removeKeyword(
            state,
            sentences,
            key,
            typeof value === "string" && rules.restrictPattern
                ? `Must match the pattern ${value}. The provider rejects backreferences, lookaround, and word boundaries.`
                : describeDroppedKeyword(key, value),
            true,
        );
        return;
    }
    if (key === "minItems") {
        if (
            typeof value === "number" &&
            Number.isFinite(value) &&
            (rules.allowedMinItems === undefined ||
                rules.allowedMinItems.has(value))
        ) {
            setOwn(output, key, value);
            return;
        }
        removeKeyword(
            state,
            sentences,
            key,
            describeDroppedKeyword(key, value),
            true,
        );
        return;
    }
    if (key === "enum") {
        if (
            Array.isArray(value) &&
            (!rules.primitiveEnumOnly ||
                value.every((item) => isJsonPrimitive(item)))
        ) {
            setOwn(output, key, cloneJsonValue(value));
            return;
        }
        removeKeyword(
            state,
            sentences,
            key,
            "Enum values must be strings, numbers, booleans, or null.",
            true,
        );
        return;
    }
    if (
        key === "const" &&
        rules.primitiveConstOnly &&
        !isJsonPrimitive(value)
    ) {
        removeKeyword(
            state,
            sentences,
            key,
            "const must be a string, number, boolean, or null.",
            true,
        );
        return;
    }
    if (key === "type") {
        copyType(output, value, state, sentences);
        return;
    }
    if (
        key === "allOf" &&
        rules.rejectConflictingAllOf &&
        allOfConflicts(value)
    ) {
        removeKeyword(
            state,
            sentences,
            key,
            "Dropped allOf because its branches conflict or mix composition keywords.",
            true,
        );
        return;
    }
    if (key === "items" && Array.isArray(value)) {
        removeKeyword(
            state,
            sentences,
            key,
            "Tuple items are not supported. Use prefixItems where the provider allows it.",
            true,
        );
        return;
    }
    if (numericKeywords.has(key)) {
        if (typeof value === "number" && Number.isFinite(value)) {
            setOwn(output, key, value);
            return;
        }
        removeKeyword(
            state,
            sentences,
            key,
            describeDroppedKeyword(key, value),
            true,
        );
        return;
    }
    if (schemaMapKeywords.has(key)) {
        const mapped = transformSchemaMap(value, state, key);
        if (mapped) setOwn(output, key, mapped);
        else
            removeKeyword(
                state,
                sentences,
                key,
                describeDroppedKeyword(key, value),
                true,
            );
        return;
    }
    if (schemaArrayKeywords.has(key)) {
        const mapped = transformSchemaArray(value, state, key);
        if (mapped) setOwn(output, key, mapped);
        else
            removeKeyword(
                state,
                sentences,
                key,
                describeDroppedKeyword(key, value),
                true,
            );
        return;
    }
    if (key === "items" || key === "additionalProperties") {
        if (isPlainObject(value)) {
            setOwn(
                output,
                key,
                transformSchemaObject(value, descend(state, key)),
            );
            return;
        }
        if (typeof value === "boolean") {
            setOwn(output, key, value);
            return;
        }
        removeKeyword(
            state,
            sentences,
            key,
            describeDroppedKeyword(key, value),
            true,
        );
        return;
    }

    const cloned = cloneJsonValue(value);
    if (cloned === undefined) {
        removeKeyword(
            state,
            sentences,
            key,
            describeDroppedKeyword(key, value),
            true,
        );
        return;
    }
    setOwn(output, key, cloned);
}

function copyType(
    output: JsonSchemaObjectType,
    value: unknown,
    state: TransformState,
    sentences: string[],
): void {
    if (typeof value === "string") {
        if (supportedTypeNames.has(value)) {
            setOwn(output, "type", value);
            return;
        }
        removeKeyword(
            state,
            sentences,
            "type",
            `Dropped unsupported type ${value}.`,
            true,
        );
        return;
    }
    if (!Array.isArray(value)) {
        removeKeyword(state, sentences, "type", "Dropped type.", true);
        return;
    }

    const kept: string[] = [];
    let removed = false;
    for (const item of value) {
        if (typeof item === "string" && supportedTypeNames.has(item))
            kept.push(item);
        else removed = true;
    }
    if (kept.length === 0) {
        removeKeyword(state, sentences, "type", "Dropped type.", true);
        return;
    }
    setOwn(output, "type", kept);
    if (removed) {
        recordWarning(
            state,
            state.path,
            "type",
            "rewritten",
            "Removed unsupported names from type.",
            true,
        );
    }
}

function applyReference(
    output: JsonSchemaObjectType,
    reference: string,
    state: TransformState,
    sentences: string[],
): void {
    const target = referenceTargetPointer(reference);
    if (target === undefined) {
        removeKeyword(
            state,
            sentences,
            "$ref",
            "Removed an external $ref.",
            true,
        );
        return;
    }

    const recursive = state.recursivePointers.has(schemaPointer(state.path));
    if (recursive && !state.rules.allowRecursiveReferences) {
        removeKeyword(
            state,
            sentences,
            "$ref",
            "Removed a recursive $ref. This provider cannot express recursive schemas.",
            true,
        );
        return;
    }
    if (recursive && state.rules.warnOnRecursiveReferences) {
        recordWarning(
            state,
            state.path,
            "$ref",
            "warned",
            "This $ref is recursive. Gemini may reject required recursion with 400 INVALID_ARGUMENT. Make the recursive property optional or nullable, or flatten the schema.",
            false,
        );
    }
    const retargeted = retargetDefinitionsReference(
        reference,
        state,
        sentences,
    );
    if (retargeted !== undefined) setOwn(output, "$ref", retargeted);
}

/**
 * The `$ref` to write once the root `definitions` has moved into `$defs`.
 *
 * `#/definitions` and `#/definitions/...` become `#/$defs...`. A reference
 * to a name that was dropped for a `$defs` clash is removed with a warning
 * and returns `undefined`, because pointing it at the `$defs` entry of the
 * same name would silently swap in a different schema.
 */
function retargetDefinitionsReference(
    reference: string,
    state: TransformState,
    sentences: string[],
): string | undefined {
    const dropped = state.droppedDefinitionNames;
    const prefix = "#/definitions";
    if (
        dropped === undefined ||
        (reference !== prefix && !reference.startsWith(`${prefix}/`))
    ) {
        return reference;
    }
    const name = parseJSONPointer(reference.slice(1))?.[1];
    if (name !== undefined && dropped.has(String(name))) {
        removeKeyword(
            state,
            sentences,
            "$ref",
            `Removed a $ref to definitions.${String(name)} because that definition was dropped for a $defs name clash.`,
            true,
        );
        return undefined;
    }
    return `#/$defs${reference.slice(prefix.length)}`;
}

function rewriteOneOf(
    output: JsonSchemaObjectType,
    node: JsonSchemaObjectType,
    value: unknown,
    state: TransformState,
    sentences: string[],
): void {
    if (!Array.isArray(value)) {
        removeKeyword(
            state,
            sentences,
            "oneOf",
            describeDroppedKeyword("oneOf", value),
            true,
        );
        return;
    }
    if (Array.isArray(node.anyOf)) {
        removeKeyword(
            state,
            sentences,
            "oneOf",
            "Dropped oneOf because anyOf is already present.",
            true,
        );
        return;
    }
    const mapped = transformSchemaArray(value, state, "oneOf");
    if (!mapped) {
        removeKeyword(
            state,
            sentences,
            "oneOf",
            describeDroppedKeyword("oneOf", value),
            true,
        );
        return;
    }
    setOwn(output, "anyOf", mapped);
    recordWarning(
        state,
        state.path,
        "oneOf",
        "rewritten",
        "Rewrote oneOf to anyOf. The provider does not support exclusive unions.",
        true,
    );
    if (state.lossy === "describe") {
        sentences.push("Must match exactly one branch.");
    }
}

function rewriteConst(
    output: JsonSchemaObjectType,
    node: JsonSchemaObjectType,
    value: unknown,
    state: TransformState,
    sentences: string[],
): void {
    if (!isJsonPrimitive(value)) {
        removeKeyword(state, sentences, "const", "Dropped const.", true);
        return;
    }
    if ("enum" in node) {
        removeKeyword(
            state,
            sentences,
            "const",
            "Dropped const because enum is already present.",
            true,
        );
        return;
    }
    setOwn(output, "enum", [value]);
    recordWarning(
        state,
        state.path,
        "const",
        "rewritten",
        "Rewrote const to enum.",
        false,
    );
}

function moveDefinitions(
    output: JsonSchemaObjectType,
    definitions: JsonSchemaObjectType,
    state: TransformState,
    sentences: string[],
): void {
    const existing = isPlainObject(output.$defs) ? output.$defs : {};
    recordWarning(
        state,
        state.path,
        "definitions",
        "rewritten",
        "Moved definitions into $defs.",
        false,
    );
    for (const key of Object.keys(definitions)) {
        if (Object.hasOwn(existing, key)) {
            recordWarning(
                state,
                [...state.path, "definitions"],
                key,
                "dropped",
                `Dropped definitions.${key} because $defs already has that name.`,
                true,
            );
            continue;
        }
        const child = definitions[key];
        if (isPlainObject(child)) {
            setOwn(
                existing,
                key,
                transformSchemaObject(
                    child,
                    descend(state, "definitions", key),
                ),
            );
            continue;
        }
        const cloned = cloneJsonValue(child);
        if (cloned !== undefined) setOwn(existing, key, cloned);
    }
    setOwn(output, "$defs", existing);
    if (state.lossy === "describe") {
        sentences.push("Definitions were moved into $defs.");
    }
}

function closeObject(
    output: JsonSchemaObjectType,
    original: JsonSchemaObjectType,
    state: TransformState,
    sentences: string[],
): void {
    const rules = state.rules;
    const objectSchema =
        isObjectSchemaNode(output) || isObjectSchemaNode(original);
    const closes = rules.closeObjects && objectSchema;
    const forbidsExtras =
        (rules.closeObjects || rules.requireAdditionalPropertiesFalse) &&
        objectSchema;
    if (!closes && !forbidsExtras) return;

    if (forbidsExtras && isPlainObject(original.additionalProperties)) {
        setOwn(output, "additionalProperties", false);
        removeKeyword(
            state,
            sentences,
            "additionalProperties",
            "Extra properties are not allowed. The schema they had to match was removed.",
            true,
        );
    } else if (forbidsExtras && original.additionalProperties !== false) {
        setOwn(output, "additionalProperties", false);
        recordWarning(
            state,
            state.path,
            "additionalProperties",
            "rewritten",
            "Set additionalProperties to false.",
            false,
        );
    } else if (forbidsExtras) {
        setOwn(output, "additionalProperties", false);
    }

    if (!closes || !isPlainObject(output.properties)) return;

    const keys = Object.keys(output.properties);
    const originalRequired = strictStringList(original.required);
    const requiredNames = new Set(originalRequired ?? []);
    for (const key of keys) {
        if (requiredNames.has(key)) continue;
        const propertySchema = output.properties[key];
        if (!isPlainObject(propertySchema)) continue;
        const keyword = addNullToSchema(propertySchema);
        if (!keyword) continue;
        recordWarning(
            state,
            [...state.path, "properties", key],
            keyword,
            "rewritten",
            "Allowed null so an optional property can be listed in required.",
            false,
        );
    }

    setOwn(output, "required", keys);
    if (!sameStringList(originalRequired, keys)) {
        recordWarning(
            state,
            state.path,
            "required",
            "rewritten",
            "Listed every property in required.",
            false,
        );
    }
}

function addNullToSchema(node: JsonSchemaObjectType): string | undefined {
    if (allowsNull(node)) return undefined;
    if (typeof node.$ref === "string") {
        const reference = node.$ref;
        const description = node.description;
        const title = node.title;
        for (const key of Object.keys(node)) {
            delete node[key];
        }
        const referenceBranch: JsonSchemaObjectType = {};
        setOwn(referenceBranch, "$ref", reference);
        const nullBranch: JsonSchemaObjectType = {};
        setOwn(nullBranch, "type", "null");
        setOwn(node, "anyOf", [referenceBranch, nullBranch]);
        if (typeof description === "string")
            setOwn(node, "description", description);
        if (typeof title === "string") setOwn(node, "title", title);
        return "anyOf";
    }
    if (typeof node.type === "string" || Array.isArray(node.type)) {
        const types = Array.isArray(node.type) ? node.type : [node.type];
        setOwn(node, "type", [...types, "null"]);
        allowNullValue(node);
        return "type";
    }
    if (Array.isArray(node.enum)) {
        setOwn(node, "enum", [...node.enum, null]);
        return "enum";
    }
    if (Array.isArray(node.anyOf)) {
        const nullBranch: JsonSchemaObjectType = {};
        setOwn(nullBranch, "type", "null");
        setOwn(node, "anyOf", [...node.anyOf, nullBranch]);
        return "anyOf";
    }

    const annotations: JsonSchemaObjectType = {};
    const rest: JsonSchemaObjectType = {};
    for (const key of Object.keys(node)) {
        if (key === "description" || key === "title") {
            setOwn(annotations, key, node[key]);
        } else {
            setOwn(rest, key, node[key]);
        }
    }
    for (const key of Object.keys(node)) delete node[key];
    for (const key of Object.keys(annotations)) {
        setOwn(node, key, annotations[key]);
    }
    const nullBranch: JsonSchemaObjectType = {};
    setOwn(nullBranch, "type", "null");
    setOwn(node, "anyOf", [rest, nullBranch]);
    return "anyOf";
}

/**
 * Lets `enum`, `const`, and `anyOf` accept null once `type` does.
 *
 * Widening `type` alone leaves a value list or a union that a JSON Schema
 * validator still rejects null for. OpenAI's own optional-field example
 * widens only `type`, so this is not something its decoder is known to need.
 * It makes the schema consistent, and it is valid either way. A `const`
 * becomes a two-value enum, and a union gets a null branch.
 */
function allowNullValue(node: JsonSchemaObjectType): void {
    if (Array.isArray(node.enum)) {
        setOwn(node, "enum", [...node.enum, null]);
    } else if (Object.hasOwn(node, "const")) {
        const value = node.const;
        delete node.const;
        setOwn(node, "enum", [value, null]);
    }
    if (Array.isArray(node.anyOf)) {
        const nullBranch: JsonSchemaObjectType = {};
        setOwn(nullBranch, "type", "null");
        setOwn(node, "anyOf", [...node.anyOf, nullBranch]);
    }
}

function allowsNull(node: JsonSchemaObjectType): boolean {
    if (node.type === "null") return true;
    if (Array.isArray(node.type) && node.type.includes("null")) return true;
    if (node.const === null) return true;
    if (Array.isArray(node.enum) && node.enum.some((item) => item === null)) {
        return true;
    }
    if (!Array.isArray(node.anyOf)) return false;
    return node.anyOf.some(
        (branch) => isPlainObject(branch) && branch.type === "null",
    );
}

function transformSchemaMap(
    value: unknown,
    state: TransformState,
    key: string,
): JsonSchemaObjectType | undefined {
    if (!isPlainObject(value)) return undefined;
    const copy: JsonSchemaObjectType = {};
    for (const propertyName of Object.keys(value)) {
        setOwn(
            copy,
            propertyName,
            transformChild(
                value[propertyName],
                descend(state, key, propertyName),
            ),
        );
    }
    return copy;
}

function transformSchemaArray(
    value: unknown,
    state: TransformState,
    key: string,
): unknown[] | undefined {
    if (!Array.isArray(value)) return undefined;
    return value.map((item, index) =>
        transformChild(item, descend(state, key, index)),
    );
}

function transformChild(value: unknown, state: TransformState): unknown {
    if (isPlainObject(value)) return transformSchemaObject(value, state);
    if (typeof value === "boolean") return value;
    const cloned = cloneJsonValue(value);
    return cloned === undefined ? {} : cloned;
}

function allOfConflicts(value: unknown): boolean {
    if (!Array.isArray(value) || value.length < 2) return false;
    const branches = value.filter((item) => isPlainObject(item));
    if (branches.length < 2) return false;

    let seenType: string | undefined;
    let mixesComposition = false;
    for (const branch of branches) {
        if ("$ref" in branch || "anyOf" in branch || "allOf" in branch) {
            mixesComposition = true;
        }
        if (typeof branch.type === "string") {
            if (seenType !== undefined && seenType !== branch.type) return true;
            seenType = branch.type;
        }
    }
    return mixesComposition;
}

function removeKeyword(
    state: TransformState,
    sentences: string[],
    keyword: string,
    message: string,
    lossyChange: boolean,
): void {
    const action: ToolSchemaWarningActionType =
        state.lossy === "describe" ? "described" : "dropped";
    if (state.lossy === "describe") sentences.push(message);
    recordWarning(state, state.path, keyword, action, message, lossyChange);
}

function recordWarning(
    state: TransformState,
    path: readonly (string | number)[],
    keyword: string,
    action: ToolSchemaWarningActionType,
    message: string,
    lossyChange: boolean,
): void {
    state.warnings.push({
        path: schemaPointer([...path, keyword]),
        keyword,
        action,
        message,
        blocksSchema: lossyChange && state.lossy === "error",
    });
}

function appendSentences(
    output: JsonSchemaObjectType,
    sentences: string[],
): void {
    const existing =
        typeof output.description === "string" ? output.description : "";
    const text = sentences.join(" ");
    setOwn(
        output,
        "description",
        existing.length > 0 ? `${existing} ${text}` : text,
    );
}

function descend(
    state: TransformState,
    ...segments: (string | number)[]
): TransformState {
    return {
        ...state,
        path: [...state.path, ...segments],
    };
}

function typeIncludes(node: JsonSchemaObjectType, typeName: string): boolean {
    if (node.type === typeName) return true;
    return Array.isArray(node.type) && node.type.includes(typeName);
}

function strictStringList(value: unknown): string[] | undefined {
    if (!Array.isArray(value)) return undefined;
    const names: string[] = [];
    for (const item of value) {
        if (typeof item !== "string") return undefined;
        names.push(item);
    }
    return names;
}

function sameStringList(
    left: string[] | undefined,
    right: readonly string[],
): boolean {
    if (!left || left.length !== right.length) return false;
    return left.every((item, index) => item === right[index]);
}
