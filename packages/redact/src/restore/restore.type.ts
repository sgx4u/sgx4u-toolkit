import type { RedactionVaultType } from "../types/redaction-vault.type.js";

/** Arguments of `restore`. */
export interface RestoreArgumentsType {
    /** Text with placeholders, such as a model reply. It is not changed. */
    text: string;
    /** Vault that `redact` returned. */
    vault: RedactionVaultType;
}
