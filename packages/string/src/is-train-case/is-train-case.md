# `isTrainCase`

Reports whether `value` is already trainCase.

## Import

```ts
import { isTrainCase } from "@sgx4u/string";
```

## Signature

```ts
function isTrainCase(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
isTrainCase("value");
// false
```

## Edge cases

An empty string and a non-string return `false`.

## Related

- [`isCamelCase`](../is-camel-case/is-camel-case.md) Reports whether the string is already camel case.
- [`isPascalCase`](../is-pascal-case/is-pascal-case.md) Reports whether the string is already pascal case.
- [`isSnakeCase`](../is-snake-case/is-snake-case.md) Reports whether the string is already snake case.
- [`isKebabCase`](../is-kebab-case/is-kebab-case.md) Reports whether the string is already kebab case.
- [`isConstantCase`](../is-constant-case/is-constant-case.md) Reports whether the string is already constant case.

