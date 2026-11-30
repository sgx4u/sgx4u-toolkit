import type { HTMLAttributeType } from "../tokenize-html/tokenize-html.type.js";

/** One node in the tree built by `parseHTMLFragment`. */
export type HTMLNodeType =
    | {
          type: "element";
          /** The tag name, with ASCII letters lowercased. */
          name: string;
          /** Attributes in source order, values decoded, duplicates dropped. */
          attributes: HTMLAttributeType[];
          /** Child nodes in source order. Void elements have none. */
          children: HTMLNodeType[];
      }
    | {
          type: "text";
          /** Decoded text. Adjacent text is merged into one node. */
          text: string;
      }
    | {
          type: "comment";
          /** The comment data. */
          data: string;
      };

/**
 * The root returned by `parseHTMLFragment`.
 *
 * Nodes are plain objects that the caller owns and may change.
 */
export type HTMLFragmentType = {
    type: "fragment";
    /** Top-level nodes in source order. */
    children: HTMLNodeType[];
};

/** A string call to `parseHTMLFragment` with options. */
export type ParseHTMLFragmentOptionsType = {
    /** The HTML source. */
    value: string;
    /**
     * The deepest node the tree may hold. An element counts itself and
     * its element ancestors, and a text or comment node counts its element
     * ancestors. A start tag that would go deeper is dropped and its
     * content joins the deepest open element. Must be an integer of at
     * least 1.
     *
     * @defaultValue `512`
     */
    maximumDepth?: number;
};

export type { HTMLAttributeType } from "../tokenize-html/tokenize-html.type.js";
