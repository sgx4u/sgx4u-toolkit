# `toCamelCase`

Converts `value` to camel case (`fooBar`).

## Import

```ts
import { toCamelCase } from "@sgx4u/string";
```

## Signature

```ts
function toCamelCase(value: string): string | undefined;
function toCamelCase(options: CaseConversionOptionsType): string | undefined;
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
toCamelCase("XMLHttpRequest"); // "xmlHttpRequest"
toCamelCase("userID"); // "userId"
toCamelCase({ value: "userID", keepConsecutiveUppercase: true }); // "userID"
toCamelCase({ value: "foo-BAR", keepConsecutiveUppercase: true }); // "fooBAR"
toCamelCase({ value: "V1.2", mergeAmbiguousCharacters: true }); // "v12"
toCamelCase({ value: "I", locale: "tr-TR" }); // "ı"
toCamelCase("__typename"); // "typename"
toCamelCase("version2Beta"); // "version2Beta"
```

## Edge cases

A non-string returns `undefined`. An empty `locale` throws `RangeError`. Throws `TypeError` when an option has the wrong type.

## Related

- [`toPascalCase`](../to-pascal-case/to-pascal-case.md) Converts to pascal case.
- [`toSnakeCase`](../to-snake-case/to-snake-case.md) Converts to snake case.
- [`toKebabCase`](../to-kebab-case/to-kebab-case.md) Converts to kebab case.
- [`toConstantCase`](../to-constant-case/to-constant-case.md) Converts to constant case.
- [`convertCase`](../convert-case/convert-case.md) Converts to a case chosen by name.
