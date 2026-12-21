import { validateList } from "./inputs";
import { design } from "./design";
import { merge } from "./merge";
import { rewire } from "./rewire";
import type { Input } from "./model";
export const listValidation = (id: number) => (input: Input) => validateList(id, input);
export function listTrace(id: number) {
  function* stream(input: Input) {
    const error = validateList(id, input);
    if (error) throw Error(error);
    if ([146, 460, 622].includes(id)) yield* design(id, input);
    else if ([2, 21, 23, 86, 114, 138, 148].includes(id)) yield* merge(id, input);
    else yield* rewire(id, input);
  }
  return {
    stream,
    simulate: (input: Input) => Array.from(stream(input)),
    dryRunColumns: ["action", "pointers", "link"],
  };
}
