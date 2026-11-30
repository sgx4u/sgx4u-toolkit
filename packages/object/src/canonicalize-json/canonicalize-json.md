# `canonicalizeJSON`

Serializes `value` with RFC 8785 canonical JSON.

## Import

```ts
import { canonicalizeJSON } from "@sgx4u/object/hash";
```

## Signature

```ts
function canonicalizeJSON(value: unknown): string | undefined;
```

## Parameters

### `value`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** Object keys are sorted by UTF-16 code units, which is JavaScript's default string sort. There is no whitespace. Strings and finite numbers use `JSON.stringify`, so `-0` becomes `0`. Arrays keep their order and are joined with commas. The result is `undefined` when `value` is not JSON: a cycle, a hole, `undefined`, a function, a symbol, a bigint, `NaN`, an infinity, a symbol key, or an object that is not a plain object or an array. `toJSON` is not called. `undefined` object properties are not dropped; they make the value non-JSON.

## Examples

```ts
canonicalizeJSON({ b: 1, a: 2 });
// '{"a":2,"b":1}'
canonicalizeJSON(-0);
// "0"
canonicalizeJSON([true, null, "a"]);
// '[true,null,"a"]'
canonicalizeJSON(Number.NaN);
// undefined
canonicalizeJSON({ a: undefined });
// undefined
```

## Edge cases

`undefined` is returned for a cycle, an array hole, `undefined`, a function, a symbol, a bigint, `NaN`, an infinity, a symbol key, or an object that is not a plain object or an array. `toJSON` is not called. `undefined` object properties are not dropped; they make the whole value non-JSON. A shared reference that is not a cycle is written again at each location.

This is narrower than `JSON.stringify`, which omits `undefined` object properties and writes `null` for array holes.

`{}` and `[]`: `"{}"` and `"[]"`.
`{ A: 3, a: 2, b: 1 }`: `'{"A":3,"a":2,"b":1}'`.
the same child stored on two keys: the child text is repeated.
a cycle: `undefined`.
a `Date`, `Map`, function, bigint, or symbol: `undefined`.
an array hole: `undefined`.

## Related

- [`hashObject`](../hash-object/hash-object.md) Use it when you need a digest of that text.
