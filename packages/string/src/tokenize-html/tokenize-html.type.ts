/** One attribute on a start tag or an element. */
export type HTMLAttributeType = {
    /** The name, with ASCII letters lowercased and U+0000 replaced by U+FFFD. */
    name: string;
    /** The value with character references decoded. An attribute without `=` has `""`. */
    value: string;
};

/**
 * One token from {@link tokenizeHTML}.
 *
 * `start` and `end` are UTF-16 indexes into the input, and `end` is
 * exclusive, so `html.slice(token.start, token.end)` is the source text.
 */
export type HTMLTokenType =
    | {
          type: "start-tag";
          /** The tag name, with ASCII letters lowercased. */
          name: string;
          /** Attributes in source order. A repeated name keeps only its first occurrence. */
          attributes: HTMLAttributeType[];
          /** Whether the tag ended with `/>`. HTML ignores it on elements that are not void. */
          selfClosing: boolean;
          start: number;
          end: number;
      }
    | {
          type: "end-tag";
          /** The tag name, with ASCII letters lowercased. Attributes on an end tag are dropped. */
          name: string;
          start: number;
          end: number;
      }
    | {
          type: "text";
          /** The text, with character references decoded in data and RCDATA. */
          text: string;
          start: number;
          end: number;
      }
    | {
          type: "comment";
          /** The text between the comment delimiters, or the body of a bogus comment. */
          data: string;
          start: number;
          end: number;
      }
    | {
          type: "doctype";
          start: number;
          end: number;
      };
