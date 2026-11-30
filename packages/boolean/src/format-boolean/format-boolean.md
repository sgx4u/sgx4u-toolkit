# `formatBoolean`

Turns a primitive boolean into a word.

## Import

```ts
import { formatBoolean } from "@sgx4u/boolean";
```

## Signature

```ts
function formatBoolean(input: FormatBooleanInputType): string | undefined;
```

## Parameters

The call takes one flat object. Strings are not parsed.

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The value to format. Only a primitive boolean produces a string. `null`, a string, and `new Boolean(true)` return `undefined`.

### `style`

- **Type:** `BooleanFormatStyleType`
- **Required:** no
- **Default:** `"true-false"`
- **Meaning:** The word pair to emit. `yes-no` and `y-n` use the locale's first yes word and first no word when that language is known and is not English. For `y-n` outside English the full primary word is used. The other styles keep their English spelling.

### `locale`

- **Type:** `string`
- **Required:** no
- **Default:** `"en"`
- **Meaning:** A BCP 47 tag used to choose a locale yes/no word and to apply capitalization. An unknown language keeps the English spelling.

### `capitalization`

- **Type:** `"lower" | "sentence" | "upper"`
- **Required:** no
- **Default:** `"lower"`
- **Meaning:** `"lower"` keeps the stored spelling, including scripts that have no case. `"sentence"` uppercases the first character. `"upper"` uppercases the whole word with `toLocaleUpperCase(locale)`. `"1-0"` has no letters, so every setting leaves `1` and `0` unchanged.

| Style              | `true`    | `false`    |
| ------------------ | --------- | ---------- |
| `true-false`       | `true`    | `false`    |
| `yes-no`           | `yes`     | `no`       |
| `on-off`           | `on`      | `off`      |
| `enabled-disabled` | `enabled` | `disabled` |
| `y-n`              | `y`       | `n`        |
| `t-f`              | `t`       | `f`        |
| `1-0`              | `1`       | `0`        |

## Examples

```ts
formatBoolean({ value: true });
// "true"

formatBoolean({
    value: true,
    style: "yes-no",
    locale: "fr",
    capitalization: "sentence",
});
// "Oui"

formatBoolean({ value: "true" });
// undefined
```

With the default English parse options, `parseBoolean(formatBoolean({ value, style })) === value` for every style. Pass the same `locale` to both functions to round-trip a locale yes/no word. That includes `enabled-disabled` uppercased with `tr` or `az`, which writes `İ`, and Greek `όχι`, whose uppercase drops the tonos and still parses as `οχι`.

## Edge cases

A non-boolean `value`, including `null`, a string, or `new Boolean(true)`, returns `undefined`. `formatBoolean` throws `TypeError` when the argument is not a non-array object, when `style` or `capitalization` is not a known value, or when `locale` is not a string. `style: "maybe"` and `capitalization: "title"` throw. `style: "1-0"` with `capitalization: "upper"` still returns `"1"` or `"0"`. `locale: "xx"` with `style: "yes-no"` uses English `yes` and `no`.

## Related

- [`parseBoolean`](../parse-boolean/parse-boolean.md) recognizes a word. It does not format a boolean.
- [`getBooleanWords`](../get-boolean-words/get-boolean-words.md) returns the vocabulary a locale can add.
