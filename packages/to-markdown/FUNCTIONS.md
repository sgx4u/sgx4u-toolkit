# Function reference

Every export of `@sgx4u/to-markdown`. A function that takes one value takes that value directly. A function that takes several takes one flat object. Optional fields show their default in the parameters column.

| Function                                         | Parameters                                                                                                                       | Returns                | Description                              |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- | ---------------------- | ---------------------------------------- |
| [`toMarkdown`](./src/to-markdown/to-markdown.md) | `html: string`                                                                                                                   | `string`               | Converts HTML to Markdown without a DOM. |
| [`toMarkdown`](./src/to-markdown/to-markdown.md) | `{ html: string, preset?: "default" \| "llm" = "default", baseURL?: string = undefined, dropElements?: readonly string[] = [] }` | `{ markdown: string }` | Converts HTML to Markdown without a DOM. |
