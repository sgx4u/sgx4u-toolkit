/**
 * Detects unreleased Changesets notes under `.changeset`.
 *
 * `release.yml` uses the same rule when it decides whether a beta snapshot
 * should run: any `.md` file except `README.md`.
 */

import { existsSync, readdirSync } from "node:fs";
import path from "node:path";

/**
 * True when `rootDirectory/.changeset` has a pending note.
 *
 * `README.md` is documentation, not a release note, so it does not count.
 * A missing `.changeset` directory is treated as no pending notes.
 *
 * @param {string} rootDirectory Repository root.
 * @returns {boolean}
 * @example
 * hasPendingChangesets(repositoryRoot)
 */
export function hasPendingChangesets(rootDirectory) {
    const directory = path.join(rootDirectory, ".changeset");
    if (!existsSync(directory)) {
        return false;
    }

    return readdirSync(directory).some(
        (name) => name.endsWith(".md") && name !== "README.md",
    );
}
