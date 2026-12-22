import { withTreeTrace } from "@/engine/simulation/treeTraces";
import type { ProblemDefinition } from "@/engine/types";

type ProblemLoader = () => Promise<ProblemDefinition>;

/**
 * Handcrafted deep step-by-step modules (lazy-loaded individually).
 */
const HANDCRAFTED: Record<number, ProblemLoader> = {
  1: () => import("./hashmap/two-sum").then((m) => m.twoSumProblem),
  2: () => import("./linked-list/add-two-numbers").then((m) => m.addTwoNumbersProblem),
  3: () => import("./sliding-window/longest-substring-without-repeating-characters").then((m) => m.longestSubstringProblem),
  4: () => import("./binary-search/median-of-two-sorted-arrays").then((m) => m.medianTwoSortedProblem),
  5: () => import("./dynamic-programming/longest-palindromic-substring").then((m) => m.longestPalindromicSubstringProblem),
  6: () => import("./arrays/zigzag-conversion").then((m) => m.zigzagConversionProblem),
  9: () => import("./math/palindrome-number").then((m) => m.palindromeNumberProblem),
  11: () => import("./two-pointers/container-with-most-water").then((m) => m.containerMostWaterProblem),
  12: () => import("./arrays/integer-to-roman").then((m) => m.intToRomanProblem),
  13: () => import("./arrays/roman-to-integer").then((m) => m.romanToIntProblem),
  14: () => import("./arrays/longest-common-prefix").then((m) => m.longestCommonPrefixProblem),
  15: () => import("./two-pointers/three-sum").then((m) => m.threeSumProblem),
  17: () => import("./backtracking/letter-combinations-of-a-phone-number").then((m) => m.letterCombinationsProblem),
  19: () => import("./linked-list/remove-nth-node-from-end-of-list").then((m) => m.removeNthFromEndProblem),
  20: () => import("./stack/valid-parentheses").then((m) => m.validParenthesesProblem),
  21: () => import("./linked-list/merge-two-sorted-lists").then((m) => m.mergeTwoSortedListsProblem),
  22: () => import("./backtracking/generate-parentheses").then((m) => m.generateParenthesesProblem),
  23: () => import("./divide-and-conquer/merge-k-sorted-lists").then((m) => m.mergeKListsProblem),
  25: () => import("./linked-list/reverse-nodes-in-k-group").then((m) => m.reverseKGroupProblem),
  26: () => import("./arrays/remove-duplicates-from-sorted-array").then((m) => m.removeDuplicatesProblem),
  27: () => import("./arrays/remove-element").then((m) => m.removeElementProblem),
  28: () => import("./arrays/find-the-index-of-the-first-occurrence-in-a-string").then((m) => m.strStrProblem),
  30: () => import("./sliding-window/substring-with-concatenation-of-all-words").then((m) => m.substringConcatenationProblem),
  33: () => import("./binary-search/search-in-rotated-sorted-array").then((m) => m.searchRotatedProblem),
  34: () => import("./binary-search/find-first-and-last-position-of-element-in-sorted-array").then((m) => m.searchRangeProblem),
  35: () => import("./binary-search/search-insert-position").then((m) => m.searchInsertProblem),
  36: () => import("./matrix/valid-sudoku").then((m) => m.validSudokuProblem),
  39: () => import("./backtracking/combination-sum").then((m) => m.combinationSumProblem),
  42: () => import("./arrays/trapping-rain-water").then((m) => m.trappingRainWaterProblem),
  45: () => import("./arrays/jump-game-ii").then((m) => m.jumpGameIIProblem),
  46: () => import("./backtracking/permutations").then((m) => m.permutationsProblem),
  48: () => import("./matrix/rotate-image").then((m) => m.rotateImageProblem),
  49: () => import("./hashmap/group-anagrams").then((m) => m.groupAnagramsProblem),
  50: () => import("./math/powx-n").then((m) => m.powXNProblem),
  52: () => import("./backtracking/n-queens-ii").then((m) => m.nQueensIIProblem),
  53: () => import("./kadanes-algorithm/maximum-subarray").then((m) => m.maxSubarrayProblem),
  54: () => import("./matrix/spiral-matrix").then((m) => m.spiralMatrixProblem),
  55: () => import("./arrays/jump-game").then((m) => m.jumpGameProblem),
  56: () => import("./intervals/merge-intervals").then((m) => m.mergeIntervalsProblem),
  57: () => import("./intervals/insert-interval").then((m) => m.insertIntervalProblem),
  58: () => import("./arrays/length-of-last-word").then((m) => m.lengthLastWordProblem),
  61: () => import("./linked-list/rotate-list").then((m) => m.rotateListProblem),
  63: () => import("./dynamic-programming/unique-paths-ii").then((m) => m.uniquePathsIIProblem),
  64: () => import("./dynamic-programming/minimum-path-sum").then((m) => m.minPathSumProblem),
  66: () => import("./math/plus-one").then((m) => m.plusOneProblem),
  67: () => import("./bit-manipulation/add-binary").then((m) => m.addBinaryProblem),
  68: () => import("./arrays/text-justification").then((m) => m.textJustificationProblem),
  69: () => import("./math/sqrtx").then((m) => m.sqrtXProblem),
  70: () => import("./dynamic-programming/climbing-stairs").then((m) => m.climbingStairsProblem),
  71: () => import("./stack/simplify-path").then((m) => m.simplifyPathProblem),
  72: () => import("./dynamic-programming/edit-distance").then((m) => m.editDistanceProblem),
  73: () => import("./matrix/set-matrix-zeroes").then((m) => m.setMatrixZeroesProblem),
  74: () => import("./binary-search/search-a-2d-matrix").then((m) => m.search2dMatrixProblem),
  76: () => import("./sliding-window/minimum-window-substring").then((m) => m.minWindowSubstringProblem),
  77: () => import("./backtracking/combinations").then((m) => m.combinationsProblem),
  79: () => import("./backtracking/word-search").then((m) => m.wordSearchProblem),
  80: () => import("./arrays/remove-duplicates-from-sorted-array-ii").then((m) => m.removeDuplicatesIIProblem),
  82: () => import("./linked-list/remove-duplicates-from-sorted-list-ii").then((m) => m.removeDuplicatesListIIProblem),
  86: () => import("./linked-list/partition-list").then((m) => m.partitionListProblem),
  88: () => import("./arrays/merge-sorted-array").then((m) => m.mergeSortedArrayProblem),
  92: () => import("./linked-list/reverse-linked-list-ii").then((m) => m.reverseLinkedListIIProblem),
  97: () => import("./dynamic-programming/interleaving-string").then((m) => m.interleavingStringProblem),
  98: () => import("./trees/validate-binary-search-tree").then((m) => m.validateBstProblem),
  100: () => import("./trees/same-tree").then((m) => m.sameTreeProblem),
  101: () => import("./trees/symmetric-tree").then((m) => m.symmetricTreeProblem),
  102: () => import("./trees/binary-tree-level-order-traversal").then((m) => m.levelOrderProblem),
  103: () => import("./trees/binary-tree-zigzag-level-order-traversal").then((m) => m.zigzagLevelOrderProblem),
  104: () => import("./trees/maximum-depth-of-binary-tree").then((m) => m.maxDepthTreeProblem),
  105: () => import("./trees/construct-binary-tree-from-preorder-and-inorder-traversal").then((m) => m.buildTreePreInProblem),
  106: () => import("./trees/construct-binary-tree-from-inorder-and-postorder-traversal").then((m) => m.buildTreeInPostProblem),
  108: () => import("./divide-and-conquer/convert-sorted-array-to-binary-search-tree").then((m) => m.sortedArrayToBstProblem),
  112: () => import("./trees/path-sum").then((m) => m.pathSumProblem),
  114: () => import("./trees/flatten-binary-tree-to-linked-list").then((m) => m.flattenTreeProblem),
  117: () => import("./trees/populating-next-right-pointers-in-each-node-ii").then((m) => m.populatingNextRightIIProblem),
  120: () => import("./dynamic-programming/triangle").then((m) => m.triangleProblem),
  121: () => import("./arrays/best-time-to-buy-and-sell-stock").then((m) => m.bestTimeStockProblem),
  122: () => import("./arrays/best-time-to-buy-and-sell-stock-ii").then((m) => m.bestTimeStockIIProblem),
  123: () => import("./dynamic-programming/best-time-to-buy-and-sell-stock-iii").then((m) => m.stockIIIProblem),
  124: () => import("./trees/binary-tree-maximum-path-sum").then((m) => m.maxPathSumProblem),
  125: () => import("./two-pointers/valid-palindrome").then((m) => m.validPalindromeProblem),
  127: () => import("./graphs/word-ladder").then((m) => m.wordLadderProblem),
  128: () => import("./hashmap/longest-consecutive-sequence").then((m) => m.longestConsecutiveProblem),
  129: () => import("./trees/sum-root-to-leaf-numbers").then((m) => m.sumRootToLeafProblem),
  130: () => import("./graphs/surrounded-regions").then((m) => m.surroundedRegionsProblem),
  133: () => import("./graphs/clone-graph").then((m) => m.cloneGraphProblem),
  134: () => import("./arrays/gas-station").then((m) => m.gasStationProblem),
  135: () => import("./arrays/candy").then((m) => m.candyProblem),
  136: () => import("./bit-manipulation/single-number").then((m) => m.singleNumberProblem),
  137: () => import("./bit-manipulation/single-number-ii").then((m) => m.singleNumberIIProblem),
  138: () => import("./linked-list/copy-list-with-random-pointer").then((m) => m.copyRandomListProblem),
  139: () => import("./dynamic-programming/word-break").then((m) => m.wordBreakProblem),
  141: () => import("./linked-list/linked-list-cycle").then((m) => m.linkedListCycleProblem),
  146: () => import("./linked-list/lru-cache").then((m) => m.lruCacheProblem),
  148: () => import("./divide-and-conquer/sort-list").then((m) => m.sortListProblem),
  149: () => import("./math/max-points-on-a-line").then((m) => m.maxPointsLineProblem),
  150: () => import("./stack/evaluate-reverse-polish-notation").then((m) => m.evalRpnProblem),
  151: () => import("./arrays/reverse-words-in-a-string").then((m) => m.reverseWordsProblem),
  153: () => import("./binary-search/find-minimum-in-rotated-sorted-array").then((m) => m.findMinRotatedProblem),
  155: () => import("./stack/min-stack").then((m) => m.minStackProblem),
  162: () => import("./binary-search/find-peak-element").then((m) => m.findPeakElementProblem),
  167: () => import("./two-pointers/two-sum-ii").then((m) => m.twoSumIIProblem),
  169: () => import("./arrays/majority-element").then((m) => m.majorityElementProblem),
  172: () => import("./math/factorial-trailing-zeroes").then((m) => m.trailingZeroesProblem),
  173: () => import("./trees/binary-search-tree-iterator").then((m) => m.bstIteratorProblem),
  188: () => import("./dynamic-programming/best-time-to-buy-and-sell-stock-iv").then((m) => m.stockIVProblem),
  189: () => import("./arrays/rotate-array").then((m) => m.rotateArrayProblem),
  190: () => import("./bit-manipulation/reverse-bits").then((m) => m.reverseBitsProblem),
  191: () => import("./bit-manipulation/number-of-1-bits").then((m) => m.numberOf1BitsProblem),
  198: () => import("./dynamic-programming/house-robber").then((m) => m.houseRobberProblem),
  199: () => import("./trees/binary-tree-right-side-view").then((m) => m.rightSideViewProblem),
  200: () => import("./graphs/number-of-islands").then((m) => m.numberOfIslandsProblem),
  201: () => import("./bit-manipulation/bitwise-and-of-numbers-range").then((m) => m.bitwiseAndRangeProblem),
  202: () => import("./hashmap/happy-number").then((m) => m.happyNumberProblem),
  205: () => import("./hashmap/isomorphic-strings").then((m) => m.isomorphicStringsProblem),
  207: () => import("./graphs/course-schedule").then((m) => m.courseScheduleProblem),
  208: () => import("./trie/implement-trie-prefix-tree").then((m) => m.implementTrieProblem),
  209: () => import("./sliding-window/minimum-size-subarray-sum").then((m) => m.minSubarraySumProblem),
  210: () => import("./graphs/course-schedule-ii").then((m) => m.courseScheduleIIProblem),
  211: () => import("./trie/design-add-and-search-words-data-structure").then((m) => m.wordDictionaryProblem),
  212: () => import("./trie/word-search-ii").then((m) => m.wordSearchIIProblem),
  215: () => import("./heap/kth-largest-element-in-an-array").then((m) => m.kthLargestProblem),
  219: () => import("./hashmap/contains-duplicate-ii").then((m) => m.containsDuplicateIIProblem),
  221: () => import("./dynamic-programming/maximal-square").then((m) => m.maximalSquareProblem),
  222: () => import("./trees/count-complete-tree-nodes").then((m) => m.countCompleteNodesProblem),
  224: () => import("./stack/basic-calculator").then((m) => m.basicCalculatorProblem),
  226: () => import("./trees/invert-binary-tree").then((m) => m.invertTreeProblem),
  228: () => import("./intervals/summary-ranges").then((m) => m.summaryRangesProblem),
  230: () => import("./trees/kth-smallest-element-in-a-bst").then((m) => m.kthSmallestBstProblem),
  236: () => import("./trees/lowest-common-ancestor-of-a-binary-tree").then((m) => m.lcaBinaryTreeProblem),
  238: () => import("./arrays/product-of-array-except-self").then((m) => m.productExceptSelfProblem),
  242: () => import("./hashmap/valid-anagram").then((m) => m.validAnagramProblem),
  274: () => import("./arrays/h-index").then((m) => m.hIndexProblem),
  289: () => import("./matrix/game-of-life").then((m) => m.gameOfLifeProblem),
  290: () => import("./hashmap/word-pattern").then((m) => m.wordPatternProblem),
  295: () => import("./heap/find-median-from-data-stream").then((m) => m.findMedianStreamProblem),
  300: () => import("./dynamic-programming/longest-increasing-subsequence").then((m) => m.lisProblem),
  322: () => import("./dynamic-programming/coin-change").then((m) => m.coinChangeProblem),
  373: () => import("./heap/find-k-pairs-with-smallest-sums").then((m) => m.kSmallestPairsProblem),
  380: () => import("./arrays/insert-delete-getrandom-o1").then((m) => m.randomizedSetProblem),
  383: () => import("./hashmap/ransom-note").then((m) => m.ransomNoteProblem),
  392: () => import("./two-pointers/is-subsequence").then((m) => m.isSubsequenceProblem),
  399: () => import("./graphs/evaluate-division").then((m) => m.evaluateDivisionProblem),
  427: () => import("./divide-and-conquer/construct-quad-tree").then((m) => m.quadTreeProblem),
  433: () => import("./graphs/minimum-genetic-mutation").then((m) => m.minGeneticMutationProblem),
  452: () => import("./intervals/min-arrows-balloons").then((m) => m.minArrowsBalloonsProblem),
  502: () => import("./heap/ipo").then((m) => m.ipoProblem),
  530: () => import("./trees/minimum-absolute-difference-in-bst").then((m) => m.minDiffBstProblem),
  637: () => import("./trees/average-of-levels-in-binary-tree").then((m) => m.averageOfLevelsProblem),
  909: () => import("./graphs/snakes-and-ladders").then((m) => m.snakesAndLaddersProblem),
  918: () => import("./kadanes-algorithm/maximum-sum-circular-subarray").then((m) => m.maxCircularSubarrayProblem),
};

let packCache: Promise<Map<number, ProblemDefinition>> | null = null;
let nc250Cache: Promise<Map<number, ProblemDefinition>> | null = null;

function loadAllPacks(): Promise<Map<number, ProblemDefinition>> {
  if (!packCache) {
    packCache = Promise.all([
      import("./packs/pack-arrays-rest").then((m) => m.PACK_ARRAYS_REST),
      import("./packs/pack-two-ptr-sw-matrix").then((m) => m.PACK_TP_SW_MATRIX),
      import("./packs/pack-hash-intervals-stack").then((m) => m.PACK_HASH_INTERVALS_STACK),
      import("./packs/pack-linkedlist").then((m) => m.PACK_LINKED_LIST),
      import("./packs/pack-trees").then((m) => m.PACK_TREES),
      import("./packs/pack-graphs-trie-bt-dc").then((m) => m.PACK_GRAPHS_TRIE_BT_DC),
      import("./packs/pack-kadane-bs-heap-bit-math-dp").then((m) => m.PACK_FINAL),
    ]).then((groups) => {
      const map = new Map<number, ProblemDefinition>();
      for (const group of groups) {
        for (const p of group) {
          map.set(p.id, p);
        }
      }
      return map;
    });
  }
  return packCache;
}

function loadNeetCode250(): Promise<Map<number, ProblemDefinition>> {
  if (!nc250Cache) {
    nc250Cache = Promise.all([
      import("./neetcode250/arrays-hashing").then((m) => m.NC_ARRAYS_HASHING),
      import("./neetcode250/two-pointers-sw").then((m) => m.NC_TWO_POINTERS_SW),
      import("./neetcode250/stack-bs").then((m) => m.NC_STACK_BS),
      import("./neetcode250/linked-list").then((m) => m.NC_LINKED_LIST),
      import("./neetcode250/trees").then((m) => m.NC_TREES),
      import("./neetcode250/heap-trie-bt").then((m) => m.NC_HEAP_TRIE_BT),
      import("./neetcode250/graphs").then((m) => m.NC_GRAPHS),
      import("./neetcode250/dp").then((m) => m.NC_DP),
      import("./neetcode250/greedy-intervals-math-bit").then((m) => m.NC_GREEDY_INTERVALS_MATH_BIT),
    ]).then((groups) => {
      const map = new Map<number, ProblemDefinition>();
      for (const group of groups) {
        for (const p of group) {
          map.set(p.id, p);
        }
      }
      return map;
    });
  }
  return nc250Cache;
}

export function hasProblemImplementation(): boolean {
  return true;
}

export async function loadProblem(id: number): Promise<ProblemDefinition | null> {
  return withTreeTrace(await findProblem(id));
}

async function findProblem(id: number): Promise<ProblemDefinition | null> {
  const handcrafted = HANDCRAFTED[id];
  if (handcrafted) return handcrafted();
  const packs = await loadAllPacks();
  const packed = packs.get(id);
  if (packed) return packed;
  const nc250 = await loadNeetCode250();
  return nc250.get(id) ?? null;
}
