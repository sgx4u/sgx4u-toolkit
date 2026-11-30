import type { ProviderRulesType } from "../types/provider-rules.type.js";
import type { ToolSchemaProviderType } from "../types/tool-schema-provider.type.js";

/** Fields every provider sets. The rest use the permissive default. */
export interface ProviderRulesInputType {
    provider: ToolSchemaProviderType;
    passThrough?: boolean;
    keptKeywords?: readonly string[];
    stringFormats?: readonly string[];
    closeObjects?: boolean;
    requireAdditionalPropertiesFalse?: boolean;
    requireObjectRoot?: boolean;
    warnWhenRootIsNotObject?: boolean;
    allowRecursiveReferences?: boolean;
    warnOnRecursiveReferences?: boolean;
    maximumDepth?: number;
    maximumProperties?: number;
    maximumEnumValues?: number;
    maximumEnumCharacters?: number;
    enumCharacterValueThreshold?: number;
    maximumNameAndEnumCharacters?: number;
    maximumOptionalParameters?: number;
    maximumUnionParameters?: number;
    rewriteOneOfToAnyOf?: boolean;
    rewriteNullable?: boolean;
    rewriteConstToEnum?: boolean;
    moveDefinitionsToDefs?: boolean;
    restrictPattern?: boolean;
    allowedMinItems?: readonly number[];
    primitiveEnumOnly?: boolean;
    primitiveConstOnly?: boolean;
    rejectAnyOfBesideType?: boolean;
    rejectConflictingAllOf?: boolean;
}

/**
 * Fills a provider rule table.
 *
 * Omitted flags are off. An omitted format list keeps every format. The
 * returned set is a copy, so a later fine-tuned filter cannot change the
 * table another call still holds.
 */
export function createProviderRules(
    input: ProviderRulesInputType,
): ProviderRulesType {
    return {
        provider: input.provider,
        passThrough: input.passThrough ?? false,
        keptKeywords: new Set(input.keptKeywords ?? []),
        stringFormats:
            input.stringFormats === undefined
                ? undefined
                : new Set(input.stringFormats),
        closeObjects: input.closeObjects ?? false,
        requireAdditionalPropertiesFalse:
            input.requireAdditionalPropertiesFalse ?? false,
        requireObjectRoot: input.requireObjectRoot ?? false,
        warnWhenRootIsNotObject: input.warnWhenRootIsNotObject ?? false,
        allowRecursiveReferences: input.allowRecursiveReferences ?? true,
        warnOnRecursiveReferences: input.warnOnRecursiveReferences ?? false,
        maximumDepth: input.maximumDepth,
        maximumProperties: input.maximumProperties,
        maximumEnumValues: input.maximumEnumValues,
        maximumEnumCharacters: input.maximumEnumCharacters,
        enumCharacterValueThreshold: input.enumCharacterValueThreshold,
        maximumNameAndEnumCharacters: input.maximumNameAndEnumCharacters,
        maximumOptionalParameters: input.maximumOptionalParameters,
        maximumUnionParameters: input.maximumUnionParameters,
        rewriteOneOfToAnyOf: input.rewriteOneOfToAnyOf ?? false,
        rewriteNullable: input.rewriteNullable ?? false,
        rewriteConstToEnum: input.rewriteConstToEnum ?? false,
        moveDefinitionsToDefs: input.moveDefinitionsToDefs ?? false,
        restrictPattern: input.restrictPattern ?? false,
        allowedMinItems:
            input.allowedMinItems === undefined
                ? undefined
                : new Set(input.allowedMinItems),
        primitiveEnumOnly: input.primitiveEnumOnly ?? false,
        primitiveConstOnly: input.primitiveConstOnly ?? false,
        rejectAnyOfBesideType: input.rejectAnyOfBesideType ?? false,
        rejectConflictingAllOf: input.rejectConflictingAllOf ?? false,
    };
}
