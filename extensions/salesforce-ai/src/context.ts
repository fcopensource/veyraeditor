/** A Salesforce source file in the project, named like the Metadata API: classes/X.cls, lwc/name/name.js. */
export type SourceFile = { id: string; name: string; component: string; language: string; body: string };
// Gives Veyra AI the whole project without sending the whole project: a compact map of every component, plus the
// full code of the files that matter for this question. Everything comes from files already in the workspace.

/** Characters of related code sent with one question; together with the map this stays well under the server cap. */
export const RELATED_BUDGET = 60_000;
const MAP_BUDGET = 24_000;

const baseName = (file: SourceFile) => file.name.split('/').at(-1)!.replace(/\.[^.]+$/, '');
/** Apex identifiers are case-insensitive; LWC names appear as fooBar, c-foo-bar and c/fooBar. */
const kebab = (name: string) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

/** One line per component: what it is and what it exposes, so the AI knows the project's shape. */
export function orgMap(files: SourceFile[]): string {
  const lines: string[] = [];
  const seen = new Set<string>();
  const sorted = [...files].sort((a, b) => a.name.localeCompare(b.name));
  for (const file of sorted) {
    const key = file.component || file.name;
    if (seen.has(key)) continue;
    const body = file.body;
    if (file.name.startsWith('classes/')) {
      seen.add(key);
      const methods = [...body.matchAll(/(?:@AuraEnabled[^\n]*\n\s*)?(?:public|global)\s+(?:static\s+)?(?:override\s+)?(?:virtual\s+)?[\w<>,.\s[\]]+?\s+(\w+)\s*\(([^)]*)\)\s*\{/g)]
        .map(m => `${m[1]}(${m[2].replace(/\s+/g, ' ').trim()})`).filter(sig => !/^(if|for|while|switch|catch)\(/.test(sig)).slice(0, 12);
      const kind = /@isTest/i.test(body) ? 'test class' : /\binterface\s+\w+/.test(body) && !/\bclass\s+\w+/.test(body) ? 'interface' : 'class';
      lines.push(`Apex ${kind} ${baseName(file)}${methods.length ? `: ${methods.join(', ')}` : ''}`);
    } else if (file.name.startsWith('triggers/')) {
      seen.add(key);
      const header = body.match(/trigger\s+(\w+)\s+on\s+(\w+)\s*\(([^)]*)\)/i);
      lines.push(`Trigger ${baseName(file)}${header ? ` on ${header[2]} (${header[3].replace(/\s+/g, ' ').trim()})` : ''}`);
    } else if (file.name.startsWith('lwc/')) {
      seen.add(key);
      const bundle = files.filter(f => f.component === file.component);
      const js = bundle.find(f => /\/[^/]+\.js$/.test(f.name) && !f.name.endsWith('.js-meta.xml'))?.body || '';
      const api = [...js.matchAll(/@api\s+(?:get\s+)?(\w+)/g)].map(m => m[1]);
      const apex = [...js.matchAll(/@salesforce\/apex\/([\w.]+)/g)].map(m => m[1]);
      const name = file.component.split('/').at(-1) || baseName(file);
      lines.push(`LWC c-${kebab(name)}${api.length ? ` · @api ${[...new Set(api)].join(', ')}` : ''}${apex.length ? ` · calls ${[...new Set(apex)].join(', ')}` : ''}`);
    } else if (file.name.startsWith('aura/')) {
      seen.add(key); lines.push(`Aura ${file.component.split('/').at(-1)}`);
    } else if (file.name.startsWith('pages/')) {
      seen.add(key); lines.push(`Visualforce page ${baseName(file)}`);
    } else if (file.name.startsWith('components/')) {
      seen.add(key); lines.push(`Visualforce component ${baseName(file)}`);
    } else if (file.name.startsWith('messageChannels/')) {
      seen.add(key); lines.push(`Message channel ${baseName(file)}`);
    }
  }
  let text = lines.join('\n');
  if (text.length > MAP_BUDGET) text = text.slice(0, MAP_BUDGET).replace(/\n[^\n]*$/, '') + `\n…and more (${lines.length} components in total)`;
  return text;
}

/** Names a file can be referred to by, lower-cased. */
function namesOf(file: SourceFile): string[] {
  if (file.name.startsWith('lwc/') || file.name.startsWith('aura/')) {
    const name = file.component.split('/').at(-1) || baseName(file);
    return [name.toLowerCase(), kebab(name), `c-${kebab(name)}`];
  }
  return [baseName(file).toLowerCase()];
}
const words = (text: string) => new Set((text.toLowerCase().match(/[a-z_][a-z0-9_]{3,}/g) || []).filter(w => !STOP.has(w)));
const STOP = new Set(['this', 'that', 'with', 'from', 'what', 'when', 'where', 'which', 'there', 'their', 'have', 'does', 'make', 'write', 'code', 'file', 'class', 'method', 'please', 'should', 'would', 'could', 'about', 'into', 'return', 'public', 'static', 'void', 'string', 'list', 'true', 'false', 'null', 'apex', 'component', 'explain', 'improve', 'test', 'tests', 'errors', 'complete', 'brief', 'briefly']);

/**
 * The files worth sending in full for this question, most relevant first, within the budget:
 * the open component, what it uses, what it is used by, anything the question names, then keyword matches.
 */
export function relatedFiles(question: string, files: SourceFile[], open: SourceFile | undefined, budget = RELATED_BUDGET): SourceFile[] {
  const score = new Map<string, number>();
  const add = (file: SourceFile, points: number) => score.set(file.id, (score.get(file.id) || 0) + points);
  const asked = question.toLowerCase();
  const openCode = open ? files.filter(f => f.component === open.component).map(f => f.body).join('\n') : '';
  const openWords = words(openCode);
  const questionWords = words(question);

  for (const file of files) {
    if (file.id === open?.id) continue;
    if (open && file.component === open.component) add(file, 100);
    const names = namesOf(file);
    // Named in the question: "the AccountService class", "c-contact-list".
    if (names.some(name => name.length >= 3 && new RegExp(`(^|[^a-z0-9_-])${name.replace(/[-]/g, '\\-')}([^a-z0-9_-]|$)`).test(asked))) add(file, 80);
    if (open) {
      // Used by the open file: Apex imports, child components, class names in the code.
      if (names.some(name => openCode.toLowerCase().includes(`@salesforce/apex/${name}.`) || openCode.includes(`c/${name}`) || openCode.includes(`<${name}`) || (name.length >= 4 && openWords.has(name)))) add(file, 50);
      // Uses the open file.
      const openNames = namesOf(open);
      const body = file.body.toLowerCase();
      if (openNames.some(name => name.length >= 4 && (body.includes(`@salesforce/apex/${name}.`) || body.includes(`<c-${name}`) || new RegExp(`\\b${name}\\b`).test(body)))) add(file, 30);
    }
    // Keywords from the question found in the code.
    if (questionWords.size) {
      const body = file.body.toLowerCase();
      let hits = 0;
      for (const word of questionWords) if (body.includes(word)) hits++;
      if (hits) add(file, Math.min(20, hits * 4));
    }
  }
  const ranked = files.filter(f => (score.get(f.id) || 0) > 0 && !f.name.endsWith('-meta.xml'))
    .sort((a, b) => (score.get(b.id)! - score.get(a.id)!) || a.body.length - b.body.length);
  const picked: SourceFile[] = [];
  let used = 0;
  for (const file of ranked) {
    if (used + file.body.length > budget) continue;
    picked.push(file); used += file.body.length;
    if (picked.length >= 25) break;
  }
  return picked;
}
