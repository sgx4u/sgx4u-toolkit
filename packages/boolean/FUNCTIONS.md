# Function reference

Every export of `@sgx4u/boolean`. Guides for each function are linked from the [package README](./README.md).

A function that takes one value takes it directly. A function that takes several named values takes one flat object. `parseBoolean` and `isParseableBoolean` accept either the value or one object that owns `value`.

## Checks and parsing

| Function             | Parameters                                                                                                                                                                                                                                                    | Returns                | Description                                                                                    |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- | ---------------------------------------------------------------------------------------------- |
| `isBoolean`          | `value: unknown`                                                                                                                                                                                                                                              | `value is boolean`     | Reports whether `value` is a primitive boolean.                                                |
| `isTruthy`           | `value: unknown`                                                                                                                                                                                                                                              | `boolean`              | Reports whether `value` is truthy under JavaScript `ToBoolean`.                                |
| `isFalsy`            | `value: unknown`                                                                                                                                                                                                                                              | `boolean`              | Reports whether `value` is falsy under JavaScript `ToBoolean`.                                 |
| `isParseableBoolean` | `value: unknown`                                                                                                                                                                                                                                              | `boolean`              | Reports whether `parseBoolean` would return a boolean for the same value, ignoring `fallback`. |
| `isParseableBoolean` | `{ value: unknown, locale?: string, truthyWords?: readonly string[], falsyWords?: readonly string[], wordListMode?: "extend" \| "replace" = "extend", caseSensitive?: boolean = false, trim?: boolean = true, lenient?: boolean = false }`                    | `boolean`              | Reports whether `parseBoolean` would return a boolean for the same value, ignoring `fallback`. |
| `parseBoolean`       | `value: unknown`                                                                                                                                                                                                                                              | `boolean \| undefined` | Turns a recognized token into `true` or `false`.                                               |
| `parseBoolean`       | `{ value: unknown, locale?: string, truthyWords?: readonly string[], falsyWords?: readonly string[], wordListMode?: "extend" \| "replace" = "extend", caseSensitive?: boolean = false, trim?: boolean = true, lenient?: boolean = false, fallback: boolean }` | `boolean`              | Turns a recognized token into `true` or `false`.                                               |
| `parseBoolean`       | `{ value, locale?, truthyWords?, falsyWords?, wordListMode? = "extend", caseSensitive? = false, trim? = true, lenient? = false }`                                                                                                                             | `boolean \| undefined` | Turns a recognized token into `true` or `false`.                                               |
| `getBooleanWords`    | `{ locale?: string = "en", category?: "truthy" \| "falsy" \| "all" = "all" }` or no argument                                                                                                                                                                  | `BooleanWordsType`     | Returns a new copy of the built-in boolean vocabulary.                                         |
| `listBooleanLocales` | none                                                                                                                                                                                                                                                          | `string[]`             | Lists the language subtags that have yes/no words.                                             |

## Formatting

| Function        | Parameters                                                                                                                                        | Returns               | Description                            |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- | -------------------------------------- |
| `formatBoolean` | `{ value: unknown, style?: BooleanFormatStyleType = "true-false", locale?: string = "en", capitalization?: BooleanCapitalizationType = "lower" }` | `string \| undefined` | Turns a primitive boolean into a word. |

`BooleanFormatStyleType` is `"true-false" | "yes-no" | "on-off" | "enabled-disabled" | "y-n" | "t-f" | "1-0"`.

`BooleanCapitalizationType` is `"lower" | "sentence" | "upper"`.

## Logic

| Function         | Parameters                                     | Returns                | Description                                                                                |
| ---------------- | ---------------------------------------------- | ---------------------- | ------------------------------------------------------------------------------------------ |
| `not`            | `value: unknown`                               | `boolean \| undefined` | Negates a primitive boolean, with the same result as `toggle`.                             |
| `toggle`         | `value: unknown`                               | `boolean \| undefined` | Flips a primitive boolean, with the same result as `not`.                                  |
| `all`            | `values: readonly unknown[]`                   | `boolean \| undefined` | Reports whether every entry is `true`, and an empty list is `true`.                        |
| `any`            | `values: readonly unknown[]`                   | `boolean \| undefined` | Reports whether any entry is `true`, and an empty list is `false`.                         |
| `none`           | `values: readonly unknown[]`                   | `boolean \| undefined` | Reports whether no entry is `true`, and an empty list is `true`.                           |
| `nand`           | `values: readonly unknown[]`                   | `boolean \| undefined` | Reports the negation of `all`, and an empty list is `false`.                               |
| `nor`            | `values: readonly unknown[]`                   | `boolean \| undefined` | Reports the negation of `any`, and an empty list is `true`.                                |
| `xor`            | `values: readonly unknown[]`                   | `boolean \| undefined` | Reports whether an odd number of entries are `true`, and an empty list is `false`.         |
| `xnor`           | `values: readonly unknown[]`                   | `boolean \| undefined` | Reports whether an even number of entries are `true`, and an empty list is `true`.         |
| `implies`        | `{ antecedent: unknown, consequent: unknown }` | `boolean \| undefined` | Reports whether `antecedent` implies `consequent`.                                         |
| `exactlyOne`     | `values: readonly unknown[]`                   | `boolean \| undefined` | Reports whether precisely one entry is `true`, and an empty list is `false`.               |
| `areEqual`       | `values: readonly unknown[]`                   | `boolean \| undefined` | Reports whether every entry is the same boolean, and an empty list is `true`.              |
| `countTrue`      | `values: readonly unknown[]`                   | `number \| undefined`  | Counts entries that are `true`, and an empty list is `0`.                                  |
| `isMajorityTrue` | `values: readonly unknown[]`                   | `boolean \| undefined` | Reports whether `true` strictly outnumbers `false`, and a tie or an empty list is `false`. |

A non-boolean entry makes a logic function return `undefined`. A non-array `values` throws `TypeError`.

## Predicates

`PredicateType<Value>` is `(value: Value) => boolean`.

| Function         | Parameters                                                               | Returns                | Description                                                                                             |
| ---------------- | ------------------------------------------------------------------------ | ---------------------- | ------------------------------------------------------------------------------------------------------- |
| `allPass`        | `predicates: readonly PredicateType<Value>[]`                            | `PredicateType<Value>` | Returns a predicate that is true when every predicate is true, and an empty list is always true.        |
| `anyPass`        | `predicates: readonly PredicateType<Value>[]`                            | `PredicateType<Value>` | Returns a predicate that is true when any predicate is true, and an empty list is always false.         |
| `nonePass`       | `predicates: readonly PredicateType<Value>[]`                            | `PredicateType<Value>` | Returns a predicate that is true when no predicate is true, and an empty list is always true.           |
| `negate`         | `predicate: PredicateType<Value>`                                        | `PredicateType<Value>` | Returns a predicate that negates `predicate`.                                                           |
| `exactlyOnePass` | `predicates: readonly PredicateType<Value>[]`                            | `PredicateType<Value>` | Returns a predicate that is true when exactly one predicate is true, and an empty list is always false. |
| `impliesPass`    | `{ antecedent: PredicateType<Value>, consequent: PredicateType<Value> }` | `PredicateType<Value>` | Returns a predicate for `!antecedent(value) \|\| consequent(value)`.                                    |

A non-function entry throws `TypeError` when the combinator is built.

## `createBoolean`

```ts
function createBoolean(
    config?: BooleanConfigType,
): BooleanInstanceType<BooleanConfigType>;
```

### `locale`

- **Type:** `string`
- **Default:** `"en"`

### `truthyWords`

- **Type:** `readonly string[]`
- **Default:** `[]`

### `falsyWords`

- **Type:** `readonly string[]`
- **Default:** `[]`

### `wordListMode`

- **Type:** `"extend" | "replace"`
- **Default:** `"extend"`

### `caseSensitive`

- **Type:** `boolean`
- **Default:** `false`

### `trim`

- **Type:** `boolean`
- **Default:** `true`

### `lenient`

- **Type:** `boolean`
- **Default:** `false`

### `fallback`

- **Type:** `boolean`
- **Default:** omitted. `parseBoolean` returns `undefined`

### `formatStyle`

- **Type:** `BooleanFormatStyleType`
- **Default:** `"true-false"`

### `formatCapitalization`

- **Type:** `BooleanCapitalizationType`
- **Default:** `"lower"`

A config that sets `fallback` types `instance.parseBoolean(value)` as `boolean`. A call can still set its own `fallback`.

### Instance API

`BooleanInstanceType` has the same functions except `createBoolean`.

| Method                                                                                                                             | Bound defaults                                                                                        | Per-call override                       |
| ---------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | --------------------------------------- |
| `parseBoolean`                                                                                                                     | `locale`, `truthyWords`, `falsyWords`, `wordListMode`, `caseSensitive`, `trim`, `lenient`, `fallback` | Any of those fields                     |
| `isParseableBoolean`                                                                                                               | The same parse fields except `fallback`                                                               | Any parse field. `fallback` is not used |
| `formatBoolean`                                                                                                                    | `locale`, `formatStyle` as `style`, `formatCapitalization` as `capitalization`                        | `locale`, `style`, `capitalization`     |
| `getBooleanWords`                                                                                                                  | `locale`                                                                                              | `locale`, `category`                    |
| `isBoolean`, `isTruthy`, `isFalsy`, `listBooleanLocales`, `not`, `toggle`, the list logic functions, and the predicate combinators | none                                                                                                  | none. They are the package functions    |

Word arrays are copied at creation. Two instances do not share them. The package `parseBoolean` is not affected by any instance.
