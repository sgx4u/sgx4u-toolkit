# `isRegisteredIdeographicVariation`

Reports whether `sequence` is one registered ideographic variation sequence.

## Import

```ts
import { isRegisteredIdeographicVariation } from "@sgx4u/unicode-guard/ideographic-variation";
```

## Signature

```ts
function isRegisteredIdeographicVariation(sequence: string): boolean;
```

## Parameters

### `sequence`

- **Type:** `string`
- **Required:** yes
- **Default:**
- **Meaning:** Exactly one base character followed by one variation selector from U+E0100 through U+E01EF. The check uses the Ideographic Variation Database of 2026-08-03.

## Examples

```ts
isRegisteredIdeographicVariation("\u3402\u{E0100}");
// true

isRegisteredIdeographicVariation("\u4E00\u{E0120}");
// false
```

## Edge cases

An empty string, a base without a selector, a selector without a base, a selector outside U+E0100 through U+E01EF, and a registered sequence followed by more text all return `false`. A lone surrogate does not throw. A non-string `sequence` throws `TypeError`.

The subpath carries the database, about 17 kB brotli. The root entry does not import it.

## Related

- [`stripUnregisteredIdeographicVariations`](../strip-unregistered-ideographic-variations/strip-unregistered-ideographic-variations.md) removes the selectors this check rejects from longer text.
- [`guardText`](../../guard-text/guard-text.md) keeps VS17 through VS256 after any ideograph without checking the database.
