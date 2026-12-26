// Runs test/integration/suite.js inside VS Code (VSCODE_PATH, or a downloaded copy) with a small SFDX project.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runTests } from '@vscode/test-electron';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const workspace = fs.mkdtempSync(path.join(os.tmpdir(), 'veyra-sf-workspace-'));
const write = (file, text) => { fs.mkdirSync(path.dirname(path.join(workspace, file)), { recursive: true }); fs.writeFileSync(path.join(workspace, file), text); };
const d = 'force-app/main/default';
write('sfdx-project.json', JSON.stringify({ packageDirectories: [{ path: 'force-app', default: true }], sourceApiVersion: '65.0' }, null, 2));
write(`${d}/classes/AccountService.cls`, 'public with sharing class AccountService {\n    @AuraEnabled(cacheable=true)\n    public static List<Account> getTopAccounts(Integer max) {\n        return [SELECT Id, Name FROM Account ORDER BY AnnualRevenue DESC LIMIT :max];\n    }\n}\n');
write(`${d}/classes/AccountService.cls-meta.xml`, '<?xml version="1.0" encoding="UTF-8"?>\n<ApexClass xmlns="http://soap.sforce.com/2006/04/metadata"><apiVersion>65.0</apiVersion><status>Active</status></ApexClass>\n');
write(`${d}/classes/InvoiceMailer.cls`, 'public with sharing class InvoiceMailer {\n    public static void send(Id invoiceId) { }\n}\n');
write(`${d}/triggers/OpportunityTrigger.trigger`, 'trigger OpportunityTrigger on Opportunity (after update) {\n    for (Opportunity o : Trigger.new) {\n        Account a = [SELECT Id FROM Account WHERE Id = :o.AccountId];\n        update a;\n    }\n}\n');
write(`${d}/lwc/topAccounts/topAccounts.js`, "import { LightningElement, api, wire } from 'lwc';\nimport getTopAccounts from '@salesforce/apex/AccountService.getTopAccounts';\nexport default class TopAccounts extends LightningElement {\n    @api max = 5;\n    @wire(getTopAccounts, { max: '$max' }) accounts;\n}\n");
write(`${d}/lwc/topAccounts/topAccounts.html`, '<template><lightning-card title="Top accounts"></lightning-card></template>\n');
write(`${d}/lwc/topAccounts/topAccounts.js-meta.xml`, '<LightningComponentBundle xmlns="http://soap.sforce.com/2006/04/metadata"><apiVersion>65.0</apiVersion><isExposed>true</isExposed></LightningComponentBundle>\n');

const userData = fs.mkdtempSync(path.join(os.tmpdir(), 'veyra-sf-vscode-'));
await runTests({
  vscodeExecutablePath: process.env.VSCODE_PATH || undefined,
  extensionDevelopmentPath: root,
  extensionTestsPath: path.join(root, 'test', 'integration', 'suite.js'),
  launchArgs: [workspace, '--disable-extensions', '--disable-workspace-trust', '--user-data-dir', userData, '--extensions-dir', path.join(userData, 'extensions')],
});
console.log('Integration tests passed.');
