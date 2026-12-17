/** "Finance, housing , finance" -> ["Finance", "housing"] */
export function parseTags(input: string): string[] {
  const seen = new Map<string, string>();
  for (const raw of input.split(",")) {
    const tag = raw.trim().replace(/\s+/g, " ");
    if (tag && !seen.has(tag.toLowerCase())) seen.set(tag.toLowerCase(), tag);
  }
  return [...seen.values()];
}
