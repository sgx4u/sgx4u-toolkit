<a id="readme-top"></a>

> **Not yet audited. Do not use it to protect production systems until an outside security audit is complete.** The audit must also cover [`@sgx4u/string/html-parser`](../string/src/parse-html-fragment/parse-html-fragment.md), because the parser decides what is a tag, an attribute, and a URL. This package is marked `"private": true` and has no changeset, so promoting `develop` will not publish it.

<div align="center">
    <a href="https://github.com/sgx4u/sgx4u-toolkit">
        <img src="https://github.com/sgx4u/sgx4u-toolkit/blob/develop/logo.svg?raw=true" width="75" alt="SGX4U" />
    </a>

<h1 align="center">🌟 @sgx4u/sanitize 🌟</h1>

<h3 align="center">Removes everything but an allowlist from untrusted HTML, without a DOM.</h3>

<p align="center">
    <a href="../../.github/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/sgx4u/sgx4u-toolkit/ci.yml?branch=develop&style=for-the-badge&label=ci&labelColor=353535" alt="ci" /></a>
    <a href="../../LICENSE"><img src="https://img.shields.io/github/license/sgx4u/sgx4u-toolkit?style=for-the-badge&labelColor=353535&color=4f46e5" alt="License: MIT" /></a>
    <a href="./package.json"><img src="https://img.shields.io/badge/node-%3E%3D22.12-339933?style=for-the-badge&logo=nodedotjs&logoColor=white&labelColor=353535" alt="Node &gt;=22.12" /></a>
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p align="center">Part of <a href="../../README.md">@sgx4u/toolkit</a>.</p>
</div>

<br />

<h2 id="about">💫 About</h2>

`@sgx4u/sanitize` will remove everything but a strict allowlist from untrusted HTML, without a DOM, so it can run on Workers, Deno, Bun, Node, and browsers. Config names follow the native Sanitizer API, plus `allowedURLSchemes`.

This pull request only scaffolds the package and validates that config. `createSanitizer` returns `{ config }`. It does not sanitize HTML yet. `sanitizeHTML` is added in the next pull request. A stub that returned its input, or an empty string, would look like a sanitizer and would not be one.

The default policy keeps a small set of typographic and structural elements. There is no `class`, `id`, `style`, `on*`, or `data-*` by default. Unknown elements are dropped with their subtree, unless a later config lists them in `replaceWithChildrenElements`. `script`, `style`, `iframe`, `object`, `embed`, `svg`, `math`, and the rest of the always-removed list cannot be allowed or unwrapped. URL-bearing attributes, including each `srcset` candidate, will only keep `http`, `https`, `mailto`, and relative URLs. A rejected URL will drop the attribute, not the element.

Experimental (`0.x`). Breaking changes may land in minor versions until 1.0.0.

The parameter list for every export is in [FUNCTIONS.md](./FUNCTIONS.md).

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<br />

<h2 id="installation">📥 Installation</h2>

The package is private and is not on npm. Import it from this workspace after an outside audit, when a later pull request marks it public and adds a changeset.

Requires Node `>=22.12`. It ships ESM (`import`) and CommonJS (`require`). It has no runtime dependencies in this pull request. A later pull request will depend on `@sgx4u/string` for `parseHTMLFragment`, `escapeHTML`, and `getHTMLAttributeURLScheme`.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<br />

<h2 id="usage">💡 Usage</h2>

```ts
import { createSanitizer, defaultSanitizerConfig } from "@sgx4u/sanitize";

const sanitizer = createSanitizer();
sanitizer.config.allowedURLSchemes;
// ["http", "https", "mailto"]

createSanitizer({
    ...defaultSanitizerConfig,
    attributes: [...defaultSanitizerConfig.attributes, "class"],
}).config.needsDomClobberingDenylist;
// false

createSanitizer({ attributes: ["id"] }).config.needsDomClobberingDenylist;
// true
```

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<br />

<h2 id="functions">📘 Functions</h2>

- [`createSanitizer`](./src/create-sanitizer/create-sanitizer.md) Returns a sanitizer that holds a validated, frozen policy.
- `defaultSanitizerConfig` The frozen default allowlist. Spread it and replace a field; `createSanitizer` still validates the result.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<br />

<h2 id="limits">🚧 What this package does not do</h2>

It does not sanitize HTML in this pull request. It does not allow SVG or MathML, sanitize CSS, honour `srcdoc`, ship a DOM-based browser path or `setHTML` wrapper, integrate Trusted Types, or minify or pretty-print markup. Event-handler attributes, `style`, and `srcdoc` cannot be allowed. `javascript`, `vbscript`, and `data` cannot be added to `allowedURLSchemes`.

`createSanitizer` throws `TypeError` when `config` is not an object, a field has the wrong type, or a key is unknown. It throws `RangeError` when a name is malformed, a forbidden element, attribute, or scheme is requested, or two fields conflict.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<br />

<h2 id="runtime-support">🌐 Runtime support</h2>

Runtime: `universal`. Universal code uses web standards and runs in browsers, workers, and Node.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<br />

<h2 id="contributing">🤝 Contributing</h2>

Repository rules are in [CONTRIBUTING.md](../../CONTRIBUTING.md).

Owner: `@sgx4u`

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<br />

<h2 id="license">📄 License</h2>

[MIT](../../LICENSE) © 2026 Subhajit Ghosh

<p align="right">(<a href="#readme-top">back to top</a>)</p>
