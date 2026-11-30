# `convertKeys`

Copies a plain object with its keys converted to another case.

## Import

```ts
import { convertKeys } from "@sgx4u/object";
```

## Signature

```ts
function convertKeys(
    convertKeysArguments: ConvertKeysArgumentsType,
): Record<string, unknown> | undefined;
```

## Parameters

### `object`

- **Type:** `unknown`
- **Required:** yes
- **Default:**
- **Meaning:** The dictionary whose keys are converted. `null`, primitives, and arrays return `undefined`. Objects inside arrays are converted when `deep` is true.

### `case`

- **Type:** `KeyCaseType`
- **Required:** no
- **Default:** `"camelCase"`
- **Meaning:** The case to apply to each key.

### `deep`

- **Type:** `boolean`
- **Required:** no
- **Default:** `true`
- **Meaning:** When true, also convert nested plain objects and objects inside arrays.

### `preserveConsecutiveUppercase`

- **Type:** `boolean`
- **Required:** no
- **Default:** `false`
- **Meaning:** Keep a run of two or more uppercase letters together in `camelCase` and `pascalCase`. `snakeCase`, `kebabCase`, and `constantCase` still split that run into words.

### `exclude`

- **Type:** `readonly (string | RegExp)[]`
- **Required:** no
- **Default:** `[]`
- **Meaning:** Keys that stay unchanged. A string matches the whole key. A regular expression matches when it tests true. The call does not change `lastIndex`.

### `stopPaths`

- **Type:** `readonly ObjectPathType[]`
- **Required:** no
- **Default:** `[]`
- **Meaning:** Paths whose descendant keys stay unchanged. The key named by the path is still converted. PathsType are matched against the original key names, before conversion. A dot path and a JSON Pointer are read with `pathStyle`.

### `pathStyle`

- **Type:** `PathStyleType`
- **Required:** no
- **Default:** `"dot"`
- **Meaning:** How string values in `stopPaths` are parsed.

## Examples

```ts
convertKeys({ object: { user_id: 1 } });
// { userId: 1 }

convertKeys({
    object: { user_name: { first_name: "A", address_info: { zip_code: "1" } } },
    stopPaths: ["user_name.address_info"],
});
// { userName: { firstName: "A", addressInfo: { zip_code: "1" } } }
```

## Edge cases

Breaks a key on an uppercase letter, on a change between a letter and a digit, and on `-`, `_`, `.`, and whitespace. A leading run of `_` and `$` stays as a prefix. `preserveConsecutiveUppercase` keeps a run of two or more uppercase letters in its original case for `camelCase` and `pascalCase`. `upper` and `lower` do not insert separators: they change the case of the original text after the prefix and put the prefix back. `exclude` leaves a key unchanged. `stopPaths` leaves the keys inside that original path unchanged, while the path's own key may still change. A stopped subtree keeps its original reference. The input is not mutated. `null`, primitives, and arrays return `undefined`.

`HTTPServer`: `false`: camel: `httpServer`.
`HTTPServer`: `false`: pascal: `HttpServer`.
`HTTPServer`: `false`: snake: `http_server`.
`HTTPServer`: `false`: kebab: `http-server`.
`HTTPServer`: `false`: constant: `HTTP_SERVER`.
`HTTPServer`: `true`: camel: `HTTPServer`.
`HTTPServer`: `true`: pascal: `HTTPServer`.
`HTTPServer`: `true`: snake: `http_server`.
`HTTPServer`: `true`: kebab: `http-server`.
`HTTPServer`: `true`: constant: `HTTP_SERVER`.
`userID`: `false`: camel: `userId`.
`userID`: `false`: snake: `user_id`.
`userID`: `false`: constant: `USER_ID`.
`userID`: `true`: camel: `userID`.
`userID`: `true`: pascal: `UserID`.
`userID`: `true`: snake: `user_id`.
`userID`: `true`: constant: `USER_ID`.
`_privateKey`: `false`: camel: `_privateKey`.
`_privateKey`: `false`: snake: `_private_key`.
`userID`: upper: `USERID`.
`userID`: lower: `userid`.
`_privateKey`: upper: `_PRIVATEKEY`.
`_privateKey`: lower: `_privatekey`.
`HTTPServer`: upper: `HTTPSERVER`.
`HTTPServer`: lower: `httpserver`.
`foo-bar`: upper: `FOO-BAR`.

A string in `exclude` matches the whole original key. A regular expression matches when `test` is true. The call does not change `lastIndex`.

`stopPaths` are matched against the original key names, before conversion. `pathStyle` chooses dot paths or JSON Pointers, both read by `resolvePathSegments`. The key named by the path may still be converted. Keys inside that subtree stay as they are, and that subtree keeps its original reference. A canonical integer segment matches an array index, so `item_list.0` and `/item_list/0` both select the first object in `item_list`.

An unknown `case` or `pathStyle` throws `RangeError`. An unparsable stop path throws `RangeError`. `null`, primitives, and arrays return `undefined`. The input is not mutated. A dangerous result key is skipped. When two keys convert to the same name, the later value wins.

Throws `RangeError` when `case` or `pathStyle` is unknown, or a stop path cannot be parsed. Throws `TypeError` when `exclude` or `stopPaths` is not an array, or an `exclude` entry is not a string or regular expression.

## Related

- [`mapKeys`](../map-keys/map-keys.md) Use it when only keys change.
- [`mapValues`](../map-values/map-values.md) Use it when only values change.
- [`mapEntries`](../map-entries/map-entries.md) Use it when keys and values change together.
