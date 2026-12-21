# String traces

The browser runs an instrumented algorithm in `src/engine/simulation/stringPrograms.mjs`. Java and Python show the matching solution. Switching languages keeps the current operation. The browser does not compile user code. Each event records one algorithm operation, including failed guards, pointer changes, saved answers and the final return. A library call such as sorting a copied word is a single operation.

| Problem | Try this input | Watch for |
| --- | --- | --- |
| 3 | `abba` | Only the second b moves the left boundary. |
| 5 | `cbbd` | The even center saves bb. |
| 14 | `["flower","flow","fl"]` | Row 2 ends at column 2 before any character read. |
| 28 | `aaab` and `aab` | After the mismatch at 2, comparison resumes at 1. |
| 30 | `aaaaaa` and `["aa","aa"]` | Starts appear in discovery order 0, 2, 1. |
| 49 | `["","eat","tea","eat"]` | The empty key and repeated word both survive. |
| 76 | `AAABBC` and `AABC` | The second A is required. |
| 125 | `A, a` | Original positions remain visible through punctuation skips. |
| 151 | `"  a   b "` | The separator is written separately. Omit the quotes in the field. |
| 392 | `abc` and `ahbgdc` | The selected positions in the second string have gaps. |

**Full** visits every recorded operation. **Essential** hides read-only events. **Output** stops at each saved answer and the actual return. All three views share the same trace. Ranges use an inclusive start and an exclusive end. A boundary marker at the end is never a character read.

### Checks

Run `pnpm test` for integration checks. With Node, Python 3 and a JDK installed, run `node scripts/verify-string-traces.mjs`. It instruments the paired source snippets and compares their ordered operation markers and results with the browser algorithm. It also checks the result against an independent oracle. It does not compare every runtime local.

For bounded browser memory, inputs accept up to 160 characters per string or 24 words of up to 40 characters each. Supplementary Unicode characters would use different indices in Java and Python. The palindrome normalization example uses ASCII. Traces above 16,000 operations fail visibly without returning a partial answer.

### Antigravity prompt for the next problem

> Extend the existing AlgoTrace string visualizer to the selected problem. Inspect its real input schema, current solution, examples and failure cases. Preserve the approach ID, drawer, resizable panes, keyboard controls and Java/Python switch. Emit typed events inside the actual algorithm on custom input. Every guard, failed comparison, pointer change, map update, output write and early return needs a stable source marker in both languages. Keep snapshots independent. Use indexed rows, half-open ranges, cursor labels, aligned comparisons and word indices. Never read expectedOutput to generate a trace or infer a decision from narration. Add an independent result oracle and verify native Java and Python marker order with the existing script. Test repeated words, empty boundaries, spaces, overlapping matches, reverse playback and traces beyond 800 steps. Report which problems passed and any unsupported inputs.
