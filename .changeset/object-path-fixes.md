---
"@sgx4u/object": patch
---

Summary: Path formatting round-trips, `pickPaths` keeps container types, and large path batches and shared graphs run in linear time.

Fixed: `formatObjectPath`, `findPath`, and `listCircularPaths` write an empty-string key as `[]`, so the dot path parses back to the same segments instead of dropping the key or ending in a dot.
Fixed: `formatObjectPath` with a multi-character `pathDelimiter` keeps a key that ends in the start of the delimiter apart from the delimiter that follows it.
Fixed: `pickPaths` keeps an object as an object when its key looks like an index, so `users.42.name` no longer turns `users` into an array.
Fixed: `pickPaths`, `applyPathUpdates`, and `maskValues` copy each ancestor once per call instead of once per path, so thousands of paths no longer take seconds.
Fixed: `hasCircularReference`, `isJSONValue`, `isJSONObject`, `isJSONArray`, `listCircularPaths`, and `createJSONPatch` walk a node that many paths share once, so a chain of shared nodes no longer takes exponential time.
