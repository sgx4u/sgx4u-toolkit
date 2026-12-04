import assert from "node:assert/strict";
import test from "node:test";
import { isPlaceholderVersion } from "./publish-packages.mjs";

test("0.0.0 is the unpublished placeholder and is not published by the workflow", () => {
    assert.equal(isPlaceholderVersion("0.0.0"), true);
    assert.equal(isPlaceholderVersion("0.1.0"), false);
    assert.equal(isPlaceholderVersion("0.0.0-beta-1732521600000"), false);
});
