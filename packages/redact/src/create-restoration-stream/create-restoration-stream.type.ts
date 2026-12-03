import type { RedactionVaultType } from "../types/redaction-vault.type.js";

/** Arguments of `createRestorationStream`. */
export type CreateRestorationStreamArgumentsType = {
    /**
     * Vault whose placeholders are restored. It is read again whenever an
     * index in `lastIndexByEntityType` rises, so placeholders a redaction
     * stream adds later are restored too.
     */
    vault: RedactionVaultType;
};
