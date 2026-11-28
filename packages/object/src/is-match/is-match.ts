import type { PathSegmentType } from "../types/path.type.js";
import { readOwnProperty } from "../utils/dangerous-key.util.js";
import type { EqualOptionsType } from "../utils/equal.util.js";
import { valuesAreEqual } from "../utils/equal.util.js";
import {
    isObjectLikeValue,
    isPlainObjectValue,
} from "../utils/value-kind.util.js";
import type { IsMatchArgumentsType, MatchVisitType } from "./is-match.type.js";

const structuralEquality: EqualOptionsType = {
    includeNonEnumerable: false,
    includeSymbols: false,
};

/**
 * Reports whether `object` has at least the structure in `specification`.
 *
 * Extra keys on `object` are allowed. Nested plain objects recurse. Arrays
 * match by index and may be longer than the specification. Primitives, and
 * any specification that is not a plain object or an array, use deep
 * equality. `null` matches only `null`. A hole in a specification array adds
 * no constraint. The function does not throw.
 *
 * @returns `true` when `object` satisfies `specification`. A non-object argument returns `false`.
 */
export function isMatch(isMatchArguments: IsMatchArgumentsType): boolean {
    if (!isObjectLikeValue(isMatchArguments)) return false;

    return matchesSpecification({
        object: isMatchArguments.object,
        specification: isMatchArguments.specification,
        comparator: undefined,
    });
}

/**
 * Partial comparison shared by `isMatch` and `isMatchWith`.
 *
 * `undefined` from `comparator` keeps the default partial rule. A boolean
 * decides that step. A specification object already on the stack matches, so
 * a cycle ends.
 *
 * @param comparator - Optional override for a step. Pass `undefined` for the default rule only.
 */
export function matchesSpecification({
    object,
    specification,
    comparator,
}: {
    object: unknown;
    specification: unknown;
    comparator: ((details: MatchVisitType) => boolean | undefined) | undefined;
}): boolean {
    return matchNode({
        object,
        specification,
        comparator,
        path: [],
        key: undefined,
        specificationStack: new Set(),
    });
}

/**
 * Compares one step, asking `comparator` first.
 *
 * @param comparator - Optional override. `undefined` means there is none.
 */
function matchNode({
    object,
    specification,
    comparator,
    path,
    key,
    specificationStack,
}: {
    object: unknown;
    specification: unknown;
    comparator: ((details: MatchVisitType) => boolean | undefined) | undefined;
    path: PathSegmentType[];
    key: PropertyKey | undefined;
    specificationStack: Set<object>;
}): boolean {
    if (comparator !== undefined) {
        const compared = comparator(
            visitDetails({ object, specification, path, key }),
        );
        if (compared !== undefined) return compared;
    }

    if (specification === null) return object === null;
    if (Array.isArray(specification)) {
        return matchArray({
            object,
            specification,
            comparator,
            path,
            specificationStack,
        });
    }

    if (isPlainObjectValue(specification)) {
        return matchRecord({
            object,
            specification,
            comparator,
            path,
            specificationStack,
        });
    }

    return valuesAreEqual({
        first: object,
        second: specification,
        options: structuralEquality,
    });
}

/** Builds the comparator argument without assigning an omitted key. */
function visitDetails({
    object,
    specification,
    path,
    key,
}: {
    object: unknown;
    specification: unknown;
    path: PathSegmentType[];
    key: PropertyKey | undefined;
}): MatchVisitType {
    const details: MatchVisitType = { object, path, specification };
    if (key !== undefined) {
        details.key = key;
    }

    return details;
}

/**
 * Matches an array by index. A longer object array is allowed.
 *
 * @param comparator - Optional override.
 * @returns `true` when every present specification index matches.
 */
function matchArray({
    object,
    specification,
    comparator,
    path,
    specificationStack,
}: {
    object: unknown;
    specification: unknown[];
    comparator: ((details: MatchVisitType) => boolean | undefined) | undefined;
    path: PathSegmentType[];
    specificationStack: Set<object>;
}): boolean {
    if (specificationStack.has(specification)) return true;
    if (!Array.isArray(object) || object.length < specification.length) {
        return false;
    }

    specificationStack.add(specification);
    let matched = true;
    for (let index = 0; index < specification.length; index += 1) {
        if (!Object.hasOwn(specification, index)) {
            continue;
        }

        const childMatches = matchNode({
            object: object[index],
            specification: specification[index],
            comparator,
            path: [...path, index],
            key: index,
            specificationStack,
        });
        if (!childMatches) {
            matched = false;
            break;
        }
    }

    specificationStack.delete(specification);
    return matched;
}

/**
 * Matches a plain object key by key. Extra keys on `object` are ignored.
 *
 * @param comparator - Optional override.
 */
function matchRecord({
    object,
    specification,
    comparator,
    path,
    specificationStack,
}: {
    object: unknown;
    specification: Record<string, unknown>;
    comparator: ((details: MatchVisitType) => boolean | undefined) | undefined;
    path: PathSegmentType[];
    specificationStack: Set<object>;
}): boolean {
    if (specificationStack.has(specification)) return true;

    const keys = Object.keys(specification);
    if (!isObjectLikeValue(object)) return keys.length === 0;

    specificationStack.add(specification);
    let matched = true;
    for (const key of keys) {
        const objectValue = Object.hasOwn(object, key)
            ? readOwnProperty({ value: object, key })
            : undefined;
        const childMatches = matchNode({
            object: objectValue,
            specification: readOwnProperty({ value: specification, key }),
            comparator,
            path: [...path, key],
            key,
            specificationStack,
        });
        if (!childMatches) {
            matched = false;
            break;
        }
    }

    specificationStack.delete(specification);
    return matched;
}
