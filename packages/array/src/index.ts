/**
 * Public entry for `@sgx4u/array`. Re-exports only.
 */
export type { IterateeType, PredicateType } from "./types/iteratee.type.js";
export type { EqualsType } from "./types/equals.type.js";
export type { NonEmptyArrayType } from "./types/non-empty-array.type.js";
export type { DirectionType, SortKeyType } from "./types/sort.type.js";
export type { PageResultType } from "./types/page.type.js";
export type { ArrayPatchType, KeyedArrayDiffType } from "./types/patch.type.js";
export type {
    HistogramBinType,
    WindowAggregateType,
} from "./types/aggregate.type.js";
export type { ArrayConfigType } from "./types/config.type.js";

export { applyArrayPatch } from "./apply-array-patch/apply-array-patch.js";
export type { ApplyArrayPatchParamsType } from "./apply-array-patch/apply-array-patch.type.js";
export { binarySearch } from "./binary-search/binary-search.js";
export type { BinarySearchParamsType } from "./binary-search/binary-search.type.js";
export { binItems } from "./bin-items/bin-items.js";
export type { BinItemsParamsType } from "./bin-items/bin-items.type.js";
export { chunk } from "./chunk/chunk.js";
export type { ChunkParamsType } from "./chunk/chunk.type.js";
export { chunkBy } from "./chunk-by/chunk-by.js";
export type { ChunkByParamsType } from "./chunk-by/chunk-by.type.js";
export { compact } from "./compact/compact.js";
export type { FalsyType } from "./compact/compact.type.js";
export { compactNullish } from "./compact-nullish/compact-nullish.js";
export { concatArrays } from "./concat-arrays/concat-arrays.js";
export type { ConcatArraysParamsType } from "./concat-arrays/concat-arrays.type.js";
export { countBy } from "./count-by/count-by.js";
export type { CountByParamsType } from "./count-by/count-by.type.js";
export { countOccurrences } from "./count-occurrences/count-occurrences.js";
export type { CountOccurrencesParamsType } from "./count-occurrences/count-occurrences.type.js";
export { createArray } from "./create-array/create-array.js";
export type { ArrayToolkitType } from "./create-array/create-array.js";
export { createComparator } from "./create-comparator/create-comparator.js";
export type { CreateComparatorParamsType } from "./create-comparator/create-comparator.type.js";
export { createRange } from "./create-range/create-range.js";
export type { CreateRangeParamsType } from "./create-range/create-range.type.js";
export { createTimes } from "./create-times/create-times.js";
export type { CreateTimesParamsType } from "./create-times/create-times.type.js";
export { createWindows } from "./create-windows/create-windows.js";
export type { CreateWindowsParamsType } from "./create-windows/create-windows.type.js";
export { cycleItems } from "./cycle-items/cycle-items.js";
export type { CycleItemsParamsType } from "./cycle-items/cycle-items.type.js";
export { diffArrays } from "./diff-arrays/diff-arrays.js";
export type {
    ArrayMultisetDiffType,
    DiffArraysParamsType,
} from "./diff-arrays/diff-arrays.type.js";
export { diffArraysByKey } from "./diff-arrays-by-key/diff-arrays-by-key.js";
export type { DiffArraysByKeyParamsType } from "./diff-arrays-by-key/diff-arrays-by-key.type.js";
export { diffArraySequence } from "./diff-array-sequence/diff-array-sequence.js";
export type { DiffArraySequenceParamsType } from "./diff-array-sequence/diff-array-sequence.type.js";
export { drop } from "./drop/drop.js";
export type { DropParamsType } from "./drop/drop.type.js";
export { dropLast } from "./drop-last/drop-last.js";
export type { DropLastParamsType } from "./drop-last/drop-last.type.js";
export { dropLastWhile } from "./drop-last-while/drop-last-while.js";
export type { DropLastWhileParamsType } from "./drop-last-while/drop-last-while.type.js";
export { dropWhile } from "./drop-while/drop-while.js";
export type { DropWhileParamsType } from "./drop-while/drop-while.type.js";
export { ensureArray } from "./ensure-array/ensure-array.js";
export { fillRange } from "./fill-range/fill-range.js";
export type { FillRangeParamsType } from "./fill-range/fill-range.type.js";
export { findDuplicateIndexes } from "./find-duplicate-indexes/find-duplicate-indexes.js";
export type { FindDuplicateIndexesParamsType } from "./find-duplicate-indexes/find-duplicate-indexes.type.js";
export { findDuplicateItems } from "./find-duplicate-items/find-duplicate-items.js";
export type { FindDuplicateItemsParamsType } from "./find-duplicate-items/find-duplicate-items.type.js";
export { findIndexes } from "./find-indexes/find-indexes.js";
export type { FindIndexesParamsType } from "./find-indexes/find-indexes.type.js";
export { flatten } from "./flatten/flatten.js";
export type { FlattenParamsType } from "./flatten/flatten.type.js";
export { flattenDeep } from "./flatten-deep/flatten-deep.js";
export type { FlattenDeepInputType } from "./flatten-deep/flatten-deep.type.js";
export { flattenTree } from "./flatten-tree/flatten-tree.js";
export type { FlattenTreeParamsType } from "./flatten-tree/flatten-tree.type.js";
export { getAt } from "./get-at/get-at.js";
export type { GetAtParamsType } from "./get-at/get-at.type.js";
export { getBestItem } from "./get-best-item/get-best-item.js";
export type { GetBestItemParamsType } from "./get-best-item/get-best-item.type.js";
export { getDifference } from "./get-difference/get-difference.js";
export type { GetDifferenceParamsType } from "./get-difference/get-difference.type.js";
export { getExtent } from "./get-extent/get-extent.js";
export type {
    ExtentType,
    GetExtentParamsType,
} from "./get-extent/get-extent.type.js";
export { getFirst } from "./get-first/get-first.js";
export type { GetFirstParamsType } from "./get-first/get-first.type.js";
export { getFrequencies } from "./get-frequencies/get-frequencies.js";
export type {
    FrequencyEntryType,
    GetFrequenciesParamsType,
} from "./get-frequencies/get-frequencies.type.js";
export { getIndexOf } from "./get-index-of/get-index-of.js";
export type { GetIndexOfParamsType } from "./get-index-of/get-index-of.type.js";
export { getInitial } from "./get-initial/get-initial.js";
export { getIntersection } from "./get-intersection/get-intersection.js";
export type { GetIntersectionParamsType } from "./get-intersection/get-intersection.type.js";
export { getItemsAt } from "./get-items-at/get-items-at.js";
export type { GetItemsAtParamsType } from "./get-items-at/get-items-at.type.js";
export { getLast } from "./get-last/get-last.js";
export type { GetLastParamsType } from "./get-last/get-last.type.js";
export { getLastIndexOf } from "./get-last-index-of/get-last-index-of.js";
export type { GetLastIndexOfParamsType } from "./get-last-index-of/get-last-index-of.type.js";
export { getLength } from "./get-length/get-length.js";
export { getLongestCommonPrefix } from "./get-longest-common-prefix/get-longest-common-prefix.js";
export type { GetLongestCommonPrefixParamsType } from "./get-longest-common-prefix/get-longest-common-prefix.type.js";
export { getLongestCommonSubsequence } from "./get-longest-common-subsequence/get-longest-common-subsequence.js";
export type { GetLongestCommonSubsequenceParamsType } from "./get-longest-common-subsequence/get-longest-common-subsequence.type.js";
export { getLongestCommonSuffix } from "./get-longest-common-suffix/get-longest-common-suffix.js";
export type { GetLongestCommonSuffixParamsType } from "./get-longest-common-suffix/get-longest-common-suffix.type.js";
export { getMax } from "./get-max/get-max.js";
export type { GetMaxParamsType } from "./get-max/get-max.type.js";
export { getMean } from "./get-mean/get-mean.js";
export type { GetMeanParamsType } from "./get-mean/get-mean.type.js";
export { getMedian } from "./get-median/get-median.js";
export type { GetMedianParamsType } from "./get-median/get-median.type.js";
export { getMin } from "./get-min/get-min.js";
export type { GetMinParamsType } from "./get-min/get-min.type.js";
export { getMode } from "./get-mode/get-mode.js";
export type { GetModeParamsType } from "./get-mode/get-mode.type.js";
export { getOffsetItems } from "./get-offset-items/get-offset-items.js";
export type { GetOffsetItemsParamsType } from "./get-offset-items/get-offset-items.type.js";
export { getPageItems } from "./get-page-items/get-page-items.js";
export type { GetPageItemsParamsType } from "./get-page-items/get-page-items.type.js";
export { getPercentile } from "./get-percentile/get-percentile.js";
export type {
    PercentileMethodType,
    GetPercentileParamsType,
} from "./get-percentile/get-percentile.type.js";
export { getProduct } from "./get-product/get-product.js";
export type { GetProductParamsType } from "./get-product/get-product.type.js";
export { getRunningTotals } from "./get-running-totals/get-running-totals.js";
export type { GetRunningTotalsParamsType } from "./get-running-totals/get-running-totals.type.js";
export { getSortedInsertIndex } from "./get-sorted-insert-index/get-sorted-insert-index.js";
export type { GetSortedInsertIndexParamsType } from "./get-sorted-insert-index/get-sorted-insert-index.type.js";
export { getSortedLastInsertIndex } from "./get-sorted-last-insert-index/get-sorted-last-insert-index.js";
export type { GetSortedLastInsertIndexParamsType } from "./get-sorted-last-insert-index/get-sorted-last-insert-index.type.js";
export { getStandardDeviation } from "./get-standard-deviation/get-standard-deviation.js";
export type { GetStandardDeviationParamsType } from "./get-standard-deviation/get-standard-deviation.type.js";
export { getSum } from "./get-sum/get-sum.js";
export type { GetSumParamsType } from "./get-sum/get-sum.type.js";
export { getSymmetricDifference } from "./get-symmetric-difference/get-symmetric-difference.js";
export type { GetSymmetricDifferenceParamsType } from "./get-symmetric-difference/get-symmetric-difference.type.js";
export { getTail } from "./get-tail/get-tail.js";
export { getUnion } from "./get-union/get-union.js";
export type { GetUnionParamsType } from "./get-union/get-union.type.js";
export { getUniqueItems } from "./get-unique-items/get-unique-items.js";
export type {
    UniqueKeepType,
    GetUniqueItemsParamsType,
} from "./get-unique-items/get-unique-items.type.js";
export { getUniqueItemsBy } from "./get-unique-items-by/get-unique-items-by.js";
export type { GetUniqueItemsByParamsType } from "./get-unique-items-by/get-unique-items-by.type.js";
export { getUniqueSorted } from "./get-unique-sorted/get-unique-sorted.js";
export type { GetUniqueSortedParamsType } from "./get-unique-sorted/get-unique-sorted.type.js";
export { getVariance } from "./get-variance/get-variance.js";
export type { GetVarianceParamsType } from "./get-variance/get-variance.type.js";
export { getWindowAggregates } from "./get-window-aggregates/get-window-aggregates.js";
export type {
    WindowAggregateNameType,
    GetWindowAggregatesParamsType,
} from "./get-window-aggregates/get-window-aggregates.type.js";
export { groupBy } from "./group-by/group-by.js";
export type { GroupByParamsType } from "./group-by/group-by.type.js";
export { groupByKeys } from "./group-by-keys/group-by-keys.js";
export type { GroupByKeysParamsType } from "./group-by-keys/group-by-keys.type.js";
export { hasAtLeast } from "./has-at-least/has-at-least.js";
export type { HasAtLeastParamsType } from "./has-at-least/has-at-least.type.js";
export { indexBy } from "./index-by/index-by.js";
export type {
    IndexByConflictType,
    IndexByParamsType,
} from "./index-by/index-by.type.js";
export { insertItem } from "./insert-item/insert-item.js";
export type { InsertItemParamsType } from "./insert-item/insert-item.type.js";
export { insertItems } from "./insert-items/insert-items.js";
export type { InsertItemsParamsType } from "./insert-items/insert-items.type.js";
export { insertSorted } from "./insert-sorted/insert-sorted.js";
export type { InsertSortedParamsType } from "./insert-sorted/insert-sorted.type.js";
export { interleave } from "./interleave/interleave.js";
export type { InterleaveParamsType } from "./interleave/interleave.type.js";
export { intersperse } from "./intersperse/intersperse.js";
export type { IntersperseParamsType } from "./intersperse/intersperse.type.js";
export { isArrayLike } from "./is-array-like/is-array-like.js";
export { isDisjoint } from "./is-disjoint/is-disjoint.js";
export type { IsDisjointParamsType } from "./is-disjoint/is-disjoint.type.js";
export { isEmptyArray } from "./is-empty-array/is-empty-array.js";
export { isEqualArray } from "./is-equal-array/is-equal-array.js";
export type { IsEqualArrayParamsType } from "./is-equal-array/is-equal-array.type.js";
export { isNonEmptyArray } from "./is-non-empty-array/is-non-empty-array.js";
export { isPermutationOf } from "./is-permutation-of/is-permutation-of.js";
export type { IsPermutationOfParamsType } from "./is-permutation-of/is-permutation-of.type.js";
export { isSorted } from "./is-sorted/is-sorted.js";
export type { IsSortedParamsType } from "./is-sorted/is-sorted.type.js";
export { isSubset } from "./is-subset/is-subset.js";
export type { IsSubsetParamsType } from "./is-subset/is-subset.type.js";
export { isSuperset } from "./is-superset/is-superset.js";
export type { IsSupersetParamsType } from "./is-superset/is-superset.type.js";
export { isTypedArray } from "./is-typed-array/is-typed-array.js";
export { isUnique } from "./is-unique/is-unique.js";
export type { IsUniqueParamsType } from "./is-unique/is-unique.type.js";
export { joinItems } from "./join-items/join-items.js";
export type { JoinItemsParamsType } from "./join-items/join-items.type.js";
export { mergeSorted } from "./merge-sorted/merge-sorted.js";
export type { MergeSortedParamsType } from "./merge-sorted/merge-sorted.type.js";
export { moveItem } from "./move-item/move-item.js";
export type { MoveItemParamsType } from "./move-item/move-item.type.js";
export { padArrayEnd } from "./pad-array-end/pad-array-end.js";
export type { PadArrayEndParamsType } from "./pad-array-end/pad-array-end.type.js";
export { padArrayStart } from "./pad-array-start/pad-array-start.js";
export type { PadArrayStartParamsType } from "./pad-array-start/pad-array-start.type.js";
export { paginate } from "./paginate/paginate.js";
export type { PaginateParamsType } from "./paginate/paginate.type.js";
export { partition } from "./partition/partition.js";
export type { PartitionParamsType } from "./partition/partition.type.js";
export { partitionBy } from "./partition-by/partition-by.js";
export type { PartitionByParamsType } from "./partition-by/partition-by.type.js";
export { rejectItems } from "./reject-items/reject-items.js";
export type { RejectItemsParamsType } from "./reject-items/reject-items.type.js";
export { removeAt } from "./remove-at/remove-at.js";
export type { RemoveAtParamsType } from "./remove-at/remove-at.type.js";
export { removeAtIndexes } from "./remove-at-indexes/remove-at-indexes.js";
export type { RemoveAtIndexesParamsType } from "./remove-at-indexes/remove-at-indexes.type.js";
export { removeItems } from "./remove-items/remove-items.js";
export type { RemoveItemsParamsType } from "./remove-items/remove-items.type.js";
export { repeatArray } from "./repeat-array/repeat-array.js";
export type { RepeatArrayParamsType } from "./repeat-array/repeat-array.type.js";
export { repeatItem } from "./repeat-item/repeat-item.js";
export type { RepeatItemParamsType } from "./repeat-item/repeat-item.type.js";
export { replaceItem } from "./replace-item/replace-item.js";
export type { ReplaceItemParamsType } from "./replace-item/replace-item.type.js";
export { rotateItems } from "./rotate-items/rotate-items.js";
export type { RotateItemsParamsType } from "./rotate-items/rotate-items.type.js";
export { sampleItem } from "./sample-item/sample-item.js";
export type { SampleItemParamsType } from "./sample-item/sample-item.type.js";
export { sampleItems } from "./sample-items/sample-items.js";
export type { SampleItemsParamsType } from "./sample-items/sample-items.type.js";
export { sampleWeighted } from "./sample-weighted/sample-weighted.js";
export type { SampleWeightedParamsType } from "./sample-weighted/sample-weighted.type.js";
export { setAt } from "./set-at/set-at.js";
export type { SetAtParamsType } from "./set-at/set-at.type.js";
export { shuffleItems } from "./shuffle-items/shuffle-items.js";
export type { ShuffleItemsParamsType } from "./shuffle-items/shuffle-items.type.js";
export { sliceArray } from "./slice-array/slice-array.js";
export type { SliceArrayParamsType } from "./slice-array/slice-array.type.js";
export { sortBy } from "./sort-by/sort-by.js";
export type { SortByParamsType } from "./sort-by/sort-by.type.js";
export { sortNatural } from "./sort-natural/sort-natural.js";
export type { SortNaturalParamsType } from "./sort-natural/sort-natural.type.js";
export { splitAt } from "./split-at/split-at.js";
export type { SplitAtParamsType } from "./split-at/split-at.type.js";
export { splitWhen } from "./split-when/split-when.js";
export type { SplitWhenParamsType } from "./split-when/split-when.type.js";
export { swapItems } from "./swap-items/swap-items.js";
export type { SwapItemsParamsType } from "./swap-items/swap-items.type.js";
export { take } from "./take/take.js";
export type { TakeParamsType } from "./take/take.type.js";
export { takeLast } from "./take-last/take-last.js";
export type { TakeLastParamsType } from "./take-last/take-last.type.js";
export { takeLastWhile } from "./take-last-while/take-last-while.js";
export type { TakeLastWhileParamsType } from "./take-last-while/take-last-while.type.js";
export { takeWhile } from "./take-while/take-while.js";
export type { TakeWhileParamsType } from "./take-while/take-while.type.js";
export { toArray } from "./to-array/to-array.js";
export { toggleItem } from "./toggle-item/toggle-item.js";
export type {
    TogglePlacementType,
    ToggleItemParamsType,
} from "./toggle-item/toggle-item.type.js";
export { transpose } from "./transpose/transpose.js";
export type { TransposeMatrixType } from "./transpose/transpose.type.js";
export { unzip } from "./unzip/unzip.js";
export type { UnzipRowsType } from "./unzip/unzip.type.js";
export { unzipWith } from "./unzip-with/unzip-with.js";
export type { UnzipWithParamsType } from "./unzip-with/unzip-with.type.js";
export { updateAt } from "./update-at/update-at.js";
export type { UpdateAtParamsType } from "./update-at/update-at.type.js";
export { updateWhere } from "./update-where/update-where.js";
export type { UpdateWhereParamsType } from "./update-where/update-where.type.js";
export { withoutValues } from "./without-values/without-values.js";
export type { WithoutValuesParamsType } from "./without-values/without-values.type.js";
export { zip } from "./zip/zip.js";
export type { ZipModeType, ZipParamsType } from "./zip/zip.type.js";
export { zipToObject } from "./zip-to-object/zip-to-object.js";
export type { ZipToObjectParamsType } from "./zip-to-object/zip-to-object.type.js";
export { zipWith } from "./zip-with/zip-with.js";
export type { ZipWithParamsType } from "./zip-with/zip-with.type.js";
