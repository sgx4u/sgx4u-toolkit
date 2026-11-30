# `isKebabCase`

Reports whether `value` is already kebabCase.

## Import

```ts
import { isKebabCase } from "@sgx4u/string";
```

## Signature

```ts
function isKebabCase(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
isKebabCase("value");
// true
```

## Edge cases

An empty string and a non-string return `false`.

## Related

- [`isCamelCase`](../is-camel-case/is-camel-case.md) Reports whether the string is already camel case.
- [`isPascalCase`](../is-pascal-case/is-pascal-case.md) Reports whether the string is already pascal case.
- [`isSnakeCase`](../is-snake-case/is-snake-case.md) Reports whether the string is already snake case.
- [`isConstantCase`](../is-constant-case/is-constant-case.md) Reports whether the string is already constant case.
- [`isTrainCase`](../is-train-case/is-train-case.md) Reports whether the string is already train case.

