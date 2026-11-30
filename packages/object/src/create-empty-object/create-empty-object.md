# `createEmptyObject`

Creates an object with `Object.create`.

## Import

```ts
import { createEmptyObject } from "@sgx4u/object";
```

## Signature

```ts
function createEmptyObject(): object;
function createEmptyObject(
    createEmptyObjectArguments: CreateEmptyObjectArgumentsType,
): object;
```

## Parameters

Call it with no argument, or pass one object with these fields.

### `prototype`

- **Type:** `object | null`
- **Required:** yes
- **Default:**
- **Meaning:** The prototype of the new object. `null` creates an object with no prototype. The property must be own, and the options object must not own any other string key.

## Examples

```ts
createEmptyObject();
// Object.create(null)

const prototype = { kind: "base" };
Object.getPrototypeOf(createEmptyObject({ prototype })) === prototype;
// true
```

## Edge cases

Called with no argument, the prototype is `null`. Pass `{ prototype }` to choose another prototype. The options object is recognized when it is plain, owns `prototype`, and owns no other string key.

A call with no argument uses a `null` prototype. The options form is recognized when the argument is a plain object, owns `prototype`, and owns no other string key. `prototype` may be `null`, an object, or a function. Any other present value throws `TypeError`. An argument that is not that options object also throws `TypeError`.

No argument, or `{ prototype: null }`: `Object.create(null)`.
`{ prototype: someObject }`: An empty object with that prototype.
A function prototype: Accepted.
`prototype` is a string, number, or `undefined`: `TypeError`.
Extra own string keys, or a non-object argument: `TypeError`.

Throws `TypeError` when an argument is not `{ prototype }`, or when `prototype` is not `null` or an object.
