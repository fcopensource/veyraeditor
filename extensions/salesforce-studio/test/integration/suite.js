// Runs inside VS Code with the SFDX project made by run.mjs. The last step asks the live Veyra AI service.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vscode = require('vscode');
const { askAi, withContext } = require('../../out/ai.js');
const { studioSteps } = require('./studio.js');
const step = name => console.log(`[suite] ${name}`);

exports.run = async function run() {
  try { await steps(); console.log('[suite] all steps passed'); }
  catch (error) { console.error('[suite] FAILED:', error); throw error; }
};

async function steps() {
  const root = vscode.workspace.workspaceFolders[0].uri.fsPath;
  const d = path.join(root, 'force-app', 'main', 'default');
  const ext = vscode.extensions.getExtension('flightcoders.salesforce-studio');
  assert.ok(ext, 'extension is installed');
  const { chat, studio } = await ext.activate();

  step('commands and the panel are registered');
  const commands = await vscode.commands.getCommands(true);
  for (const id of ['veyraSalesforce.open', 'veyraSalesforce.explain', 'veyraSalesforce.fix', 'veyraSalesforce.writeTest', 'veyraSalesforce.improve', 'veyraSalesforce.overview'])
    assert.ok(commands.includes(id), id);
  await vscode.commands.executeCommand('veyraSalesforce.open');

  step('reads the whole project and the files related to the open LWC');
  const lwc = await vscode.window.showTextDocument(vscode.Uri.file(path.join(d, 'lwc', 'topAccounts', 'topAccounts.js')));
  const ctx = await chat.contextFor('Why is the list empty?');
  assert.equal(ctx.open.fileName, 'lwc/topAccounts/topAccounts.js');
  assert.match(ctx.org.map, /Apex class AccountService: getTopAccounts\(Integer max\)/);
  assert.match(ctx.org.map, /Trigger OpportunityTrigger on Opportunity \(after update\)/);
  assert.match(ctx.org.map, /LWC c-top-accounts · @api max · calls AccountService.getTopAccounts/);
  const related = ctx.org.related.map(f => f.name);
  assert.ok(related.includes('lwc/topAccounts/topAccounts.html'), 'same bundle');
  assert.ok(related.includes('classes/AccountService.cls'), 'Apex it calls');
  assert.ok(!related.includes('classes/InvoiceMailer.cls'), 'unrelated class left out');
  assert.ok(!related.some(n => n.endsWith('-meta.xml')), 'no meta files');
  void lwc;

  step('offers Fix with Veyra AI on an error in an Apex file');
  const trigger = await vscode.window.showTextDocument(vscode.Uri.file(path.join(d, 'triggers', 'OpportunityTrigger.trigger')));
  const diagnostics = vscode.languages.createDiagnosticCollection('test');
  const range = new vscode.Range(2, 8, 2, 70);
  diagnostics.set(trigger.document.uri, [new vscode.Diagnostic(range, 'SOQL inside a loop', vscode.DiagnosticSeverity.Error)]);
  const actions = await vscode.commands.executeCommand('vscode.executeCodeActionProvider', trigger.document.uri, range);
  assert.ok(actions.some(a => a.title === 'Fix with Veyra AI'), `actions: ${actions.map(a => a.title)}`);
  const withError = await chat.contextFor('fix');
  assert.ok(withError.open.problems.some(p => p.includes('line 3: SOQL inside a loop')), 'errors are sent');
  diagnostics.dispose();

  step('creates an Apex class and its -meta.xml with the project API version');
  await vscode.window.showTextDocument(vscode.Uri.file(path.join(d, 'classes', 'AccountService.cls')));
  await chat.createFile('@IsTest\nprivate class AccountServiceTest {\n    @IsTest static void works() { Assert.isTrue(true); }\n}');
  const created = path.join(d, 'classes', 'AccountServiceTest.cls');
  assert.ok(fs.existsSync(created), 'class written next to the other classes');
  assert.match(fs.readFileSync(created + '-meta.xml', 'utf8'), /<apiVersion>65\.0<\/apiVersion>/);
  assert.equal(path.basename(vscode.window.activeTextEditor.document.uri.fsPath), 'AccountServiceTest.cls');

  await studioSteps(studio);
  const orgCtx = await chat.contextFor('What does AccountService do?');
  assert.equal(orgCtx.org.name, 'Acme Corp');
  assert.match(orgCtx.org.map, /Apex class AccountService/);
  assert.match(orgCtx.org.map, /LWC c-card/);
  await studio.disconnect();
  assert.equal(studio.org, undefined);

  step('asks the live Veyra AI service with the project context');
  const live = await chat.contextFor('Which LWC calls AccountService? Answer with only the component name.');
  const version = ext.packageJSON.version;
  const { answer } = await askAi([{ role: 'user', content: withContext('Which LWC calls AccountService? Answer with only the component name.', live) }], version);
  console.log('[suite] AI answered:', answer.slice(0, 200).replace(/\n/g, ' '));
  assert.match(answer, /top-?accounts|topAccounts/i);
}
