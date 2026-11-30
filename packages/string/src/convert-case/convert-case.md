# `convertCase`

Converts `value` to the named case.

## Import

```ts
import { convertCase } from "@sgx4u/string";
```

## Signature

```ts
function convertCase(options: ConvertCaseOptionsType): string | undefined;
```

## Parameters

### `value`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

### `case`

- **Type:** `CaseNameType`
- **Required:** yes
- **Default:**
- **Meaning:** The case to convert to.

### `style`

- **Type:** `TitleCaseStyleType`
- **Required:** no
- **Default:** `"capitalize-every-word"`
- **Meaning:** Title-case style. Used when `case` is `"title"`.

### `smallWords`

- **Type:** `readonly string[]`
- **Required:** no
- **Default:**
- **Meaning:** Title-case small words. Used when `case` is `"title"`.

## Examples

```ts
convertCase({ value: "foo bar", case: "camel" });
// "fooBar"
```

## Edge cases

`case: "foo"` throws `RangeError`. An unknown `style` or an empty `locale` also throws `RangeError`. An option with the wrong type throws `TypeError`. A non-string `value` returns `undefined`.

## Related

- [`toCamelCase`](../to-camel-case/to-camel-case.md) Converts to camel case.
- [`toPascalCase`](../to-pascal-case/to-pascal-case.md) Converts to pascal case.
- [`toSnakeCase`](../to-snake-case/to-snake-case.md) Converts to snake case.
- [`toKebabCase`](../to-kebab-case/to-kebab-case.md) Converts to kebab case.
- [`toConstantCase`](../to-constant-case/to-constant-case.md) Converts to constant case.
