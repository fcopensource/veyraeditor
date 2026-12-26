import * as vscode from 'vscode';
import type { SourceFile } from './context';
import { toSourceFile } from './sourceFiles';
export { metadataName } from './sourceFiles';

/* Finds the Salesforce source in the workspace: SFDX projects (force-app/main/default/...) and older
   Metadata API layouts (src/classes/...) both keep code in folders named classes, triggers, lwc, aura, pages,
   components and messageChannels, so files are recognised by those folder names wherever they are. */

const FOLDERS = ['classes', 'triggers', 'lwc', 'aura', 'pages', 'components', 'messageChannels'] as const;
const INCLUDE = `**/{${FOLDERS.join(',')}}/**/*.{cls,trigger,js,html,css,cmp,app,evt,intf,design,page,component,xml}`;
const EXCLUDE = '{**/node_modules/**,**/.sfdx/**,**/.sf/**,**/.git/**,**/__tests__/**,**/jsconfig.json}';
/** Enough for very large orgs; files over 200 KB are generated or vendored, not something to send to the AI. */
const MAX_FILES = 4000, MAX_BYTES = 200_000;

/** Every Salesforce source file in the workspace, read from disk (open editors use their unsaved text). */
export async function loadProject(token?: vscode.CancellationToken): Promise<SourceFile[]> {
  const uris = await vscode.workspace.findFiles(INCLUDE, EXCLUDE, MAX_FILES, token);
  const open = new Map(vscode.workspace.textDocuments.map(doc => [doc.uri.toString(), doc.getText()]));
  const decoder = new TextDecoder();
  const files = await Promise.all(uris.map(async uri => {
    try {
      let body = open.get(uri.toString());
      if (body === undefined) {
        const bytes = await vscode.workspace.fs.readFile(uri);
        if (bytes.byteLength > MAX_BYTES) return null;
        body = decoder.decode(bytes);
      }
      return toSourceFile(uri.fsPath || uri.path, body);
    } catch { return null; }
  }));
  return files.filter((f): f is SourceFile => f !== null);
}

/** The project's default API version (sfdx-project.json sourceApiVersion), for new -meta.xml files. */
export async function apiVersion(): Promise<string> {
  try {
    const [uri] = await vscode.workspace.findFiles('sfdx-project.json', '**/node_modules/**', 1);
    if (uri) {
      const json = JSON.parse(new TextDecoder().decode(await vscode.workspace.fs.readFile(uri))) as { sourceApiVersion?: string };
      if (json.sourceApiVersion && /^\d+\.\d$/.test(json.sourceApiVersion)) return json.sourceApiVersion;
    }
  } catch { /* fall back */ }
  return '62.0';
}

/** True when the workspace looks like a Salesforce project. */
export async function isSalesforceProject(): Promise<boolean> {
  const [sfdx] = await vscode.workspace.findFiles('sfdx-project.json', '**/node_modules/**', 1);
  if (sfdx) return true;
  const [code] = await vscode.workspace.findFiles('**/{classes,triggers}/*.{cls,trigger}', EXCLUDE, 1);
  return Boolean(code);
}
