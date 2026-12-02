# `createSanitizer`

Returns a sanitizer that holds a validated, frozen policy and a `sanitizeHTML` method that applies it.

## Import

```ts
import { createSanitizer, defaultSanitizerConfig } from "@sgx4u/sanitize";
```

## Signature

```ts
function createSanitizer(config?: SanitizerConfigType): SanitizerType;
```

## Parameters

### `config`

- **Type:** `SanitizerConfigType`
- **Required:** no
- **Default:** `defaultSanitizerConfig`
- **Meaning:** A partial policy. An omitted field keeps the default. An empty array is a narrowing, so `elements: []` allows no elements. Unknown keys throw. Names follow the native Sanitizer API, plus `allowedURLSchemes`.

## Examples

```ts
createSanitizer().config.allowedURLSchemes;
// ["http", "https", "mailto"]
```

```ts
createSanitizer({
    ...defaultSanitizerConfig,
    allowedURLSchemes: ["https"],
}).sanitizeHTML('<a href="http://example.com">x</a>');
// "<a>x</a>"
```

```ts
createSanitizer({
    ...defaultSanitizerConfig,
    attributes: [...defaultSanitizerConfig.attributes, "class"],
}).config.needsDomClobberingDenylist;
// false
```

```ts
createSanitizer({ attributes: ["id"] }).config.needsDomClobberingDenylist;
// true
```

## Edge cases

The returned object has `config` and `sanitizeHTML`. The method is described in [`sanitizeHTML`](../sanitize-html/sanitize-html.md).

`undefined`, or an omitted argument, uses the default policy. A non-object throws `TypeError`. An unknown key, a field with the wrong type, or an element entry that is not a string or a `{ name }` object also throws `TypeError`. Attribute lists on `removeElements` or `replaceWithChildrenElements` throw `TypeError`.

A name that is not a valid HTML element or attribute, or a scheme that is not a valid scheme without a colon, throws `RangeError`. So do elements on the always-removed list (`script`, `style`, `iframe`, `object`, `embed`, `svg`, `math`, and the rest of that list) when they appear in `elements` or `replaceWithChildrenElements`, the attributes `style`, `srcdoc`, and any name that starts with `on` and is longer than two characters, and the schemes `javascript`, `vbscript`, and `data`. Uppercase names are accepted and lowercased with ASCII only, so a Kelvin sign is not a `k`. The same element cannot be both kept and unwrapped.

The input object is not changed. The resolved `config` is frozen. Relative URLs are always allowed and must not be listed in `allowedURLSchemes`. When `id` or `name` ends up allowed on any element, `needsDomClobberingDenylist` is true. Until the DOM-clobbering denylist lands, `sanitizeHTML` drops `id` and `name` in that case.
