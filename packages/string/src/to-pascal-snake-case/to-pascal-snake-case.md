# `toPascalSnakeCase`

Converts `value` to pascal snake case (`Foo_Bar`).

## Import

```ts
import { toPascalSnakeCase } from "@sgx4u/string";
```

## Signature

```ts
function toPascalSnakeCase(value: string): string | undefined;
function toPascalSnakeCase(
    options: CaseConversionOptionsType,
): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

### `locale`

- **Type:** `LocaleArgumentType`
- **Required:** no
- **Default:** the runtime locale
- **Meaning:** Locale passed to casing.

### `keepConsecutiveUppercase`

- **Type:** `boolean`
- **Required:** no
- **Default:** false
- **Meaning:** When `true`, an acronym such as `ID` stays uppercase in camel, pascal, train, and pascal-snake.

### `mergeAmbiguousCharacters`

- **Type:** `boolean`
- **Required:** no
- **Default:** false
- **Meaning:** When `true`, a letter and a neighboring digit stay in one word.

## Examples

```ts
toPascalSnakeCase("foo bar");
// "Foo_Bar"
```

## Edge cases

A non-string returns `undefined`. An empty `locale` throws `RangeError`. Throws `TypeError` when an option has the wrong type.
