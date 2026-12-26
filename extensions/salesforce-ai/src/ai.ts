// Veyra AI: the same service as the Salesforce Studio browser extension. The extension holds no key; it asks
// veyraeditor.com, which answers with Veyra's Claude key, only about Salesforce development, within usage limits.
export const AI_URL = 'https://veyraeditor.com/api/ai/studio';

export type ChatMessage = { role: 'user' | 'assistant'; content: string };
export type RelatedFile = { name: string; language: string; code: string };
export type AiContext = {
  open?: { fileName: string; language: string; code: string; selection: string; problems: string[] };
  org?: { name: string; map: string; related: RelatedFile[] };
};

const MAX_CODE = 60_000;
const fence = (language: string, text: string) => '```' + language + '\n' + text + '\n```';

/** The text sent for one question: the question, then the open file, selection, errors and project context. */
export function withContext(question: string, context: AiContext | null): string {
  const parts = [question];
  const open = context?.open, org = context?.org;
  if (open) {
    parts.push('', `Open file: ${open.fileName}`);
    if (open.selection.trim()) parts.push('', 'Selected code:', fence(open.language, open.selection));
    if (open.problems.length) parts.push('', 'Errors reported for this file:', ...open.problems.slice(0, 30).map(p => `- ${p}`));
    const code = open.code.length > MAX_CODE ? open.code.slice(0, MAX_CODE) + '\n/* …file cut here: too long to send whole… */' : open.code;
    parts.push('', 'Full open file:', fence(open.language, code));
  }
  if (org) {
    if (org.map) parts.push('', `Project "${org.name}": every component (Apex, triggers, LWC, Aura, Visualforce):`, org.map);
    if (org.related.length) {
      parts.push('', 'Related files from the project, in full:');
      for (const file of org.related) parts.push('', `File: ${file.name}`, fence(file.language, file.code));
    }
  }
  return parts.join('\n');
}

/** The server accepts up to 160,000 characters: keep the newest message whole and drop the oldest that don't fit. */
export function fitHistory(history: ChatMessage[], limit = 150_000): ChatMessage[] {
  const recent = history.slice(-12);
  let total = recent.reduce((sum, m) => sum + m.content.length, 0);
  while (recent.length > 1 && total > limit) total -= recent.shift()!.content.length;
  while (recent.length > 1 && recent[0].role !== 'user') recent.shift();
  return recent;
}

export class AiError extends Error {}

export async function askAi(history: ChatMessage[], version: string, signal?: AbortSignal): Promise<{ answer: string; truncated: boolean }> {
  let response: Response;
  try {
    response = await fetch(AI_URL, {
      method: 'POST', signal,
      headers: { 'Content-Type': 'application/json', 'X-Veyra-Client': `vscode/${version}` },
      body: JSON.stringify({ messages: fitHistory(history) }),
    });
  } catch (error) {
    if ((error as Error)?.name === 'AbortError') throw error;
    throw new AiError('Veyra AI is unreachable. Check your internet connection and try again.');
  }
  const data = await response.json().catch(() => null) as { answer?: unknown; truncated?: unknown; error?: { message?: unknown } } | null;
  if (!response.ok || typeof data?.answer !== 'string') {
    throw new AiError(typeof data?.error?.message === 'string' ? data.error.message : `Veyra AI could not answer (error ${response.status}).`);
  }
  return { answer: data.answer, truncated: data.truncated === true };
}

/** The class or trigger name an Apex code block declares, for "Create file". */
export function apexName(code: string): { name: string; kind: 'class' | 'trigger' } | null {
  const trigger = code.match(/^\s*trigger\s+(\w+)\s+on\s+\w+/im);
  if (trigger) return { name: trigger[1], kind: 'trigger' };
  const cls = code.match(/^\s*(?:@\w+(?:\([^)]*\))?\s+)*(?:(?:public|global|private)\s+)?(?:(?:with|without|inherited)\s+sharing\s+)?(?:(?:abstract|virtual)\s+)?class\s+(\w+)/im);
  return cls ? { name: cls[1], kind: 'class' } : null;
}
