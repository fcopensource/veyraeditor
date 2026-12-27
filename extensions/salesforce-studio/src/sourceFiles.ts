import type { SourceFile } from './context';
// Recognising Salesforce source by its folder (classes, lwc, ...), wherever the project keeps it. No VS Code APIs here.

const FOLDERS = ['classes', 'triggers', 'lwc', 'aura', 'pages', 'components', 'messageChannels'] as const;

const LANGUAGE: Record<string, string> = {
  cls: 'apex', trigger: 'apex', js: 'javascript', html: 'html', css: 'css', cmp: 'xml', app: 'xml', evt: 'xml',
  intf: 'xml', design: 'xml', page: 'html', component: 'html', xml: 'xml', messageChannel: 'xml',
};

/** The Metadata API style name for a path, e.g. ".../force-app/main/default/lwc/card/card.js" → "lwc/card/card.js". */
export function metadataName(path: string): { name: string; component: string } | null {
  const parts = path.replace(/\\/g, '/').split('/');
  for (let i = parts.length - 2; i >= 0; i--) {
    const folder = parts[i] as typeof FOLDERS[number];
    if (!FOLDERS.includes(folder)) continue;
    const rest = parts.slice(i + 1);
    if (!rest.length || !rest.at(-1)) return null;
    const name = [folder, ...rest].join('/');
    // Bundles (lwc, aura) group their files by folder; everything else is one component per file.
    const component = (folder === 'lwc' || folder === 'aura') && rest.length > 1 ? `${folder}/${rest[0]}` : name.replace(/-meta\.xml$/, '');
    return { name, component };
  }
  return null;
}

export function toSourceFile(path: string, body: string): SourceFile | null {
  const named = metadataName(path);
  if (!named) return null;
  // Companion -meta.xml files only say "API version 62.0, exposed": useful to Salesforce, noise to the AI,
  // except a message channel, whose definition is the XML itself.
  if (named.name.endsWith('-meta.xml') && !named.name.startsWith('messageChannels/')) return null;
  const extension = named.name.replace(/-meta\.xml$/, '').split('.').at(-1) || '';
  return { id: path, name: named.name, component: named.component, language: LANGUAGE[extension] || 'text', body };
}

