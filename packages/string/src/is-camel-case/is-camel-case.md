# `isCamelCase`

Reports whether `value` is already camelCase.

## Import

```ts
import { isCamelCase } from "@sgx4u/string";
```

## Signature

```ts
function isCamelCase(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
isCamelCase("value");
// true
```

## Edge cases

An empty string and a non-string return `false`.

## Related

- [`isPascalCase`](../is-pascal-case/is-pascal-case.md) Reports whether the string is already pascal case.
- [`isSnakeCase`](../is-snake-case/is-snake-case.md) Reports whether the string is already snake case.
- [`isKebabCase`](../is-kebab-case/is-kebab-case.md) Reports whether the string is already kebab case.
- [`isConstantCase`](../is-constant-case/is-constant-case.md) Reports whether the string is already constant case.
- [`isTrainCase`](../is-train-case/is-train-case.md) Reports whether the string is already train case.

