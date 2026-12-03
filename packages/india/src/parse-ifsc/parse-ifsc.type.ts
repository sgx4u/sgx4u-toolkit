/** An IFSC parsed into its bank code and branch code. */
export type ParsedIfscType = {
    /** Uppercase 11-character IFSC. */
    ifsc: string;

    /** First four letters. */
    bankCode: string;

    /** Last six characters. The fifth character of `IFSC` is the digit `0` and is not part of this code. */
    branchCode: string;
};
