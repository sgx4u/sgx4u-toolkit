/**
 * Placeholders and the original values they replace.
 *
 * A plain, JSON-serializable object, so it can be stored between turns of
 * a conversation. It holds the original personal data and secrets, so store
 * and delete it with the same care as the values themselves.
 */
export interface RedactionVaultType {
    /** Original value for each placeholder, keyed by the placeholder text. */
    originalValuesByPlaceholder: Record<string, string>;
    /** Highest placeholder index used so far for each entity type. */
    lastIndexByEntityType: Record<string, number>;
}
