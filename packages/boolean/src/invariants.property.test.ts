import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
    all,
    allPass,
    any,
    anyPass,
    areEqual,
    countTrue,
    exactlyOne,
    exactlyOnePass,
    impliesPass,
    isFalsy,
    isMajorityTrue,
    isTruthy,
    nand,
    negate,
    none,
    nonePass,
    nor,
    not,
    toggle,
    xnor,
    xor,
} from "./index.js";

const propertyParameters = { numRuns: 20, seed: 20_261_130 };

const combinators = [
    { name: "all", fn: all },
    { name: "any", fn: any },
    { name: "none", fn: none },
    { name: "exactlyOne", fn: exactlyOne },
    { name: "isMajorityTrue", fn: isMajorityTrue },
    { name: "nand", fn: nand },
    { name: "nor", fn: nor },
    { name: "xor", fn: xor },
    { name: "xnor", fn: xnor },
    { name: "areEqual", fn: areEqual },
    { name: "countTrue", fn: countTrue },
] as const;

describe("boolean invariants", () => {
    it("agrees with countTrue for every combinator", () => {
        fc.assert(
            fc.property(fc.array(fc.boolean(), { maxLength: 12 }), (values) => {
                const count = countTrue(values);
                if (count === undefined) {
                    throw new Error("countTrue should accept booleans");
                }

                const length = values.length;
                expect(all(values)).toBe(count === length);
                expect(any(values)).toBe(count > 0);
                expect(none(values)).toBe(count === 0);
                expect(exactlyOne(values)).toBe(count === 1);
                expect(isMajorityTrue(values)).toBe(count * 2 > length);
                expect(nand(values)).toBe(not(all(values)));
                expect(nor(values)).toBe(not(any(values)));
                expect(xor(values)).toBe(count % 2 === 1);
                expect(xnor(values)).toBe(count % 2 === 0);
                expect(areEqual(values)).toBe(
                    length === 0 || count === 0 || count === length,
                );
            }),
            propertyParameters,
        );
    });

    it("returns undefined from every combinator when an entry is not a boolean", () => {
        fc.assert(
            fc.property(
                fc.array(fc.boolean(), { maxLength: 8 }),
                fc.integer({ min: 0, max: 8 }),
                fc.oneof(fc.string(), fc.integer(), fc.constant(null)),
                (values, holeIndex, invalid) => {
                    const mixed = [
                        ...values.slice(0, holeIndex),
                        invalid,
                        ...values.slice(holeIndex),
                    ];
                    for (const { fn } of combinators) {
                        expect(fn(mixed)).toBeUndefined();
                    }
                },
            ),
            propertyParameters,
        );
    });

    it("matches the combinators when each predicate returns a fixed boolean", () => {
        fc.assert(
            fc.property(fc.array(fc.boolean(), { maxLength: 12 }), (values) => {
                const predicates = values.map((value) => () => value);
                expect(allPass(predicates)(undefined)).toBe(all(values));
                expect(anyPass(predicates)(undefined)).toBe(any(values));
                expect(nonePass(predicates)(undefined)).toBe(none(values));
                expect(exactlyOnePass(predicates)(undefined)).toBe(
                    exactlyOne(values),
                );
            }),
            propertyParameters,
        );
    });

    it("returns a boolean from every predicate combinator, whatever the predicates return", () => {
        fc.assert(
            fc.property(
                fc.array(fc.anything(), { maxLength: 6 }),
                fc.anything(),
                (results, antecedentResult) => {
                    const predicates = results.map(
                        (result) => (() => result) as never,
                    );
                    const outcomes = [
                        allPass(predicates)(undefined),
                        anyPass(predicates)(undefined),
                        nonePass(predicates)(undefined),
                        exactlyOnePass(predicates)(undefined),
                        negate(predicates[0] ?? (() => false))(undefined),
                        impliesPass({
                            antecedent: (() => antecedentResult) as never,
                            consequent: (predicates[0] ??
                                (() => false)) as never,
                        })(undefined),
                    ];

                    for (const outcome of outcomes) {
                        expect(typeof outcome).toBe("boolean");
                    }
                },
            ),
            propertyParameters,
        );
    });

    it("treats isTruthy as the opposite of isFalsy", () => {
        fc.assert(
            fc.property(fc.anything(), (value) => {
                expect(isTruthy(value)).toBe(!isFalsy(value));
            }),
            propertyParameters,
        );
    });

    it("matches not for every value, including non-booleans", () => {
        fc.assert(
            fc.property(fc.anything(), (value) => {
                expect(toggle(value)).toBe(not(value));
            }),
            propertyParameters,
        );
    });
});

describe("holes and mutation", () => {
    it.each(combinators)(
        "returns undefined when $name is given a hole",
        ({ fn }) => {
            const sparse = [true, false, true];
            delete sparse[1];
            expect(fn(sparse)).toBeUndefined();
        },
    );

    it.each(combinators)(
        "does not mutate the input array for $name",
        ({ fn }) => {
            const values = [true, false, true];
            const copy = [...values];
            fn(values);
            expect(values).toEqual(copy);
        },
    );
});
