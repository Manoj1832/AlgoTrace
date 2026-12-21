/** Strip markup and read symbols aloud. */
export function speakable(text: string) {
  return text.replace(/[`*_#]/g, "").replace(/→|->/g, " to ").replace(/\s+/g, " ").trim();
}

/** Short chunks: some browsers cut off long utterances after about 15 seconds. */
export function chunkText(text: string, max = 180): string[] {
  const chunks: string[] = [];
  let current = "";
  for (const word of speakable(text).split(" ").filter(Boolean)) {
    if (current && current.length + word.length + 1 > max) {
      chunks.push(current);
      current = "";
    }
    current = current ? `${current} ${word}` : word;
    if (/[.!?]$/.test(word) && current.length > max / 2) {
      chunks.push(current);
      current = "";
    }
  }
  if (current) chunks.push(current);
  return chunks;
}
