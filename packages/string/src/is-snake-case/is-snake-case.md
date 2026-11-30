# `isSnakeCase`

Reports whether `value` is already snakeCase.

## Import

```ts
import { isSnakeCase } from "@sgx4u/string";
```

## Signature

```ts
function isSnakeCase(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
isSnakeCase("value");
// true
```

## Edge cases

An empty string and a non-string return `false`.

## Related

- [`isCamelCase`](../is-camel-case/is-camel-case.md) Reports whether the string is already camel case.
- [`isPascalCase`](../is-pascal-case/is-pascal-case.md) Reports whether the string is already pascal case.
- [`isKebabCase`](../is-kebab-case/is-kebab-case.md) Reports whether the string is already kebab case.
- [`isConstantCase`](../is-constant-case/is-constant-case.md) Reports whether the string is already constant case.
- [`isTrainCase`](../is-train-case/is-train-case.md) Reports whether the string is already train case.

