/** An IFSC parsed into its bank code and branch code. */
export type ParsedIFSCType = {
    /** Uppercase 11-character IFSC. */
    IFSC: string;

    /** First four letters. */
    bankCode: string;

    /** Last six characters. The fifth character of `IFSC` is the digit `0` and is not part of this code. */
    branchCode: string;
};
