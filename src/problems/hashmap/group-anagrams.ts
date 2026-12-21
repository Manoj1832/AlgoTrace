import type { ProblemDefinition } from "@/engine/types";
import {
  STRING_SOLUTIONS,
  generateStringTrace,
  validateStringInput,
} from "@/engine/simulation/stringPrograms";

const SOL = STRING_SOLUTIONS[49];

export const groupAnagramsProblem: ProblemDefinition = {
  id: 49,
  slug: "group-anagrams",
  title: "Group Anagrams",
  difficulty: "Medium",
  category: "hashmap",
  pattern: "Canonical Key Grouping",
  visualizer: "hashmap",
  leetcodeUrl: "https://leetcode.com/problems/group-anagrams/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/group-anagrams/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0049.Group%20Anagrams" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/49/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/anagram-groups" },
  ],
  explanation: {
    problem: "Group strings that are anagrams of each other into lists.",
    intuition: ["Two strings are anagrams iff they share the same sorted signature.", "Sort a copy of each word as a single canonical-key operation.", "Append every word into its matching bucket — empty keys and repeated words both survive."],
    whyItWorks: "Sorting creates a unique canonical key for every anagram equivalence class.",
    commonMistake: ["Using the unsorted word as the key or dropping empty string keys."],
    edgeCases: ["['','eat','tea','eat'] keeps '' bucket and both 'eat' copies", "Empty input → []"],
    followUps: [{ question: "Avoid O(k log k) sorting?", answer: "Build a 26-letter frequency tuple key in O(k)." }],
    hints: ["Sort each word's letters to compute its group key."],
  },
  inputFields: [{ key: "strs", label: "strs (JSON array)", type: "string-array", placeholder: '["","eat","tea","eat"]' }],
  validateInput: (input) => validateStringInput(49, input),
  examples: [
    { name: "Empty + Duplicate", inputLabel: '["","eat","tea","eat"]', input: { strs: ["", "eat", "tea", "eat"] }, expectedOutput: [[""], ["eat", "tea", "eat"]] },
    { name: "Standard", inputLabel: '["eat","tea","tan","ate","nat","bat"]', input: { strs: ["eat", "tea", "tan", "ate", "nat", "bat"] }, expectedOutput: [["eat", "tea", "ate"], ["tan", "nat"], ["bat"]] },
    { name: "Single Empty", inputLabel: '[""]', input: { strs: [""] }, expectedOutput: [[""]] },
  ],
  approaches: [
    {
      id: "sorted-key",
      name: "Sorted Key HashMap",
      isOptimal: true,
      timeComplexity: "O(n · k log k)",
      spaceComplexity: "O(n · k)",
      intuition: ["Group words by their sorted-character signature."],
      steps: ["For each word, sort a copy of its characters.", "Create bucket if key is missing.", "Append word to map[key].", "Return all bucket values."],
      javaCode: SOL.java,
      pythonCode: SOL.python,
      dryRunColumns: ["i", "word", "key", "buckets"],
      simulate: (input) =>
        generateStringTrace(49, {
          strs: Array.isArray(input.strs) ? input.strs.map(String) : ["", "eat", "tea", "eat"],
        }),
    },
  ],
};
