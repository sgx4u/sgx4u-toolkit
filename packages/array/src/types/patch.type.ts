/** One run in a sequence patch that turns one array into another. */
export type ArrayPatchType<Item> =
    | {
          /** Copies the next matching source items into the result. */
          type: "keep";
          /** Source items this run must match, in order. */
          items: Item[];
      }
    | {
          /** Appends items and does not read the source. */
          type: "insert";
          /** Items appended to the result. */
          items: Item[];
      }
    | {
          /** Skips the next matching source items. */
          type: "remove";
          /** Source items this run must match, in order. */
          items: Item[];
      };

/**
 * A key-based comparison of two arrays.
 *
 * Identity is the key. `equals` decides whether two items that share a key
 * are `updated` or `unchanged`. `moved` is the same key and equal values
 * whose index changed.
 */
export type KeyedArrayDiffType<Item> = {
    /** Items whose key is only in the next array. */
    added: Item[];
    /** Items whose key is only in the previous array. */
    removed: Item[];
    /** Items whose key matches and whose values are not equal. */
    updated: Array<{
        /** The item from the previous array. */
        previous: Item;
        /** The item from the next array. */
        next: Item;
    }>;
    /** Equal items whose key matches and whose index changed. */
    moved: Array<{
        /** The item that moved. */
        item: Item;
        /** Index in the previous array. */
        from: number;
        /** Index in the next array. */
        to: number;
    }>;
    /** Equal items whose key matches and whose index is unchanged. */
    unchanged: Item[];
};
