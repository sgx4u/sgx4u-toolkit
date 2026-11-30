/** One page of items plus the metadata needed to render a pager. */
export type PageResultType<Item> = {
    /** Items on this page. Empty when the page is past the end. */
    items: Item[];
    /** 1-based page number that was requested. */
    page: number;
    /** Maximum number of items on a page. */
    pageSize: number;
    /** Total pages. `0` when the source is empty. */
    pageCount: number;
    /** Number of items in the source array. */
    totalCount: number;
    /** Index of the first item on this page in the source. */
    offset: number;
    /** Whether a page exists before this one. */
    hasPreviousPage: boolean;
    /** Whether a page exists after this one. */
    hasNextPage: boolean;
};
