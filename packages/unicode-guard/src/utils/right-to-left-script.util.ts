import { rightToLeftScriptNames } from "../data/character-class.data.js";

let rightToLeftScriptPattern: RegExp | undefined;

/** Reports whether `text` contains a letter of a right-to-left script. */
export function hasRightToLeftScript(text: string): boolean {
    rightToLeftScriptPattern ??= new RegExp(
        rightToLeftScriptNames
            .map((scriptName) => `\\p{Script=${scriptName}}`)
            .join("|"),
        "u",
    );
    return rightToLeftScriptPattern.test(text);
}
