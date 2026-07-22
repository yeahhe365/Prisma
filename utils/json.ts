/**
 * Cleans a JSON string that might be wrapped in Markdown code blocks or contain explanatory text.
 */
export const cleanJsonString = (value: string) => {
  if (!value) return '{}';

  const markdownMatch = value.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/);
  if (markdownMatch?.[1]) {
    return markdownMatch[1].trim();
  }

  const firstOpen = value.indexOf('{');
  if (firstOpen === -1) return '{}';

  let depth = 0;
  let inString = false;
  let escape = false;

  for (let i = firstOpen; i < value.length; i++) {
    const ch = value[i];

    if (escape) {
      escape = false;
      continue;
    }

    if (ch === '\\' && inString) {
      escape = true;
      continue;
    }

    if (ch === '"') {
      inString = !inString;
      continue;
    }

    if (inString) continue;

    if (ch === '{') {
      depth++;
    } else if (ch === '}') {
      depth--;
      if (depth === 0) {
        return value.substring(firstOpen, i + 1);
      }
    }
  }

  return value.trim().startsWith('{') ? value : '{}';
};
