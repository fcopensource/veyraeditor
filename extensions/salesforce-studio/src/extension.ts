import * as vscode from 'vscode';
import * as path from 'path';
import { randomBytes } from 'crypto';
import { AiError, apexName, askAi, withContext, type AiContext, type ChatMessage } from './ai';
import { orgMap, relatedFiles, type SourceFile } from './context';
import { apiVersion, isSalesforceProject, loadProject, metadataName } from './project';
import { SCHEME, Studio } from './studio';

const VIEW = 'veyraSalesforce.chat';
const PROPOSED = 'veyra-ai-proposed';

type Turn = { role: 'user' | 'assistant'; shown: string; sent: string };
type FromView =
  | { type: 'ready' } | { type: 'ask'; text: string } | { type: 'stop' } | { type: 'newChat' }
  | { type: 'wholeProject'; value: boolean } | { type: 'copy'; code: string } | { type: 'insert'; code: string }
  | { type: 'apply'; code: string } | { type: 'createFile'; code: string } | { type: 'openFile'; name: string };

/** Proposed file contents shown on the right of a diff before they are applied. */
class Proposals implements vscode.TextDocumentContentProvider {
  private readonly texts = new Map<string, string>();
  private readonly changed = new vscode.EventEmitter<vscode.Uri>();
  readonly onDidChange = this.changed.event;
  set(uri: vscode.Uri, text: string) { this.texts.set(uri.toString(), text); this.changed.fire(uri); }
  provideTextDocumentContent(uri: vscode.Uri) { return this.texts.get(uri.toString()) ?? ''; }
}

class Chat implements vscode.WebviewViewProvider {
  private view?: vscode.WebviewView;
  private turns: Turn[] = [];
  private busy = false;
  private abort?: AbortController;
  private editor?: vscode.TextEditor;
  private project?: { at: number; files: SourceFile[] };
  private wholeProject: boolean;
  private pending: string[] = [];

  constructor(private readonly context: vscode.ExtensionContext, private readonly proposals: Proposals, private readonly studio: Studio) {
    this.wholeProject = context.globalState.get('wholeProject', true);
    this.editor = vscode.window.activeTextEditor;
    context.subscriptions.push(
      vscode.window.onDidChangeActiveTextEditor(editor => { if (editor && (editor.document.uri.scheme === 'file' || editor.document.uri.scheme === SCHEME)) { this.editor = editor; void this.pushState(); } }),
      studio.onDidChange(() => { this.project = undefined; void this.pushState(); }),
      vscode.workspace.onDidSaveTextDocument(() => { this.project = undefined; }),
      vscode.workspace.onDidCreateFiles(() => { this.project = undefined; void this.pushState(); }),
      vscode.workspace.onDidDeleteFiles(() => { this.project = undefined; void this.pushState(); }),
    );
  }

  resolveWebviewView(view: vscode.WebviewView) {
    this.view = view;
    const media = vscode.Uri.joinPath(this.context.extensionUri, 'media');
    view.webview.options = { enableScripts: true, localResourceRoots: [media] };
    const nonce = randomBytes(16).toString('hex');
    const css = view.webview.asWebviewUri(vscode.Uri.joinPath(media, 'chat.css'));
    const js = view.webview.asWebviewUri(vscode.Uri.joinPath(media, 'chat.js'));
    view.webview.html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${view.webview.cspSource}; script-src 'nonce-${nonce}'; img-src ${view.webview.cspSource} data:;">
<meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="${css}"></head>
<body><div id="app"></div><script nonce="${nonce}" src="${js}"></script></body></html>`;
    view.webview.onDidReceiveMessage((message: FromView) => void this.receive(message), undefined, this.context.subscriptions);
    view.onDidChangeVisibility(() => { if (view.visible) void this.pushState(); });
  }

  private post(message: unknown) { void this.view?.webview.postMessage(message); }

  /** The connected org's code when there is one, otherwise the Salesforce project open in the workspace. */
  private async files(): Promise<SourceFile[]> {
    if (this.studio.org && this.studio.files.length) return this.studio.sourceFiles();
    if (this.project && Date.now() - this.project.at < 60_000) return this.project.files;
    const files = await loadProject();
    this.project = { at: Date.now(), files };
    return files;
  }

  private async pushState() {
    if (!this.view) return;
    const files = await this.files().catch(() => []);
    const doc = this.editor?.document;
    const folder = this.studio.org?.orgName ?? vscode.workspace.workspaceFolders?.[0]?.name ?? '';
    this.post({ type: 'state', fileName: doc && !doc.isClosed ? path.basename(doc.uri.fsPath) : '', project: folder,
      components: new Set(files.map(f => f.component)).size, wholeProject: this.wholeProject, busy: this.busy });
  }

  private async receive(message: FromView) {
    switch (message.type) {
      case 'ready': await this.pushState(); for (const question of this.pending.splice(0)) void this.ask(question); return;
      case 'ask': return this.ask(message.text);
      case 'stop': this.abort?.abort(); return;
      case 'newChat': this.turns = []; this.post({ type: 'clear' }); return;
      case 'wholeProject': this.wholeProject = message.value; await this.context.globalState.update('wholeProject', message.value); return;
      case 'copy': await vscode.env.clipboard.writeText(message.code); return;
      case 'insert': return this.insert(message.code);
      case 'apply': return this.apply(message.code);
      case 'createFile': return this.createFile(message.code);
      case 'openFile': return this.openFile(message.name);
    }
  }

  /** Opens the panel and asks a question (used by commands and the lightbulb). */
  async askFromCommand(question: string, editor?: vscode.TextEditor) {
    if (editor) this.editor = editor;
    await vscode.commands.executeCommand(`${VIEW}.focus`);
    if (this.view) void this.ask(question); else this.pending.push(question);
  }

  /** Public for the integration tests. */
  async contextFor(question: string): Promise<AiContext | null> {
    let open: AiContext['open'];
    const editor = this.editor, doc = editor?.document;
    if (doc && !doc.isClosed) {
      const selection = editor!.selection.isEmpty ? '' : doc.getText(editor!.selection);
      const problems = vscode.languages.getDiagnostics(doc.uri)
        .filter(d => d.severity <= vscode.DiagnosticSeverity.Warning)
        .map(d => `line ${d.range.start.line + 1}: ${d.message}${d.source ? ` (${d.source})` : ''}`);
      open = { fileName: metadataName(doc.uri.fsPath)?.name ?? vscode.workspace.asRelativePath(doc.uri), language: doc.languageId, code: doc.getText(), selection, problems };
    }
    let org: AiContext['org'];
    if (this.wholeProject) {
      const files = await this.files();
      if (files.length) {
        const openFile = doc ? files.find(f => f.id === doc.uri.fsPath) : undefined;
        org = { name: this.studio.org?.orgName ?? vscode.workspace.workspaceFolders?.[0]?.name ?? 'project', map: orgMap(files),
          related: relatedFiles(question, files, openFile).map(f => ({ name: f.name, language: f.language, code: f.body })) };
      }
    }
    return open || org ? { open, org } : null;
  }

  private async ask(text: string) {
    const question = text.trim();
    if (!question || this.busy) return;
    this.busy = true;
    const context = await this.contextFor(question);
    const sent = withContext(question, context);
    this.turns.push({ role: 'user', shown: question, sent });
    this.post({ type: 'user', text: question, read: context?.org?.related.map(f => f.name) ?? [] });
    this.post({ type: 'busy', value: true });
    const controller = new AbortController(); this.abort = controller;
    try {
      // Only the newest question carries the code; earlier ones are sent as typed, to keep requests small.
      const history: ChatMessage[] = this.turns.map((t, i) => ({ role: t.role, content: i === this.turns.length - 1 ? t.sent : t.shown }));
      const version = String(this.context.extension.packageJSON.version ?? '0.0.0');
      const { answer, truncated } = await askAi(history, version, controller.signal);
      this.turns.push({ role: 'assistant', shown: answer, sent: answer });
      this.post({ type: 'answer', text: answer, truncated, canApply: Boolean(this.editor && !this.editor.document.isClosed) });
    } catch (error) {
      this.turns.pop();
      const stopped = (error as Error)?.name === 'AbortError';
      this.post({ type: 'error', text: stopped ? 'Stopped.' : error instanceof AiError ? error.message : 'Something went wrong. Please try again.' });
    } finally {
      this.busy = false; this.abort = undefined;
      this.post({ type: 'busy', value: false });
    }
  }

  private target(): vscode.TextEditor | undefined {
    const editor = this.editor;
    if (!editor || editor.document.isClosed) { void vscode.window.showWarningMessage('Open the file you want to change first.'); return undefined; }
    return editor;
  }

  private async insert(code: string) {
    const editor = this.target();
    if (!editor) return;
    const shown = await vscode.window.showTextDocument(editor.document, editor.viewColumn);
    await shown.edit(edit => edit.replace(shown.selection, code));
  }

  /** Shows the change as a diff first; the file only changes when the user clicks Apply (and Undo takes it back). */
  private async apply(code: string) {
    const editor = this.target();
    if (!editor) return;
    const doc = editor.document;
    const text = code.endsWith('\n') ? code : code + '\n';
    const proposed = vscode.Uri.from({ scheme: PROPOSED, path: doc.uri.path, query: String(Date.now()) });
    this.proposals.set(proposed, text);
    await vscode.commands.executeCommand('vscode.diff', doc.uri, proposed, `${path.basename(doc.uri.fsPath)} ↔ Veyra AI`, { preview: true });
    const choice = await vscode.window.showInformationMessage(`Apply Veyra AI's change to ${path.basename(doc.uri.fsPath)}?`, 'Apply change', 'Discard');
    if (choice !== 'Apply change') return;
    const edit = new vscode.WorkspaceEdit();
    edit.replace(doc.uri, new vscode.Range(doc.positionAt(0), doc.positionAt(doc.getText().length)), text);
    if (await vscode.workspace.applyEdit(edit)) {
      await vscode.commands.executeCommand('workbench.action.closeActiveEditor');
      await vscode.window.showTextDocument(doc, editor.viewColumn);
      void vscode.window.setStatusBarMessage('$(check) Veyra AI change applied. Save to keep it, or Undo to take it back.', 5000);
    }
  }

  /** Writes an Apex class or trigger from an answer into the project, with its -meta.xml. */
  async createFile(code: string) {
    const declared = apexName(code);
    if (!declared) { void vscode.window.showWarningMessage('This code block has no Apex class or trigger to save as a file.'); return; }
    // Connected to an org and working on its files: create the class straight in the org.
    if (this.studio.org && (this.editor?.document.uri.scheme === SCHEME || !vscode.workspace.workspaceFolders?.length)) {
      const created = await this.studio.createApex(declared.name, declared.kind, code.endsWith('\n') ? code : code + '\n');
      if (created) await vscode.window.showTextDocument(created);
      return;
    }
    const folderName = declared.kind === 'trigger' ? 'triggers' : 'classes';
    const files = await this.files();
    const near = this.editor ? path.dirname(this.editor.document.uri.fsPath) : '';
    const sibling = near && path.basename(near) === folderName ? near
      : files.map(f => path.dirname(f.id)).find(dir => path.basename(dir) === folderName && !dir.includes(`${path.sep}lwc${path.sep}`));
    const root = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
    const folder = sibling ?? (root ? path.join(root, 'force-app', 'main', 'default', folderName) : undefined);
    if (!folder) { void vscode.window.showWarningMessage('Open a Salesforce project folder first.'); return; }
    const extension = declared.kind === 'trigger' ? 'trigger' : 'cls';
    const file = vscode.Uri.file(path.join(folder, `${declared.name}.${extension}`));
    try {
      await vscode.workspace.fs.stat(file);
      const choice = await vscode.window.showWarningMessage(`${declared.name}.${extension} already exists. Replace it?`, { modal: true }, 'Replace');
      if (choice !== 'Replace') return;
    } catch { /* new file */ }
    const version = await apiVersion();
    const meta = declared.kind === 'trigger'
      ? `<?xml version="1.0" encoding="UTF-8"?>\n<ApexTrigger xmlns="http://soap.sforce.com/2006/04/metadata">\n    <apiVersion>${version}</apiVersion>\n    <status>Active</status>\n</ApexTrigger>\n`
      : `<?xml version="1.0" encoding="UTF-8"?>\n<ApexClass xmlns="http://soap.sforce.com/2006/04/metadata">\n    <apiVersion>${version}</apiVersion>\n    <status>Active</status>\n</ApexClass>\n`;
    const encoder = new TextEncoder();
    await vscode.workspace.fs.writeFile(file, encoder.encode(code.endsWith('\n') ? code : code + '\n'));
    await vscode.workspace.fs.writeFile(vscode.Uri.file(`${file.fsPath}-meta.xml`), encoder.encode(meta));
    this.project = undefined;
    await vscode.window.showTextDocument(file);
    void vscode.window.setStatusBarMessage(`$(check) Created ${declared.name}.${extension} and its -meta.xml`, 5000);
  }

  private async openFile(name: string) {
    const orgFile = this.studio.org ? this.studio.files.find(f => f.name === name) : undefined;
    if (orgFile) { await vscode.window.showTextDocument(this.studio.uri(orgFile), { preview: true }); return; }
    const file = (await this.files()).find(f => f.name === name);
    if (file) await vscode.window.showTextDocument(vscode.Uri.file(file.id), { preview: true });
  }
}

/** The lightbulb on errors and selections in Salesforce files. */
class Actions implements vscode.CodeActionProvider {
  static readonly kinds = [vscode.CodeActionKind.QuickFix, vscode.CodeActionKind.RefactorRewrite];
  provideCodeActions(doc: vscode.TextDocument, range: vscode.Range, context: vscode.CodeActionContext) {
    if (!metadataName(doc.uri.fsPath)) return [];
    const actions: vscode.CodeAction[] = [];
    const errors = context.diagnostics.filter(d => d.severity <= vscode.DiagnosticSeverity.Warning);
    if (errors.length) {
      const fix = new vscode.CodeAction('Fix with Veyra AI', vscode.CodeActionKind.QuickFix);
      fix.command = { command: 'veyraSalesforce.fix', title: 'Fix with Veyra AI', arguments: [doc.uri, range] };
      fix.diagnostics = errors;
      actions.push(fix);
    }
    if (!range.isEmpty) {
      const explain = new vscode.CodeAction('Explain with Veyra AI', vscode.CodeActionKind.RefactorRewrite);
      explain.command = { command: 'veyraSalesforce.explain', title: 'Explain with Veyra AI' };
      actions.push(explain);
    }
    return actions;
  }
}

export function activate(context: vscode.ExtensionContext): { chat: Chat; studio: Studio } {
  const proposals = new Proposals();
  const studio = new Studio(context);
  const chat = new Chat(context, proposals, studio);
  const hasApex = vscode.languages.getLanguages().then(list => list.includes('apex'));
  const report = (error: unknown) => void vscode.window.showErrorMessage(`Salesforce Studio: ${error instanceof Error ? error.message : String(error)}`);
  const editorFor = () => vscode.window.activeTextEditor;
  const onSelection = (selected: string, whole: string) => editorFor()?.selection.isEmpty === false ? selected : whole;

  context.subscriptions.push(
    vscode.workspace.registerTextDocumentContentProvider(PROPOSED, proposals),
    vscode.workspace.registerFileSystemProvider(SCHEME, studio, { isCaseSensitive: true }),
    vscode.window.registerTreeDataProvider('salesforceStudio.explorer', studio),
    vscode.window.registerUriHandler({ handleUri: uri => studio.handleUri(uri) }),
    vscode.commands.registerCommand('salesforceStudio.switchOrg', () => studio.switchOrg().catch(report)),
    vscode.commands.registerCommand('salesforceStudio.connectCli', () => studio.connectCli().catch(report)),
    vscode.commands.registerCommand('salesforceStudio.connectSession', () => studio.connectManual().catch(report)),
    vscode.commands.registerCommand('salesforceStudio.refresh', () => studio.refresh()),
    vscode.commands.registerCommand('salesforceStudio.disconnect', () => studio.disconnect()),
    vscode.commands.registerCommand('salesforceStudio.openInBrowser', () => studio.org && vscode.env.openExternal(vscode.Uri.parse(`${studio.org.instanceUrl}/lightning/setup/SetupOneHome/home`))),
    // Without the Salesforce Apex extension, Apex is shown with Java colouring, which reads almost the same.
    vscode.workspace.onDidOpenTextDocument(async doc => {
      if (doc.uri.scheme === SCHEME && /\.(cls|trigger)$/.test(doc.uri.path) && doc.languageId !== 'apex' && !(await hasApex)) void vscode.languages.setTextDocumentLanguage(doc, 'java');
    }),
    vscode.window.registerWebviewViewProvider(VIEW, chat, { webviewOptions: { retainContextWhenHidden: true } }),
    vscode.languages.registerCodeActionsProvider(
      [{ language: 'apex' }, { language: 'javascript', pattern: '**/{lwc,aura}/**' }, { language: 'html', pattern: '**/{lwc,aura,pages,components}/**' }, { pattern: '**/{classes,triggers}/*.{cls,trigger}' }],
      new Actions(), { providedCodeActionKinds: Actions.kinds }),
    vscode.commands.registerCommand('veyraSalesforce.open', () => vscode.commands.executeCommand(`${VIEW}.focus`)),
    vscode.commands.registerCommand('veyraSalesforce.explain', () => chat.askFromCommand(onSelection('Explain the selected code briefly.', 'Explain what this file does, briefly.'), editorFor())),
    vscode.commands.registerCommand('veyraSalesforce.fix', async (uri?: vscode.Uri, range?: vscode.Range) => {
      let editor = editorFor();
      if (uri && editor?.document.uri.toString() !== uri.toString()) editor = await vscode.window.showTextDocument(uri);
      if (editor && range && !range.isEmpty) editor.selection = new vscode.Selection(range.start, range.end);
      await chat.askFromCommand(editor?.selection.isEmpty === false ? 'Fix the problems in the selected code. Return only the corrected replacement for the selection.' : 'Fix the errors in this file. Return the complete corrected file.', editor);
    }),
    vscode.commands.registerCommand('veyraSalesforce.writeTest', () => chat.askFromCommand('Write an Apex test class for this code with real assertions (Assert class), 200-record bulk data and negative cases. Return the complete test class in one code block.', editorFor())),
    vscode.commands.registerCommand('veyraSalesforce.improve', () => chat.askFromCommand('Review this code for bugs, governor limits and security issues, then return the complete improved file.', editorFor())),
    vscode.commands.registerCommand('veyraSalesforce.overview', () => chat.askFromCommand("Give me an overview of this project's code: how the components fit together, and what to fix first.")),
  );

  // A status bar entry in Salesforce projects only.
  void isSalesforceProject().then(yes => {
    if (!yes) return;
    const item = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
    item.text = '$(sparkle) Veyra AI';
    item.tooltip = 'Ask Veyra AI about this Salesforce project (Ctrl+Alt+V)';
    item.command = 'veyraSalesforce.open';
    item.show();
    context.subscriptions.push(item);
  });
  void studio.restore();
  return { chat, studio };
}

export function deactivate() {}
