import { describe, expect, it } from "vitest";
import { getPINCodeRegion } from "../index.js";

const circles: readonly {
    prefix: string;
    region: string;
    circle: string | undefined;
}[] = [
    { prefix: "10", region: "Northern", circle: undefined },
    { prefix: "11", region: "Northern", circle: "Delhi" },
    { prefix: "12", region: "Northern", circle: "Haryana" },
    { prefix: "13", region: "Northern", circle: "Haryana" },
    { prefix: "14", region: "Northern", circle: "Punjab" },
    { prefix: "16", region: "Northern", circle: "Punjab" },
    { prefix: "17", region: "Northern", circle: "Himachal Pradesh" },
    { prefix: "18", region: "Northern", circle: "Jammu & Kashmir" },
    { prefix: "19", region: "Northern", circle: "Jammu & Kashmir" },
    {
        prefix: "20",
        region: "Northern",
        circle: "Uttar Pradesh and Uttaranchal",
    },
    {
        prefix: "28",
        region: "Northern",
        circle: "Uttar Pradesh and Uttaranchal",
    },
    { prefix: "29", region: "Northern", circle: undefined },
    { prefix: "30", region: "Western", circle: "Rajasthan" },
    { prefix: "34", region: "Western", circle: "Rajasthan" },
    { prefix: "35", region: "Western", circle: undefined },
    { prefix: "36", region: "Western", circle: "Gujarat" },
    { prefix: "39", region: "Western", circle: "Gujarat" },
    { prefix: "40", region: "Western", circle: "Maharashtra" },
    { prefix: "44", region: "Western", circle: "Maharashtra" },
    {
        prefix: "45",
        region: "Western",
        circle: "Madhya Pradesh and Chhattisgarh",
    },
    {
        prefix: "49",
        region: "Western",
        circle: "Madhya Pradesh and Chhattisgarh",
    },
    { prefix: "50", region: "Southern", circle: "Andhra Pradesh" },
    { prefix: "53", region: "Southern", circle: "Andhra Pradesh" },
    { prefix: "54", region: "Southern", circle: undefined },
    { prefix: "55", region: "Southern", circle: undefined },
    { prefix: "56", region: "Southern", circle: "Karnataka" },
    { prefix: "59", region: "Southern", circle: "Karnataka" },
    { prefix: "60", region: "Southern", circle: "Tamil Nadu" },
    { prefix: "64", region: "Southern", circle: "Tamil Nadu" },
    { prefix: "65", region: "Southern", circle: undefined },
    { prefix: "66", region: "Southern", circle: undefined },
    { prefix: "67", region: "Southern", circle: "Kerala" },
    { prefix: "69", region: "Southern", circle: "Kerala" },
    { prefix: "70", region: "Eastern", circle: "West Bengal" },
    { prefix: "74", region: "Eastern", circle: "West Bengal" },
    { prefix: "75", region: "Eastern", circle: "Orissa" },
    { prefix: "77", region: "Eastern", circle: "Orissa" },
    { prefix: "78", region: "Eastern", circle: "Assam" },
    { prefix: "79", region: "Eastern", circle: "North Eastern" },
    { prefix: "80", region: "Eastern", circle: "Bihar and Jharkhand" },
    { prefix: "85", region: "Eastern", circle: "Bihar and Jharkhand" },
    { prefix: "86", region: "Eastern", circle: undefined },
    { prefix: "89", region: "Eastern", circle: undefined },
    {
        prefix: "90",
        region: "Army Postal Service",
        circle: "Army Postal Service",
    },
    {
        prefix: "99",
        region: "Army Postal Service",
        circle: "Army Postal Service",
    },
];

describe("getPINCodeRegion", () => {
    it.each(circles)(
        "reads prefix $prefix as $region / $circle",
        ({ prefix, region, circle }) => {
            expect(getPINCodeRegion(`${prefix}0000`)).toEqual({
                region,
                circle,
            });
        },
    );

    it("accepts one space between the halves", () => {
        expect(getPINCodeRegion("110 001")).toEqual({
            region: "Northern",
            circle: "Delhi",
        });
    });

    it("returns undefined for an invalid PIN", () => {
        expect(getPINCodeRegion("070001")).toBeUndefined();
        expect(getPINCodeRegion("700-001")).toBeUndefined();
        expect(getPINCodeRegion(null)).toBeUndefined();
    });
});
