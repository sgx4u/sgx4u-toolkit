# `createRedactor`

Returns `redact` and `restore` with default detectors, style, and placeholder format bound.

## Import

```ts
import { createRedactor } from "@sgx4u/redact";
```

## Signature

```ts
function createRedactor(defaults?: CreateRedactorArgumentsType): RedactorType;
```

## Parameters

### `detectors`

- **Type:** `readonly (RedactionDetectorNameType | RedactionDetectorType)[]`
- **Required:** no
- **Default:** Every built-in detector.
- **Meaning:** Default detectors for each `redact` call. The array is copied.

### `style`

- **Type:** `"placeholder" | "mask"`
- **Required:** no
- **Default:** `"placeholder"`
- **Meaning:** Default replacement style.

### `formatPlaceholder`

- **Type:** `(entityType: string, index: number) => string`
- **Required:** no
- **Default:** `<ENTITY_TYPE_N>`
- **Meaning:** Default placeholder format.

## Examples

```ts
const redactor = createRedactor({ detectors: ["email", "phone"] });
const { text, vault } = redactor.redact({ text: "jane@example.com" });
// text: "<EMAIL_ADDRESS_1>"

redactor.restore({ text, vault });
// "jane@example.com"
```

## Edge cases

The defaults are checked when the redactor is created, so a bad name or style throws there: `TypeError` for a wrong type, including an array as the arguments object, and `RangeError` for an unknown detector name or style. A field passed to the bound `redact` replaces the stored default for that call. Each call starts a new vault unless one is passed, and two redactors share no state.

## Related

- [`redact`](../redact/redact.md) is the function the redactor binds.
