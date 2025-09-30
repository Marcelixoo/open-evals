// Safely parse a JSON string into an array of strings.
export function parseUrlArray(jsonString: string): string[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonString);
  } catch (err) {
    throw new Error(`Invalid JSON: ${(err as Error).message}`);
  }

  if (!Array.isArray(parsed) || !parsed.every((item) => typeof item === 'string')) {
    throw new Error('Parsed value is not an array of strings');
  }

  return parsed as string[];
}
