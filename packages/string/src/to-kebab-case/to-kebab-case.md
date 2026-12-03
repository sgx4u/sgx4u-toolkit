# `toKebabCase`

Converts `value` to kebab case (`foo-bar`).

## Import

```ts
import { toKebabCase } from "@sgx4u/string";
```

## Signature

```ts
function toKebabCase(value: string): string | undefined;
function toKebabCase(options: CaseConversionOptionsType): string | undefined;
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
toKebabCase("foo bar");
// "foo-bar"
```

## Edge cases

A non-string returns `undefined`. An empty `locale` throws `RangeError`. Throws `TypeError` when an option has the wrong type.

## Related

- [`toCamelCase`](../to-camel-case/to-camel-case.md) Converts to camel case.
- [`toPascalCase`](../to-pascal-case/to-pascal-case.md) Converts to pascal case.
- [`toSnakeCase`](../to-snake-case/to-snake-case.md) Converts to snake case.
- [`toConstantCase`](../to-constant-case/to-constant-case.md) Converts to constant case.
- [`convertCase`](../convert-case/convert-case.md) Converts to a case chosen by name.
