// Salesforce Studio steps: a simulated org answers the same API calls a real one does.
const assert = require('node:assert/strict');
const vscode = require('vscode');
const step = name => console.log(`[suite] ${name}`);

function fakeOrg() {
  const calls = [];
  const source = {
    cls: { Id: '01p1', Name: 'AccountService', Body: 'public with sharing class AccountService {\n    public static Integer one() { return 1; }\n}\n', ApiVersion: 65, Status: 'Active' },
    trg: { Id: '01q1', Name: 'AccountTrigger', Body: 'trigger AccountTrigger on Account (before insert) {}\n', ApiVersion: 65, Status: 'Active' },
    js: { Id: '0Rd1', LightningComponentBundleId: '0Rb1', FilePath: 'lwc/card/card.js', Source: "import { LightningElement } from 'lwc';\nexport default class Card extends LightningElement {}\n" },
    html: { Id: '0Rd2', LightningComponentBundleId: '0Rb1', FilePath: 'lwc/card/card.html', Source: '<template>Hi</template>\n' },
  };
  let failNextDeploy = false;
  const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
  const xml = body => new Response(`<?xml version="1.0"?><soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"><soapenv:Body>${body}</soapenv:Body></soapenv:Envelope>`, { status: 200 });
  const fetch = async (url, init = {}) => {
    url = String(url); calls.push({ url, method: init.method || 'GET', body: init.body, auth: init.headers?.Authorization });
    assert.ok(url.startsWith('https://acme.my.salesforce.com/'), `only the org's own address is called: ${url}`);
    if (url.endsWith('/services/data/')) return json([{ version: '64.0' }, { version: '65.0' }]);
    if (url.includes('/query?q=') && !url.includes('/tooling/')) return json({ done: true, records: [{ Id: '00D1', Name: 'Acme Corp', IsSandbox: true, OrganizationType: 'Enterprise Edition', NamespacePrefix: null }] });
    if (url.includes('/tooling/query?q=')) {
      const q = decodeURIComponent(url.split('?q=')[1]);
      const records = q.includes('FROM ApexClass') ? [source.cls] : q.includes('FROM ApexTrigger') ? [source.trg]
        : q.includes('FROM LightningComponentBundle') ? [{ Id: '0Rb1', DeveloperName: 'card' }] : q.includes('FROM LightningComponentResource') ? [source.js, source.html] : [];
      return json({ done: true, records });
    }
    if (init.method === 'PATCH' && url.includes('/tooling/sobjects/LightningComponentResource/0Rd2')) { source.html.Source = JSON.parse(init.body).Source; return new Response(null, { status: 204 }); }
    if (url.includes('/services/Soap/m/65.0')) {
      if (init.headers.SOAPAction === 'deploy') {
        assert.match(init.body, /<m:sessionId>SID-123<\/m:sessionId>/);
        assert.match(init.body, /<m:testLevel>NoTestRun<\/m:testLevel>/, 'a sandbox deploys without running tests');
        return xml('<deployResponse><result><done>false</done><id>0Af1</id><state>Queued</state></result></deployResponse>');
      }
      if (init.headers.SOAPAction === 'checkDeployStatus') {
        if (failNextDeploy) { failNextDeploy = false; return xml('<checkDeployStatusResponse><result><done>true</done><success>false</success><status>Failed</status><details><componentFailures><fileName>classes/AccountService.cls</fileName><lineNumber>2</lineNumber><columnNumber>12</columnNumber><problem>Variable does not exist: x</problem></componentFailures></details></result></checkDeployStatusResponse>'); }
        return xml('<checkDeployStatusResponse><result><done>true</done><success>true</success><status>Succeeded</status><numberTestsTotal>0</numberTestsTotal></result></checkDeployStatusResponse>');
      }
    }
    return json([{ message: `unexpected ${url}` }], 400);
  };
  return { fetch, calls, source, failNext: () => { failNextDeploy = true; } };
}

exports.studioSteps = async function studioSteps(studio) {
  const org = fakeOrg();
  const realFetch = globalThis.fetch;
  globalThis.fetch = org.fetch;
  try {
    step('the "Open in VS Code" link asks first, then connects with the same session');
    const realAsk = vscode.window.showInformationMessage;
    let asked = '';
    vscode.window.showInformationMessage = async (message) => { asked = message; return 'Open org'; };
    try {
      await studio.handleUri(vscode.Uri.parse('vscode://flightcoders.salesforce-studio/connect#instance=' + encodeURIComponent('https://acme.lightning.force.com') + '&session=SID-123'));
    } finally { vscode.window.showInformationMessage = realAsk; }
    assert.match(asked, /Open Acme Corp \(Sandbox, acme\.my\.salesforce\.com\)\?/);
    assert.equal(studio.org.orgName, 'Acme Corp');
    assert.equal(studio.org.instanceUrl, 'https://acme.my.salesforce.com', 'Lightning address turned into the API address');
    assert.ok(org.calls.every(c => !c.auth || c.auth === 'Bearer SID-123'), 'the session is sent as a Bearer token');

    step('the explorer lists the org by type with counts');
    const types = studio.getChildren();
    const label = t => `${t.item.label} ${t.item.description}`;
    assert.deepEqual(types.map(label), ['Lightning Web Components 1', 'Aura Components 0', 'Apex Classes 1', 'Apex Triggers 1', 'Visualforce Pages 0', 'Visualforce Components 0']);
    const bundle = studio.getChildren(types[0])[0];
    assert.equal(bundle.item.label, 'card');
    assert.deepEqual(studio.getChildren(bundle).map(n => n.item.label), ['card.html', 'card.js']);

    step('Ctrl+S on an LWC file saves it in place to the org');
    const html = studio.files.find(f => f.name === 'lwc/card/card.html');
    let doc = await vscode.workspace.openTextDocument(studio.uri(html));
    let editor = await vscode.window.showTextDocument(doc);
    await editor.edit(e => e.replace(new vscode.Range(0, 0, doc.lineCount, 0), '<template>Hello org</template>\n'));
    assert.ok(await doc.save(), 'saved');
    assert.equal(org.source.html.Source, '<template>Hello org</template>\n');

    step('Ctrl+S on Apex deploys it; a compile error shows on the right line');
    const cls = studio.files.find(f => f.name === 'classes/AccountService.cls');
    doc = await vscode.workspace.openTextDocument(studio.uri(cls));
    editor = await vscode.window.showTextDocument(doc);
    await editor.edit(e => e.insert(new vscode.Position(1, 0), '    // changed\n'));
    assert.ok(await doc.save(), 'deployed');
    assert.ok(org.calls.some(c => c.url.includes('/Soap/m/65.0')), 'used the Metadata API');
    assert.match(cls.body, /\/\/ changed/);
    org.failNext();
    await editor.edit(e => e.insert(new vscode.Position(1, 0), '    x = 1;\n'));
    const saved = await doc.save().then(ok => ok, () => false);
    assert.equal(saved, false, 'a failed deploy does not count as saved');
    const problems = vscode.languages.getDiagnostics(doc.uri);
    assert.equal(problems.length, 1);
    assert.equal(problems[0].message, 'Variable does not exist: x');
    assert.equal(problems[0].range.start.line, 1);
    await vscode.commands.executeCommand('workbench.action.revertAndCloseActiveEditor');

    step('the AI reads the connected org');
    return org;
  } finally { globalThis.fetch = realFetch; }
};
