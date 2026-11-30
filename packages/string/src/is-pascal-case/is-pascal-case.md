# `isPascalCase`

Reports whether `value` is already pascalCase.

## Import

```ts
import { isPascalCase } from "@sgx4u/string";
```

## Signature

```ts
function isPascalCase(value: unknown): boolean;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The text this function reads.

## Examples

```ts
isPascalCase("value");
// false
```

## Edge cases

An empty string and a non-string return `false`.

## Related

- [`isCamelCase`](../is-camel-case/is-camel-case.md) Reports whether the string is already camel case.
- [`isSnakeCase`](../is-snake-case/is-snake-case.md) Reports whether the string is already snake case.
- [`isKebabCase`](../is-kebab-case/is-kebab-case.md) Reports whether the string is already kebab case.
- [`isConstantCase`](../is-constant-case/is-constant-case.md) Reports whether the string is already constant case.
- [`isTrainCase`](../is-train-case/is-train-case.md) Reports whether the string is already train case.

