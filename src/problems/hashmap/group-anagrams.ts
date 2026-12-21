import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public List<List<String>> groupAnagrams(String[] strs) {
        Map<String, List<String>> map = new HashMap<>();
        for (String s : strs) {
            char[] cs = s.toCharArray();
            Arrays.sort(cs);
            String key = new String(cs);
            map.computeIfAbsent(key, k -> new ArrayList<>()).add(s);
        }
        return new ArrayList<>(map.values());
    }
}`;

const PYTHON = `class Solution:
    def groupAnagrams(self, strs: list[str]) -> list[list[str]]:
        groups: dict[str, list[str]] = defaultdict(list)
        for s in strs:
            key = "".join(sorted(s))
            groups[key].append(s)
        return list(groups.values())`;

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
  inputFields: [{ key: "strs", label: "strs (JSON array)", type: "string", placeholder: '["eat","tea","tan","ate","nat","bat"]' }],
  validateInput: (input) => (Array.isArray(input.strs) ? null : "Provide an array of strings."),
  examples: [
    { name: "Standard", inputLabel: '["eat","tea","tan","ate","nat","bat"]', input: { strs: ["eat", "tea", "tan", "ate", "nat", "bat"] }, expectedOutput: [["eat", "tea", "ate"], ["tan", "nat"], ["bat"]] },
    { name: "Empty String", inputLabel: '[""]', input: { strs: [""] }, expectedOutput: [[""]] },
  ],
  approaches: [
    {
      id: "sorted-key",
      name: "Sorted Key HashMap",
      isOptimal: true,
      timeComplexity: "O(n · k log k)",
      spaceComplexity: "O(n · k)",
      intuition: ["Group words by their sorted-character signature."],
      steps: ["For each word, sort its characters.", "Append word to map[key].", "Return all bucket values."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["word", "key", "groups"],
      simulate: (input) => {
        const strs = (Array.isArray(input.strs) ? input.strs : ["eat", "tea", "tan", "ate", "nat", "bat"]).map(String);
        const groups: Record<string, string[]> = {};
        const sb = new StepBuilder();

        for (let i = 0; i < strs.length; i++) {
          const w = strs[i];
          const key = Array.from(w).sort().join("");
          if (!groups[key]) groups[key] = [];
          groups[key].push(w);
          const displayMap: Record<string, string> = {};
          for (const [k, list] of Object.entries(groups)) displayMap[k || '""'] = `[${list.join(",")}]`;
          sb.add({
            operation: `"${w}" → key "${key}"`,
            javaLines: [5, 6, 7, 8],
            pythonLines: [5, 6],
            variables: { i, word: w, key, groupCount: Object.keys(groups).length },
            pointers: { i },
            dataStructures: { array: strs, arrayLabel: "strs", map: displayMap, mapTitle: "groups" },
            highlights: [{ target: "array", key: i, color: "green", label: key || '""' }],
            explanation: `Sorted "${w}" → "${key}" and appended to bucket [${groups[key].join(", ")}].`,
            isIterationBoundary: true,
            dryRun: { word: w, key: key || '""', groups: Object.keys(groups).length },
          });
        }

        const result = Object.values(groups);
        sb.add({
          operation: "Return groups",
          javaLines: [10],
          pythonLines: [7],
          variables: { result, groupCount: result.length },
          dataStructures: { array: strs, arrayLabel: "strs", ans: result.map((g) => `[${g.join(",")}]`) },
          explanation: `Formed ${result.length} anagram group(s).`,
          output: result,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
