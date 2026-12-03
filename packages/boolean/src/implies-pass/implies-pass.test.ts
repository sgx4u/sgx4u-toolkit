import { expect, it } from "vitest";
import { impliesPass } from "../index.js";

it("skips the consequent when the antecedent is false", () => {
    const calls: string[] = [];
    const passes = impliesPass<number>({
        antecedent: (value) => {
            calls.push(`antecedent:${value}`);
            return value > 0;
        },
        consequent: (value) => {
            calls.push(`consequent:${value}`);
            return value < 10;
        },
    });
    expect(passes(4)).toBe(true);
    expect(passes(-1)).toBe(true);
    expect(passes(12)).toBe(false);
    expect(calls).toEqual([
        "antecedent:4",
        "consequent:4",
        "antecedent:-1",
        "antecedent:12",
        "consequent:12",
    ]);
});

it("throws when the argument or either predicate is not a function", () => {
    expect(() => impliesPass(null as never)).toThrow(
        /impliesPass: expected "input" to be an object/,
    );
    expect(() => impliesPass(true as never)).toThrow(TypeError);
    expect(() =>
        impliesPass({ antecedent: true, consequent: () => true } as never),
    ).toThrow(/expected "antecedent" to be a function/);
    expect(() =>
        impliesPass({ antecedent: () => true, consequent: false } as never),
    ).toThrow(/expected "consequent" to be a function/);
    expect(() => impliesPass([] as never)).toThrow(
        'impliesPass: expected "input" to be an object, but received an array of length 0.',
    );
});

it("returns a boolean when the consequent returns a truthy or falsy value", () => {
    const antecedent = (): boolean => true;
    const withResult = (result: unknown): ((value: number) => unknown) =>
        impliesPass<number>({
            antecedent,
            consequent: (() => result) as never,
        });

    expect(withResult("yes")(1)).toBe(true);
    expect(withResult(1)(1)).toBe(true);
    expect(withResult(0)(1)).toBe(false);
    expect(withResult("")(1)).toBe(false);
    expect(withResult(undefined)(1)).toBe(false);
});
