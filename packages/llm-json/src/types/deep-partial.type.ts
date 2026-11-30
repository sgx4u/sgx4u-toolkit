/**
 * `Value` with every object field optional, recursively.
 *
 * Arrays stay arrays. Primitives stay as they are. A partial parse uses this
 * when a value is still growing.
 */
export type DeepPartial<Value> = Value extends
    string | number | boolean | bigint | symbol | null | undefined
    ? Value
    : Value extends readonly (infer Element)[]
      ? DeepPartial<Element>[]
      : Value extends object
        ? { [Key in keyof Value]?: DeepPartial<Value[Key]> }
        : Value;
