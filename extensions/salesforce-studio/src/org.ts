import { strToU8, zipSync } from 'fflate';
// Talking to one Salesforce org with a session: the one Salesforce Studio in the browser already uses (sent with
// "Open in VS Code"), or one from the Salesforce CLI. Same approach as the browser extension: parallel Tooling API
// queries load every component at once; LWC, Aura and Visualforce save in place; Apex is deployed.

export type Session = { accessToken: string; instanceUrl: string };
export type Org = Session & {
  version: string; orgId: string; orgName: string; environment: 'Sandbox' | 'Developer' | 'Production'; namespace: string | null; edition: string;
};
export type MetadataType = 'ApexClass' | 'ApexTrigger' | 'LightningComponentBundle' | 'AuraDefinitionBundle' | 'ApexPage' | 'ApexComponent';
/** One editable file in the org, named like the Metadata API: classes/X.cls, lwc/card/card.js. */
export type OrgFile = {
  name: string; component: string; metadataType: MetadataType; body: string; toolingId: string;
  language: string; apiVersion?: string; status?: string;
};
export class SessionExpired extends Error {}

/** Only HTTPS Salesforce API hosts: the session is never sent anywhere else. */
export function instanceOrigin(value: string): string {
  const url = new URL(value);
  if (url.protocol !== 'https:' || !/\.(salesforce|force|salesforce-setup)\.com$/i.test(url.hostname) || url.username || url.password || url.port)
    throw new Error('Use a Salesforce HTTPS address, such as https://yourdomain.my.salesforce.com.');
  // Lightning and Setup addresses carry the same My Domain; the API lives on .my.salesforce.com.
  const host = url.hostname
    .replace(/\.lightning\.force\.com$/i, '.my.salesforce.com')
    .replace(/\.my\.salesforce-setup\.com$/i, '.my.salesforce.com');
  return `https://${host}`;
}

export async function salesforceJson<T>(session: Session, path: string, init: { method?: 'GET' | 'PATCH' | 'POST'; body?: unknown } = {}): Promise<T> {
  if (!path.startsWith('/services/data/')) throw new Error('Invalid Salesforce API path.');
  const response = await fetch(instanceOrigin(session.instanceUrl) + path, {
    method: init.method || 'GET',
    headers: { Authorization: `Bearer ${session.accessToken}`, ...(init.body === undefined ? {} : { 'Content-Type': 'application/json' }) },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    signal: AbortSignal.timeout(60_000),
  });
  if (response.status === 204) return undefined as T;
  const data = await response.json().catch(() => null) as unknown;
  if (!response.ok) {
    if (response.status === 401) throw new SessionExpired('The Salesforce session has expired. Click "Open in VS Code" in Salesforce Studio again, or reconnect the org.');
    const list = Array.isArray(data) ? data as { message?: string }[] : [data as { message?: string } | null];
    throw new Error(list.map(e => e?.message).filter(Boolean).join('\n') || `Salesforce returned ${response.status}.`);
  }
  return data as T;
}

export async function describeOrg(session: Session): Promise<Org> {
  const instanceUrl = instanceOrigin(session.instanceUrl);
  const versions = await salesforceJson<{ version: string }[]>({ ...session, instanceUrl }, '/services/data/');
  const version = versions.at(-1)?.version;
  if (!version || !/^\d+\.0$/.test(version)) throw new Error('Salesforce returned no supported API version.');
  const soql = 'SELECT Id, Name, IsSandbox, OrganizationType, NamespacePrefix FROM Organization LIMIT 1';
  const data = await salesforceJson<{ records: { Id: string; Name: string; IsSandbox: boolean; OrganizationType: string; NamespacePrefix?: string | null }[] }>(
    { ...session, instanceUrl }, `/services/data/v${version}/query?q=${encodeURIComponent(soql)}`);
  const org = data.records?.[0];
  if (!org || typeof org.IsSandbox !== 'boolean') throw new Error('Could not read the org. API access is required.');
  const environment = org.IsSandbox ? 'Sandbox' : /developer/i.test(org.OrganizationType) ? 'Developer' : 'Production';
  return { accessToken: session.accessToken, instanceUrl, version, orgId: org.Id, orgName: org.Name, environment, namespace: org.NamespacePrefix || null, edition: org.OrganizationType || '' };
}

/* ---------- Loading ---------- */
type Page<T> = { records: T[]; done: boolean; nextRecordsUrl?: string };
async function tooling<T>(org: Org, soql: string): Promise<T[]> {
  let path = `/services/data/v${org.version}/tooling/query?q=${encodeURIComponent(soql)}`;
  const records: T[] = [];
  for (;;) {
    const page = await salesforceJson<Page<T>>(org, path);
    records.push(...(page.records || []));
    if (page.done !== false || !page.nextRecordsUrl) return records;
    path = page.nextRecordsUrl;
  }
}
/** Only the org's own code: no namespace, or the org's own namespace. */
function ownScope(org: Org, field = 'NamespacePrefix'): string {
  if (org.namespace && !/^[a-zA-Z]\w{0,14}$/.test(org.namespace)) throw new Error('Unsupported org namespace.');
  return org.namespace ? `(${field} = null OR ${field} = '${org.namespace}')` : `${field} = null`;
}
const AURA_SUFFIX: Record<string, string> = {
  COMPONENT: '.cmp', APPLICATION: '.app', EVENT: '.evt', INTERFACE: '.intf', TOKENS: '.tokens', CONTROLLER: 'Controller.js',
  HELPER: 'Helper.js', RENDERER: 'Renderer.js', STYLE: '.css', DOCUMENTATION: '.auradoc', DESIGN: '.design', SVG: '.svg',
};
export function languageOf(name: string): string {
  const ext = name.split('.').at(-1);
  return ext === 'cls' || ext === 'trigger' ? 'apex' : ext === 'js' ? 'javascript' : ext === 'css' ? 'css'
    : ext === 'html' || ext === 'page' || ext === 'component' ? 'html' : ext === 'json' ? 'json' : ext === 'svg' ? 'xml' : 'xml';
}
const chunks = <T>(items: T[], size: number) => Array.from({ length: Math.ceil(items.length / size) }, (_, i) => items.slice(i * size, i * size + size));
const ids = (list: string[]) => list.map(id => `'${id.replace(/[^a-zA-Z0-9]/g, '')}'`).join(',');
const version = (value: unknown) => typeof value === 'number' ? value.toFixed(1) : typeof value === 'string' ? value : undefined;
type Named = { Id: string; Name: string };

/** Every editable file in the org, loaded in parallel. A type that fails is reported, not fatal. */
export async function loadOrg(org: Org): Promise<{ files: OrgFile[]; warnings: string[] }> {
  const file = (name: string, component: string, metadataType: MetadataType, body: string | null, toolingId: string, extra: Partial<OrgFile> = {}): OrgFile =>
    ({ name, component, metadataType, body: body ?? '', toolingId, language: languageOf(name), ...extra });
  const loaders: [string, () => Promise<OrgFile[]>][] = [
    ['Apex classes', async () => (await tooling<Named & { Body: string; ApiVersion: number; Status: string }>(org, `SELECT Id, Name, Body, ApiVersion, Status FROM ApexClass WHERE ${ownScope(org)} ORDER BY Name`))
      .map(r => file(`classes/${r.Name}.cls`, r.Name, 'ApexClass', r.Body, r.Id, { apiVersion: version(r.ApiVersion), status: r.Status }))],
    ['Apex triggers', async () => (await tooling<Named & { Body: string; ApiVersion: number; Status: string }>(org, `SELECT Id, Name, Body, ApiVersion, Status FROM ApexTrigger WHERE ${ownScope(org)} ORDER BY Name`))
      .map(r => file(`triggers/${r.Name}.trigger`, r.Name, 'ApexTrigger', r.Body, r.Id, { apiVersion: version(r.ApiVersion), status: r.Status }))],
    ['Visualforce pages', async () => (await tooling<Named & { Markup: string }>(org, `SELECT Id, Name, Markup FROM ApexPage WHERE ${ownScope(org)} ORDER BY Name`))
      .map(r => file(`pages/${r.Name}.page`, r.Name, 'ApexPage', r.Markup, r.Id))],
    ['Visualforce components', async () => (await tooling<Named & { Markup: string }>(org, `SELECT Id, Name, Markup FROM ApexComponent WHERE ${ownScope(org)} ORDER BY Name`))
      .map(r => file(`components/${r.Name}.component`, r.Name, 'ApexComponent', r.Markup, r.Id))],
    ['Lightning web components', async () => {
      const bundles = await tooling<{ Id: string; DeveloperName: string }>(org, `SELECT Id, DeveloperName FROM LightningComponentBundle WHERE ${ownScope(org)}`);
      const names = new Map(bundles.map(b => [b.Id, b.DeveloperName]));
      const pages = await Promise.all(chunks([...names.keys()], 150).map(list => tooling<{ Id: string; LightningComponentBundleId: string; FilePath: string; Source: string }>(org,
        `SELECT Id, LightningComponentBundleId, FilePath, Source FROM LightningComponentResource WHERE LightningComponentBundleId IN (${ids(list)})`)));
      return pages.flat().flatMap(r => {
        const bundle = names.get(r.LightningComponentBundleId);
        if (!bundle) return [];
        const name = /^lwc\//.test(r.FilePath) ? r.FilePath : `lwc/${bundle}/${r.FilePath.split('/').at(-1)}`;
        return [file(name, bundle, 'LightningComponentBundle', r.Source, r.Id)];
      });
    }],
    ['Aura components', async () => {
      const bundles = await tooling<{ Id: string; DeveloperName: string }>(org, `SELECT Id, DeveloperName FROM AuraDefinitionBundle WHERE ${ownScope(org)}`);
      const names = new Map(bundles.map(b => [b.Id, b.DeveloperName]));
      const pages = await Promise.all(chunks([...names.keys()], 150).map(list => tooling<{ Id: string; AuraDefinitionBundleId: string; DefType: string; Source: string }>(org,
        `SELECT Id, AuraDefinitionBundleId, DefType, Source FROM AuraDefinition WHERE AuraDefinitionBundleId IN (${ids(list)})`)));
      return pages.flat().flatMap(r => {
        const bundle = names.get(r.AuraDefinitionBundleId), suffix = AURA_SUFFIX[r.DefType];
        return bundle && suffix ? [file(`aura/${bundle}/${bundle}${suffix}`, bundle, 'AuraDefinitionBundle', r.Source, r.Id)] : [];
      });
    }],
  ];
  const results = await Promise.allSettled(loaders.map(([, load]) => load()));
  const files: OrgFile[] = [], warnings: string[] = [];
  results.forEach((result, i) => {
    if (result.status === 'fulfilled') files.push(...result.value);
    else warnings.push(`${loaders[i][0]} could not be loaded: ${result.reason instanceof Error ? result.reason.message : String(result.reason)}`);
  });
  if (!files.length && warnings.length === loaders.length) throw results.find(r => r.status === 'rejected')!.reason;
  return { files: files.sort((a, b) => a.name.localeCompare(b.name)), warnings };
}

/* ---------- Saving ---------- */
const IN_PLACE: Partial<Record<MetadataType, [object: string, field: string]>> = {
  LightningComponentBundle: ['LightningComponentResource', 'Source'], AuraDefinitionBundle: ['AuraDefinition', 'Source'],
  ApexPage: ['ApexPage', 'Markup'], ApexComponent: ['ApexComponent', 'Markup'],
};
export const savesInPlace = (file: OrgFile) => Boolean(IN_PLACE[file.metadataType]);

/** LWC, Aura and Visualforce: one Tooling API update, about a second. Salesforce compiles it and reports errors. */
export async function saveInPlace(org: Org, file: OrgFile, body: string): Promise<void> {
  const [object, field] = IN_PLACE[file.metadataType]!;
  await salesforceJson(org, `/services/data/v${org.version}/tooling/sobjects/${object}/${encodeURIComponent(file.toolingId)}`, { method: 'PATCH', body: { [field]: body } });
}

/* Apex is deployed with the Metadata API (SOAP). The answers are small and regular, so a few regular expressions
   read them; no XML library is needed in VS Code. */
export const xmlEscape = (value: string) => value.replace(/[<>&"']/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' }[c]!));
const unescape = (value: string) => value.replace(/&(lt|gt|amp|quot|apos|#\d+);/g, (_, e: string) =>
  ({ lt: '<', gt: '>', amp: '&', quot: '"', apos: "'" } as Record<string, string>)[e] ?? String.fromCharCode(Number(e.slice(1))));
/** Every <name>…</name> in the XML, with or without a namespace prefix. */
export function tags(xml: string, name: string): string[] {
  return [...xml.matchAll(new RegExp(`<(?:\\w+:)?${name}(?:\\s[^>]*)?>([\\s\\S]*?)</(?:\\w+:)?${name}>`, 'g'))].map(m => m[1]);
}
export const tag = (xml: string, name: string) => unescape(tags(xml, name)[0] ?? '');
const META_NS = 'http://soap.sforce.com/2006/04/metadata';

async function soap(org: Org, operation: string, body: string): Promise<string> {
  const envelope = `<?xml version="1.0" encoding="UTF-8"?><s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/" xmlns:m="${META_NS}"><s:Header><m:SessionHeader><m:sessionId>${xmlEscape(org.accessToken)}</m:sessionId></m:SessionHeader></s:Header><s:Body><m:${operation}>${body}</m:${operation}></s:Body></s:Envelope>`;
  const response = await fetch(`${instanceOrigin(org.instanceUrl)}/services/Soap/m/${org.version}`, {
    method: 'POST', headers: { 'Content-Type': 'text/xml; charset=UTF-8', SOAPAction: operation }, body: envelope, signal: AbortSignal.timeout(60_000),
  });
  const xml = await response.text();
  const fault = tag(xml, 'faultstring');
  if (fault) throw /INVALID_SESSION_ID/.test(xml) ? new SessionExpired('The Salesforce session has expired. Click "Open in VS Code" in Salesforce Studio again.') : new Error(fault);
  if (!response.ok) throw new Error(`Salesforce returned HTTP ${response.status}.`);
  return xml;
}

export type DeployProblem = { file: string; line: number; column: number; message: string };
export type DeployOutcome = { success: boolean; problems: DeployProblem[]; testFailures: string[]; message: string };

/** The deploy package for one Apex class or trigger: package.xml, the source and its -meta.xml. */
export function apexZip(org: Org, file: OrgFile, body: string): Uint8Array {
  const type = file.metadataType === 'ApexClass' ? 'ApexClass' : 'ApexTrigger';
  const pkg = `<?xml version="1.0" encoding="UTF-8"?><Package xmlns="${META_NS}"><types><members>${xmlEscape(file.component)}</members><name>${type}</name></types><version>${org.version}</version></Package>`;
  const meta = `<?xml version="1.0" encoding="UTF-8"?>\n<${type} xmlns="${META_NS}">\n    <apiVersion>${xmlEscape(file.apiVersion || org.version)}</apiVersion>\n    <status>${xmlEscape(file.status || 'Active')}</status>\n</${type}>\n`;
  return zipSync({ 'package.xml': strToU8(pkg), [file.name]: strToU8(body), [`${file.name}-meta.xml`]: strToU8(meta) }, { level: 6 });
}

export function parseDeploy(xml: string): DeployOutcome & { done: boolean } {
  const problems = tags(xml, 'componentFailures').map(block => ({
    file: tag(block, 'fileName') || tag(block, 'fullName'), line: Number(tag(block, 'lineNumber')) || 1,
    column: Number(tag(block, 'columnNumber')) || 1, message: tag(block, 'problem'),
  }));
  const testFailures = tags(xml, 'failures').map(block => `${tag(block, 'name')}.${tag(block, 'methodName')}: ${tag(block, 'message')}`)
    .concat(tags(xml, 'codeCoverageWarnings').map(block => `${tag(block, 'name')}: ${tag(block, 'message')}`.replace(/^: /, '')));
  return { done: tag(xml, 'done') === 'true', success: tag(xml, 'success') === 'true', problems, testFailures, message: tag(xml, 'errorMessage') };
}

/** Deploys one Apex class or trigger and waits for the result. Production runs the org's local tests, as Salesforce requires. */
export async function deployApex(org: Org, file: OrgFile, body: string, progress: (message: string) => void): Promise<DeployOutcome> {
  const zip = Buffer.from(apexZip(org, file, body)).toString('base64');
  const level = org.environment === 'Production' ? '' : '<testLevel>NoTestRun</testLevel>';
  const started = await soap(org, 'deploy', `<m:zipFile>${zip}</m:zipFile><m:deployOptions><m:checkOnly>false</m:checkOnly><m:rollbackOnError>true</m:rollbackOnError><m:singlePackage>true</m:singlePackage>${level.replace(/<(\/?)testLevel>/g, '<$1m:testLevel>')}</m:deployOptions>`);
  const id = tag(started, 'id');
  if (!id) throw new Error('Salesforce did not start the deployment.');
  const deadline = Date.now() + 10 * 60_000;
  while (Date.now() < deadline) {
    await new Promise(resolve => setTimeout(resolve, 1500));
    const xml = await soap(org, 'checkDeployStatus', `<m:asyncProcessId>${xmlEscape(id)}</m:asyncProcessId><m:includeDetails>true</m:includeDetails>`);
    const result = parseDeploy(xml);
    if (result.done) return result;
    const tests = tag(xml, 'numberTestsTotal');
    progress(Number(tests) > 0 ? `Running Apex tests ${tag(xml, 'numberTestsCompleted')}/${tests}…` : `Deploying ${file.component}…`);
  }
  throw new Error(`The deployment is still running. Check Setup → Deployment Status (ID ${id}).`);
}
