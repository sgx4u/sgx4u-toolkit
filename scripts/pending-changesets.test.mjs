import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { hasPendingChangesets } from "./pending-changesets.mjs";

test("a repository with only the changeset readme has no pending notes", () => {
    const rootDirectory = mkdtempSync(path.join(tmpdir(), "sgx4u-changesets-"));
    mkdirSync(path.join(rootDirectory, ".changeset"));
    writeFileSync(
        path.join(rootDirectory, ".changeset", "README.md"),
        "# Changesets\n",
    );
    writeFileSync(
        path.join(rootDirectory, ".changeset", "config.json"),
        "{}\n",
    );
    assert.equal(hasPendingChangesets(rootDirectory), false);
});

test("a pending markdown note counts, including an initial changeset", () => {
    const rootDirectory = mkdtempSync(path.join(tmpdir(), "sgx4u-changesets-"));
    mkdirSync(path.join(rootDirectory, ".changeset"));
    writeFileSync(
        path.join(rootDirectory, ".changeset", "README.md"),
        "# Changesets\n",
    );
    writeFileSync(
        path.join(rootDirectory, ".changeset", "example-initial.md"),
        '---\n"@sgx4u/example": minor\n---\n',
    );
    assert.equal(hasPendingChangesets(rootDirectory), true);
});

test("a missing changeset directory has no pending notes", () => {
    const rootDirectory = mkdtempSync(path.join(tmpdir(), "sgx4u-changesets-"));
    assert.equal(hasPendingChangesets(rootDirectory), false);
});
