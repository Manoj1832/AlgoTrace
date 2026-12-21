import type { ProblemDefinition } from "@/engine/types";
import { stringApproach, validateStrings } from "@/engine/simulation/strings";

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
    intuition: ["Two strings are anagrams iff they share the same sorted signature.", "Use sorted string as the HashMap key.", "Append each word into its matching bucket."],
    whyItWorks: "Sorting creates a unique canonical key for every anagram equivalence class.",
    commonMistake: ["Using the unsorted word as the key creates separate buckets for anagrams."],
    edgeCases: ["Empty string '' groups cleanly under key ''"],
    followUps: [{ question: "Avoid O(k log k) sorting?", answer: "Build a 26-letter frequency tuple key in O(k)." }],
    hints: ["Sort each word's letters to compute its group key."],
  },
  inputFields: [{ key: "strs", label: "strs (JSON array)", type: "string-array", placeholder: '["eat","tea","tan","ate","nat","bat"]' }],
  validateInput: (input) => validateStrings(49, input),
  examples: [
    { name: "Standard", inputLabel: '["eat","tea","tan","ate","nat","bat"]', input: { strs: ["eat", "tea", "tan", "ate", "nat", "bat"] }, expectedOutput: [["eat", "tea", "ate"], ["tan", "nat"], ["bat"]] },
    { name: "Empty String", inputLabel: '[""]', input: { strs: [""] }, expectedOutput: [[""]] },
  ],
  approaches: [
    stringApproach(49, {
      id: "sorted-key",
      name: "Sorted Key HashMap",
      isOptimal: true,
      timeComplexity: "O(n · k log k)",
      spaceComplexity: "O(n · k)",
      intuition: ["Group words by their sorted-character signature."],
      steps: ["For each word, sort its characters.", "Append word to map[key].", "Return all bucket values."],
    }),
  ],
};
