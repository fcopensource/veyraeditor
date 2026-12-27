import { test } from 'node:test';
import assert from 'node:assert/strict';
import { metadataName, toSourceFile } from '../out/sourceFiles.js';
import { orgMap, relatedFiles } from '../out/context.js';
import { apexName, withContext, fitHistory } from '../out/ai.js';

test('names files like the Metadata API, in SFDX and Metadata API layouts', () => {
  assert.deepEqual(metadataName('/p/force-app/main/default/classes/AccountService.cls'), { name: 'classes/AccountService.cls', component: 'classes/AccountService.cls' });
  assert.deepEqual(metadataName('/p/force-app/main/default/lwc/topAccounts/topAccounts.js'), { name: 'lwc/topAccounts/topAccounts.js', component: 'lwc/topAccounts' });
  assert.deepEqual(metadataName('C:\\p\\src\\triggers\\T.trigger'), { name: 'triggers/T.trigger', component: 'triggers/T.trigger' });
  assert.equal(metadataName('/p/README.md'), null);
});

test('skips companion -meta.xml files but keeps message channels', () => {
  assert.equal(toSourceFile('/p/classes/A.cls-meta.xml', '<x/>'), null);
  assert.equal(toSourceFile('/p/messageChannels/Ch.messageChannel-meta.xml', '<x/>').language, 'xml');
  assert.equal(toSourceFile('/p/classes/A.cls', 'class A {}').language, 'apex');
});

test('builds the project map and finds related files', () => {
  const files = [
    toSourceFile('/p/classes/AccountService.cls', 'public with sharing class AccountService {\n  @AuraEnabled(cacheable=true)\n  public static List<Account> getTop(Integer max) { return null; }\n}'),
    toSourceFile('/p/classes/Mailer.cls', 'public class Mailer { public static void send(Id i) { } }'),
    toSourceFile('/p/lwc/top/top.js', "import getTop from '@salesforce/apex/AccountService.getTop';\nexport default class Top { @api max; }"),
  ];
  const map = orgMap(files);
  assert.match(map, /Apex class AccountService: getTop\(Integer max\)/);
  assert.match(map, /LWC c-top · @api max · calls AccountService.getTop/);
  assert.deepEqual(relatedFiles('why empty?', files, files[2]).map(f => f.name), ['classes/AccountService.cls']);
  assert.deepEqual(relatedFiles('How does Mailer work?', files, undefined).map(f => f.name), ['classes/Mailer.cls']);
});

test('finds the class or trigger name to create a file', () => {
  assert.deepEqual(apexName('@IsTest\nprivate class AccountServiceTest {\n}'), { name: 'AccountServiceTest', kind: 'class' });
  assert.deepEqual(apexName('public with sharing class Foo {}'), { name: 'Foo', kind: 'class' });
  assert.deepEqual(apexName('trigger AccTrigger on Account (before insert) {}'), { name: 'AccTrigger', kind: 'trigger' });
  assert.equal(apexName('SELECT Id FROM Account'), null);
});

test('sends the question with the project and keeps history within limits', () => {
  const text = withContext('Q', { org: { name: 'acme', map: 'Apex class A', related: [{ name: 'classes/A.cls', language: 'apex', code: 'class A {}' }] } });
  assert.match(text, /Project "acme"/);
  assert.match(text, /File: classes\/A.cls\n```apex\nclass A \{\}\n```/);
  const h = [{ role: 'user', content: 'a'.repeat(100) }, { role: 'assistant', content: 'b'.repeat(100) }, { role: 'user', content: 'c'.repeat(100) }];
  assert.deepEqual(fitHistory(h, 150).map(m => m.content[0]), ['c']);
});
