import * as vscode from 'vscode';
import { execFile } from 'child_process';
import { describeOrg, deployApex, loadOrg, saveInPlace, savesInPlace, SessionExpired, type Org, type OrgFile } from './org';
import type { SourceFile } from './context';

/* Salesforce Studio in VS Code: connect to an org with the session Salesforce Studio already has in the browser
   ("Open in VS Code" sends it here through a vscode:// link) or with a Salesforce CLI org, then browse, edit and
   save its code. Files live at sfstudio:/<orgId>/<metadata path>; saving one saves it to the org. */

export const SCHEME = 'sfstudio';
type SavedOrg = { orgId: string; orgName: string; environment: Org['environment']; instanceUrl: string };
const TYPES: [prefix: string, label: string, icon: string][] = [
  ['lwc/', 'Lightning Web Components', 'zap'], ['aura/', 'Aura Components', 'circle-large-outline'], ['classes/', 'Apex Classes', 'symbol-class'],
  ['triggers/', 'Apex Triggers', 'flame'], ['pages/', 'Visualforce Pages', 'browser'], ['components/', 'Visualforce Components', 'extensions'],
];

export class Studio implements vscode.FileSystemProvider, vscode.TreeDataProvider<Node> {
  org?: Org;
  files: OrgFile[] = [];
  private loading = false;
  private readonly fileEvents = new vscode.EventEmitter<vscode.FileChangeEvent[]>();
  readonly onDidChangeFile = this.fileEvents.event;
  private readonly treeEvents = new vscode.EventEmitter<Node | undefined | void>();
  readonly onDidChangeTreeData = this.treeEvents.event;
  private readonly changed = new vscode.EventEmitter<void>();
  /** Fires when the connected org or its files change (the AI panel listens). */
  readonly onDidChange = this.changed.event;
  readonly problems = vscode.languages.createDiagnosticCollection('Salesforce Studio');
  private readonly status = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 50);

  constructor(private readonly context: vscode.ExtensionContext) {
    this.status.command = 'salesforceStudio.switchOrg';
    context.subscriptions.push(this.problems, this.status);
  }

  uri(file: OrgFile) { return vscode.Uri.from({ scheme: SCHEME, path: `/${this.org!.orgId}/${file.name}` }); }
  fileFor(uri: vscode.Uri): OrgFile | undefined {
    if (uri.scheme !== SCHEME || !this.org) return undefined;
    const [, orgId, ...rest] = uri.path.split('/');
    return orgId === this.org.orgId ? this.files.find(f => f.name === rest.join('/')) : undefined;
  }
  /** The org's files in the shape the AI context uses. */
  sourceFiles(): SourceFile[] {
    return this.files.map(f => ({ id: this.uri(f).fsPath, name: f.name, language: f.language, body: f.body,
      component: f.metadataType === 'LightningComponentBundle' ? `lwc/${f.component}` : f.metadataType === 'AuraDefinitionBundle' ? `aura/${f.component}` : f.name }));
  }

  /* ---------- Connecting ---------- */
  private saved(): SavedOrg[] { return this.context.globalState.get<SavedOrg[]>('orgs', []); }

  /** Connects with a session, keeps it in VS Code's encrypted secret storage, and loads the org's code. */
  async connect(session: { accessToken: string; instanceUrl: string }, confirm?: string): Promise<boolean> {
    const org = await vscode.window.withProgress({ location: vscode.ProgressLocation.Notification, title: 'Salesforce Studio: connecting…' }, () => describeOrg(session));
    if (confirm) {
      const choice = await vscode.window.showInformationMessage(`${confirm} ${org.orgName} (${org.environment}, ${new URL(org.instanceUrl).hostname})?`, { modal: true }, 'Open org');
      if (choice !== 'Open org') return false;
    }
    await this.context.secrets.store(`org:${org.orgId}`, JSON.stringify({ accessToken: org.accessToken, instanceUrl: org.instanceUrl }));
    const list = this.saved().filter(o => o.orgId !== org.orgId);
    await this.context.globalState.update('orgs', [{ orgId: org.orgId, orgName: org.orgName, environment: org.environment, instanceUrl: org.instanceUrl }, ...list].slice(0, 20));
    await this.context.globalState.update('activeOrg', org.orgId);
    this.org = org;
    await this.refresh();
    await vscode.commands.executeCommand('salesforceStudio.explorer.focus');
    return true;
  }

  /** On start-up: reconnect the last org with its stored session, if it still works. */
  async restore() {
    const id = this.context.globalState.get<string>('activeOrg');
    const secret = id && await this.context.secrets.get(`org:${id}`);
    if (!secret) { this.render(); return; }
    try { this.org = await describeOrg(JSON.parse(secret)); await this.refresh(); }
    catch { this.org = undefined; this.render(); }
  }

  async refresh() {
    if (!this.org || this.loading) return;
    this.loading = true; this.render();
    try {
      const { files, warnings } = await vscode.window.withProgress({ location: { viewId: 'salesforceStudio.explorer' }, title: 'Loading org' }, () => loadOrg(this.org!));
      this.files = files;
      if (warnings.length) void vscode.window.showWarningMessage(warnings.join('\n'));
    } catch (error) {
      if (error instanceof SessionExpired) this.org = undefined;
      void vscode.window.showErrorMessage(`Salesforce Studio: ${error instanceof Error ? error.message : String(error)}`);
    } finally { this.loading = false; this.render(); this.changed.fire(); }
  }

  async switchOrg() {
    const orgs = this.saved();
    type Pick = vscode.QuickPickItem & { org?: SavedOrg; action?: () => Thenable<unknown> };
    const items: Pick[] = [
      ...orgs.map(o => ({ label: `$(cloud) ${o.orgName}`, description: o.environment, detail: new URL(o.instanceUrl).hostname, org: o })),
      { label: '$(terminal) Connect a Salesforce CLI org…', action: () => this.connectCli() },
      { label: '$(key) Connect with a session ID…', action: () => this.connectManual() },
    ];
    const pick = await vscode.window.showQuickPick(items, { title: 'Salesforce Studio: open an org', placeHolder: 'Tip: click "Open in VS Code" in Salesforce Studio in your browser to connect any org in one click' });
    if (!pick) return;
    if (pick.action) { await pick.action(); return; }
    const secret = await this.context.secrets.get(`org:${pick.org!.orgId}`);
    try {
      if (!secret) throw new SessionExpired('No session is stored for this org.');
      this.org = await describeOrg(JSON.parse(secret));
      await this.context.globalState.update('activeOrg', this.org.orgId);
      await this.refresh();
    } catch (error) {
      void vscode.window.showErrorMessage(error instanceof SessionExpired ? `${pick.org!.orgName}: the session has expired. Click "Open in VS Code" in Salesforce Studio again.` : String((error as Error)?.message ?? error));
    }
  }

  /** Orgs the Salesforce CLI (sf) is already signed in to. */
  async connectCli() {
    const run = (args: string[]) => new Promise<string>((resolve, reject) =>
      execFile('sf', args, { timeout: 60_000, maxBuffer: 10_000_000, shell: process.platform === 'win32' }, (error, stdout) => error && !stdout ? reject(error) : resolve(stdout)));
    let list: { alias?: string; username: string; instanceUrl?: string; connectedStatus?: string }[] = [];
    try {
      const json = JSON.parse(await run(['org', 'list', '--json'])) as { result?: Record<string, typeof list> };
      list = Object.values(json.result ?? {}).flat().filter(o => o?.username);
    } catch { void vscode.window.showErrorMessage('The Salesforce CLI (sf) was not found. Install it, or use "Open in VS Code" from Salesforce Studio in your browser.'); return; }
    const unique = [...new Map(list.map(o => [o.username, o])).values()];
    if (!unique.length) { void vscode.window.showInformationMessage('The Salesforce CLI has no orgs. Run "sf org login web", or use "Open in VS Code" from Salesforce Studio.'); return; }
    const pick = await vscode.window.showQuickPick(unique.map(o => ({ label: o.alias || o.username, description: o.alias ? o.username : '', detail: o.instanceUrl, username: o.username })), { title: 'Salesforce CLI orgs' });
    if (!pick) return;
    try {
      const json = JSON.parse(await run(['org', 'display', '--target-org', pick.username, '--json'])) as { result?: { accessToken?: string; instanceUrl?: string } };
      if (!json.result?.accessToken || !json.result.instanceUrl) throw new Error('The Salesforce CLI did not return a session for this org.');
      await this.connect({ accessToken: json.result.accessToken, instanceUrl: json.result.instanceUrl });
    } catch (error) { void vscode.window.showErrorMessage(`Salesforce Studio: ${(error as Error).message}`); }
  }

  async connectManual() {
    const instanceUrl = await vscode.window.showInputBox({ title: 'Org address (1/2)', prompt: 'Your My Domain address', placeHolder: 'https://yourcompany.my.salesforce.com', ignoreFocusOut: true });
    if (!instanceUrl) return;
    const accessToken = await vscode.window.showInputBox({ title: 'Session ID (2/2)', prompt: 'A Salesforce session ID or access token for this org', password: true, ignoreFocusOut: true });
    if (!accessToken) return;
    try { await this.connect({ accessToken: accessToken.trim(), instanceUrl: instanceUrl.trim() }); }
    catch (error) { void vscode.window.showErrorMessage(`Salesforce Studio: ${(error as Error).message}`); }
  }

  /** vscode://flightcoders.salesforce-studio/connect#instance=…&session=… from "Open in VS Code" in the browser. */
  async handleUri(uri: vscode.Uri) {
    if (uri.path !== '/connect') return;
    const params = new URLSearchParams(uri.fragment || uri.query);
    const instanceUrl = params.get('instance'), accessToken = params.get('session');
    if (!instanceUrl || !accessToken) { void vscode.window.showErrorMessage('Salesforce Studio: the link is missing the org address or session.'); return; }
    // Always ask: a link from anywhere else must never connect VS Code to an org silently.
    try { await this.connect({ instanceUrl, accessToken }, 'Open'); }
    catch (error) { void vscode.window.showErrorMessage(`Salesforce Studio: ${(error as Error).message}`); }
  }

  async disconnect() {
    if (!this.org) return;
    await this.context.secrets.delete(`org:${this.org.orgId}`);
    await this.context.globalState.update('orgs', this.saved().filter(o => o.orgId !== this.org!.orgId));
    await this.context.globalState.update('activeOrg', undefined);
    this.org = undefined; this.files = []; this.problems.clear(); this.render(); this.changed.fire();
  }

  private render() {
    void vscode.commands.executeCommand('setContext', 'salesforceStudio.connected', Boolean(this.org));
    this.treeEvents.fire();
    if (this.org) {
      this.status.text = `$(cloud) ${this.org.orgName}`;
      this.status.tooltip = `Salesforce Studio: ${this.org.orgName} · ${this.org.environment} · API ${this.org.version}\nClick to switch org`;
      this.status.backgroundColor = this.org.environment === 'Production' ? new vscode.ThemeColor('statusBarItem.warningBackground') : undefined;
      this.status.show();
    } else this.status.hide();
  }

  /* ---------- Explorer ---------- */
  getTreeItem(node: Node) { return node.item; }
  getChildren(node?: Node): Node[] {
    if (!this.org) return [];
    if (!node) {
      if (this.loading && !this.files.length) return [new Node(new vscode.TreeItem('Loading the org…'))];
      return TYPES.map(([prefix, label, icon]) => {
        const files = this.files.filter(f => f.name.startsWith(prefix));
        const count = prefix === 'lwc/' || prefix === 'aura/' ? new Set(files.map(f => f.component)).size : files.length;
        const item = new vscode.TreeItem(label, count ? vscode.TreeItemCollapsibleState.Collapsed : vscode.TreeItemCollapsibleState.None);
        item.description = String(count); item.iconPath = new vscode.ThemeIcon(icon); item.contextValue = 'type';
        return new Node(item, prefix);
      });
    }
    const prefix = node.key!;
    if (prefix === 'lwc/' || prefix === 'aura/') {
      const bundles = [...new Set(this.files.filter(f => f.name.startsWith(prefix)).map(f => f.component))].sort();
      return bundles.map(name => {
        const item = new vscode.TreeItem(name, vscode.TreeItemCollapsibleState.Collapsed);
        item.iconPath = new vscode.ThemeIcon('package'); item.contextValue = 'bundle';
        return new Node(item, `${prefix}${name}/`);
      });
    }
    // Files directly under this type (classes/X.cls) or bundle (lwc/card/card.js).
    return this.files.filter(f => f.name.startsWith(prefix) && !f.name.slice(prefix.length).includes('/'))
      .map(f => {
        const item = new vscode.TreeItem(this.uri(f));
        item.label = f.name.split('/').at(-1);
        item.command = { command: 'vscode.open', title: 'Open', arguments: [this.uri(f)] };
        item.contextValue = 'file';
        return new Node(item);
      });
  }

  /* ---------- Files: reading from memory, saving to the org ---------- */
  watch(): vscode.Disposable { return new vscode.Disposable(() => {}); }
  stat(uri: vscode.Uri): vscode.FileStat {
    const file = this.fileFor(uri);
    if (file) return { type: vscode.FileType.File, ctime: 0, mtime: Date.now(), size: Buffer.byteLength(file.body) };
    if (uri.scheme === SCHEME && this.org && uri.path.split('/')[1] === this.org.orgId) return { type: vscode.FileType.Directory, ctime: 0, mtime: 0, size: 0 };
    throw vscode.FileSystemError.FileNotFound(uri);
  }
  readDirectory(): [string, vscode.FileType][] { return []; }
  createDirectory(): void { throw vscode.FileSystemError.NoPermissions('Create components from the AI panel or the browser extension.'); }
  readFile(uri: vscode.Uri): Uint8Array {
    const file = this.fileFor(uri);
    if (!file) throw vscode.FileSystemError.FileNotFound(uri);
    return Buffer.from(file.body, 'utf8');
  }
  async writeFile(uri: vscode.Uri, content: Uint8Array): Promise<void> {
    const file = this.fileFor(uri);
    if (!file || !this.org) throw vscode.FileSystemError.FileNotFound(uri);
    const body = Buffer.from(content).toString('utf8');
    this.problems.delete(uri);
    const org = this.org;
    await vscode.window.withProgress({ location: vscode.ProgressLocation.Window, title: `Saving ${file.name.split('/').at(-1)} to ${org.orgName}` }, async progress => {
      if (savesInPlace(file)) {
        try { await saveInPlace(org, file, body); }
        catch (error) { this.reportError(uri, error); throw vscode.FileSystemError.Unavailable(`Salesforce rejected the save: ${(error as Error).message}`); }
      } else {
        const result = await deployApex(org, file, body, message => progress.report({ message })).catch(error => { this.reportError(uri, error); throw error; });
        if (!result.success) {
          const diagnostics = result.problems.map(p => new vscode.Diagnostic(new vscode.Range(Math.max(0, p.line - 1), Math.max(0, p.column - 1), Math.max(0, p.line - 1), 1000), p.message, vscode.DiagnosticSeverity.Error));
          for (const failure of result.testFailures) diagnostics.push(new vscode.Diagnostic(new vscode.Range(0, 0, 0, 0), `Apex test: ${failure}`, vscode.DiagnosticSeverity.Error));
          if (!diagnostics.length) diagnostics.push(new vscode.Diagnostic(new vscode.Range(0, 0, 0, 0), result.message || 'The deployment failed.', vscode.DiagnosticSeverity.Error));
          diagnostics.forEach(d => (d.source = 'Salesforce'));
          this.problems.set(uri, diagnostics);
          throw vscode.FileSystemError.Unavailable(`Salesforce rejected the save: ${diagnostics[0].message}`);
        }
      }
    });
    file.body = body;
    this.fileEvents.fire([{ type: vscode.FileChangeType.Changed, uri }]);
    this.changed.fire();
    void vscode.window.setStatusBarMessage(`$(check) Saved ${file.name.split('/').at(-1)} to ${org.orgName}`, 4000);
  }
  private reportError(uri: vscode.Uri, error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    const line = Number(message.match(/\((\d+):(\d+)\)|line (\d+)/i)?.slice(1).find(Boolean) ?? 1);
    const diagnostic = new vscode.Diagnostic(new vscode.Range(Math.max(0, line - 1), 0, Math.max(0, line - 1), 1000), message, vscode.DiagnosticSeverity.Error);
    diagnostic.source = 'Salesforce';
    this.problems.set(uri, [diagnostic]);
    if (error instanceof SessionExpired) { this.org = undefined; this.render(); }
  }
  delete(): void { throw vscode.FileSystemError.NoPermissions('Delete components in Salesforce Studio in the browser.'); }
  rename(): void { throw vscode.FileSystemError.NoPermissions('Renaming is not supported.'); }

  /** Creates a new Apex class or trigger in the org (from an AI answer), then opens it. */
  async createApex(name: string, kind: 'class' | 'trigger', code: string): Promise<vscode.Uri | undefined> {
    if (!this.org) return undefined;
    const fileName = kind === 'trigger' ? `triggers/${name}.trigger` : `classes/${name}.cls`;
    if (this.files.some(f => f.name === fileName)) {
      const choice = await vscode.window.showWarningMessage(`${name} already exists in ${this.org.orgName}. Replace it?`, { modal: true }, 'Replace');
      if (choice !== 'Replace') return undefined;
    } else if (this.org.environment === 'Production') {
      const choice = await vscode.window.showWarningMessage(`Create ${name} in the production org ${this.org.orgName}? Salesforce will run your Apex tests.`, { modal: true }, 'Create');
      if (choice !== 'Create') return undefined;
    }
    const file: OrgFile = { name: fileName, component: name, metadataType: kind === 'trigger' ? 'ApexTrigger' : 'ApexClass', body: code, toolingId: '', language: 'apex', apiVersion: this.org.version, status: 'Active' };
    const org = this.org;
    const result = await vscode.window.withProgress({ location: vscode.ProgressLocation.Notification, title: `Creating ${name} in ${org.orgName}…` }, progress => deployApex(org, file, code, message => progress.report({ message })));
    if (!result.success) { void vscode.window.showErrorMessage(`Salesforce rejected ${name}: ${[...result.problems.map(p => `line ${p.line}: ${p.message}`), ...result.testFailures, result.message].filter(Boolean)[0]}`); return undefined; }
    await this.refresh();
    const created = this.files.find(f => f.name === fileName);
    return created ? this.uri(created) : undefined;
  }
}

class Node { constructor(readonly item: vscode.TreeItem, readonly key?: string) {} }
