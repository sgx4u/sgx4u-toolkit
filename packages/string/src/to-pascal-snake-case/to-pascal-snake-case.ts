import type { CaseConversionOptionsType } from "../types/case-conversion.type.js";
import { convertCase } from "../utils/convert-case.util.js";

/**
 * Converts `value` to pascal snake case (`Foo_Bar`).
 *
 * Words come from `splitWords`. Separators are removed. The input is not
 * changed. An empty string stays empty.
 *
 * When `keepConsecutiveUppercase` is false, `XMLHttpRequest` becomes a
 * normal capitalisation of each word. When it is true, an acronym such as
 * `XML` or `ID` stays in uppercase in camel, pascal, train, and
 * pascal-snake. Snake, kebab, and constant case lowercase or uppercase
 * every letter, so the flag does not change them.
 *
 * When `mergeAmbiguousCharacters` is false, `v1.2` is `v`, `1`, `2`.
 * When it is true, `V1.2` becomes `v12` in camel case.
 *
 * @returns The converted string, or `undefined` when `value` is not a string.
 * @throws {@link TypeError} When an option has the wrong type.
 * @throws {@link RangeError} When `locale` is an empty string.
 */
export function toPascalSnakeCase(value: string): string | undefined;
/** @returns The converted string, or `undefined` when `value` is not a string. */
export function toPascalSnakeCase(
    options: CaseConversionOptionsType,
): string | undefined;
/** @returns The converted string, or `undefined` when `value` is not a string. */
export function toPascalSnakeCase(valueOrOptions: unknown): string | undefined {
    return convertCase({
        valueOrOptions,
        caseName: "pascal-snake",
        functionName: "toPascalSnakeCase",
    });
}
