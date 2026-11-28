import type { TimeZoneOptionsType } from "../types/options.type.js";

export type FromExcelSerialDateArgumentsType = TimeZoneOptionsType & {
    serial: number;
    /**
     * Which epoch the serial uses.
     *
     * @defaultValue `1900`
     */
    dateSystem?: 1900 | 1904;
};
