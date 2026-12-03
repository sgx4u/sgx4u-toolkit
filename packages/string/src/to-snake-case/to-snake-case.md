# `toSnakeCase`

Converts `value` to snake case (`foo_bar`).

## Import

```ts
import { toSnakeCase } from "@sgx4u/string";
```

## Signature

```ts
function toSnakeCase(value: string): string | undefined;
function toSnakeCase(options: CaseConversionOptionsType): string | undefined;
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
toSnakeCase("foo bar");
// "foo_bar"
```

## Edge cases

A non-string returns `undefined`. An empty `locale` throws `RangeError`. Throws `TypeError` when an option has the wrong type.

## Related

- [`toCamelCase`](../to-camel-case/to-camel-case.md) Converts to camel case.
- [`toPascalCase`](../to-pascal-case/to-pascal-case.md) Converts to pascal case.
- [`toKebabCase`](../to-kebab-case/to-kebab-case.md) Converts to kebab case.
- [`toConstantCase`](../to-constant-case/to-constant-case.md) Converts to constant case.
- [`convertCase`](../convert-case/convert-case.md) Converts to a case chosen by name.
