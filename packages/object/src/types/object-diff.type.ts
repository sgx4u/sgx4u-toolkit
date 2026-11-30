/**
 * A structural diff produced by `diffObjects`.
 *
 * Apply it with `applyObjectPatch` and undo it with `revertObjectPatch`.
 * This is not an RFC 6902 JSON Patch.
 */
export type ObjectDiffType =
    | {
          /** The two values are equal. */
          kind: "unchanged";
      }
    | {
          /** The value exists only on the second side. */
          kind: "added";
          /** The added value. */
          value: unknown;
      }
    | {
          /** The value exists only on the first side. */
          kind: "removed";
          /** The removed value. */
          value: unknown;
      }
    | {
          /** Both sides have a value and those values differ. */
          kind: "changed";
          /** The value on the first side. */
          from: unknown;
          /** The value on the second side. */
          to: unknown;
      }
    | {
          /** Both sides are plain objects. */
          kind: "object";
          /** A diff for each key that was compared. */
          properties: Record<string, ObjectDiffType>;
      }
    | {
          /** Both sides are arrays. */
          kind: "array";
          /** A diff for each index that was compared. */
          items: Array<{
              /** The original array index. */
              index: number;
              /** The diff at that index. */
              diff: ObjectDiffType;
          }>;
      };
