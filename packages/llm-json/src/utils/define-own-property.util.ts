/**
 * Sets an own data property the way `JSON.parse` does.
 *
 * Assignment to `"__proto__"` would call the setter on `Object.prototype`
 * and change the object's prototype. `Object.defineProperty` creates an own
 * data property instead, including for that key.
 */
export function defineOwnProperty(
    target: object,
    key: string,
    value: unknown,
): void {
    Object.defineProperty(target, key, {
        value,
        writable: true,
        enumerable: true,
        configurable: true,
    });
}

/**
 * Shallow-copies a container without walking through `Object.assign` or
 * spread, both of which copy `"__proto__"` by assignment.
 */
export function cloneJSONContainer(value: object): object {
    if (Array.isArray(value)) return value.slice();

    const clone: object = {};
    const keys = Object.getOwnPropertyNames(value);
    for (const key of keys) {
        const descriptor = Object.getOwnPropertyDescriptor(value, key);
        if (descriptor) Object.defineProperty(clone, key, descriptor);
    }
    return clone;
}
