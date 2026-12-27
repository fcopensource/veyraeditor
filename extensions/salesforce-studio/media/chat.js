// The Veyra AI side panel. Answers are rendered with DOM nodes and textContent only: no HTML from the AI is
// ever injected. The extension does the work (context, AI calls, edits); this file only shows and sends.
(function () {
  const vscode = acquireVsCodeApi();
  const app = document.getElementById('app');
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

  let state = { fileName: '', project: '', components: 0, wholeProject: true, busy: false };
  let canApply = false;

  // ---------- Layout ----------
  const thread = el('div', 'thread'); thread.setAttribute('aria-live', 'polite');
  const welcome = el('div', 'welcome');
  const composer = el('div', 'composer');
  const toggle = el('label', 'toggle');
  const toggleInput = el('input'); toggleInput.type = 'checkbox';
  const toggleText = el('span', 'toggle-text');
  toggle.append(toggleInput, el('span', 'switch'), toggleText);
  const actions = el('div', 'actions');
  const ACTIONS = [
    ['Explain', 'Explain what this file does, briefly.'],
    ['Fix errors', 'Fix the errors in this file. Return the complete corrected file.'],
    ['Write test class', 'Write an Apex test class for this code with real assertions (Assert class), 200-record bulk data and negative cases. Return the complete test class in one code block.'],
    ['Improve', 'Review this code for bugs, governor limits and security issues, then return the complete improved file.'],
  ];
  for (const [label, prompt] of ACTIONS) { const b = el('button', 'chip', label); b.onclick = () => send(prompt); actions.append(b); }
  const inputWrap = el('div', 'input');
  const input = el('textarea'); input.rows = 3; input.setAttribute('aria-label', 'Ask Veyra AI');
  const sendButton = el('button', 'send', '➤'); sendButton.title = 'Send (Enter)'; sendButton.setAttribute('aria-label', 'Send');
  inputWrap.append(input, sendButton);
  const footnote = el('p', 'footnote');
  const head = el('div', 'head');
  const newChat = el('button', 'ghost', 'New chat'); newChat.onclick = () => { vscode.postMessage({ type: 'newChat' }); };
  head.append(el('span', 'brand', 'Veyra AI'), newChat);
  composer.append(toggle, actions, inputWrap, footnote);
  app.append(head, thread, composer);

  // ---------- Text rendering ----------
  function inline(parent, text) {
    const parts = text.split(/(`[^`\n]+`|\*\*[^*\n]+\*\*|(?<![\w*])\*[^*\s][^*\n]*?\*(?![\w*]))/g);
    for (const part of parts) {
      if (!part) continue;
      if (part.length > 2 && part.startsWith('`') && part.endsWith('`')) parent.append(el('code', '', part.slice(1, -1)));
      else if (part.length > 4 && part.startsWith('**') && part.endsWith('**')) parent.append(el('strong', '', part.slice(2, -2)));
      else if (part.length > 2 && part.startsWith('*') && part.endsWith('*')) parent.append(el('em', '', part.slice(1, -1)));
      else parent.append(document.createTextNode(part));
    }
  }
  function prose(parent, text) {
    for (const block of text.trim().split(/\n{2,}/)) {
      const lines = block.split('\n');
      if (lines.every(l => /^\s*([-*•]|\d+\.)\s+/.test(l))) {
        const list = el(/^\s*\d+\./.test(lines[0]) ? 'ol' : 'ul');
        for (const l of lines) { const li = el('li'); inline(li, l.replace(/^\s*([-*•]|\d+\.)\s+/, '')); list.append(li); }
        parent.append(list); continue;
      }
      const heading = block.match(/^#{1,4}\s+(.*)$/);
      if (heading && lines.length === 1) { const h = el('h4'); inline(h, heading[1]); parent.append(h); continue; }
      const p = el('p');
      lines.forEach((l, i) => { if (i) p.append(el('br')); inline(p, l.replace(/^#{1,4}\s+/, '')); });
      parent.append(p);
    }
  }
  function segments(answer) {
    const out = []; const fence = /```([\w+-]*)[^\n]*\n([\s\S]*?)(?:\n```|$)/g; let last = 0, m;
    while ((m = fence.exec(answer))) {
      if (m.index > last) out.push({ kind: 'text', text: answer.slice(last, m.index) });
      out.push({ kind: 'code', language: m[1] || '', code: m[2] }); last = fence.lastIndex;
      if (!m[0].length) break;
    }
    if (last < answer.length) out.push({ kind: 'text', text: answer.slice(last) });
    return out.filter(s => s.kind === 'code' || s.text.trim());
  }
  const isApex = (code, language) => /^(apex|java)$/i.test(language) && /^\s*(?:@\w+(?:\([^)]*\))?\s+)*(?:(?:public|global|private)\s+)?(?:(?:with|without|inherited)\s+sharing\s+)?(?:(?:abstract|virtual)\s+)?(class|trigger)\s+\w+/im.test(code);

  function codeBlock(language, code) {
    const box = el('div', 'code');
    const bar = el('div', 'code-bar');
    bar.append(el('span', 'lang', language || 'code'));
    const buttons = el('div', 'code-buttons');
    const copy = el('button', 'mini', 'Copy');
    copy.onclick = () => { vscode.postMessage({ type: 'copy', code }); copy.textContent = 'Copied'; setTimeout(() => (copy.textContent = 'Copy'), 1400); };
    buttons.append(copy);
    if (canApply) {
      const insert = el('button', 'mini', 'Insert'); insert.title = 'Insert at the cursor, or replace the selection';
      insert.onclick = () => vscode.postMessage({ type: 'insert', code });
      const apply = el('button', 'mini primary', 'Apply to file'); apply.title = 'Review the change as a diff, then apply it';
      apply.onclick = () => vscode.postMessage({ type: 'apply', code });
      buttons.append(insert, apply);
    }
    if (isApex(code, language)) {
      const create = el('button', 'mini', 'Create file'); create.title = 'Save as a new Apex file with its -meta.xml';
      create.onclick = () => vscode.postMessage({ type: 'createFile', code });
      buttons.append(create);
    }
    bar.append(buttons);
    const pre = el('pre'); pre.append(el('code', '', code));
    box.append(bar, pre);
    return box;
  }

  // ---------- Thread ----------
  let thinking = null;
  function scroll() { thread.scrollTop = thread.scrollHeight; }
  function addUser(text, read) {
    welcome.remove();
    const turn = el('div', 'turn user'); turn.append(el('p', '', text));
    if (read && read.length) {
      const details = el('details', 'read'); const summary = el('summary', '', `Read ${read.length} related file${read.length === 1 ? '' : 's'} from your project`);
      const list = el('ul');
      for (const name of read) { const li = el('li'); const a = el('a', '', name); a.href = '#'; a.onclick = e => { e.preventDefault(); vscode.postMessage({ type: 'openFile', name }); }; li.append(a); list.append(li); }
      details.append(summary, list); turn.append(details);
    }
    thread.append(turn); scroll();
  }
  function addAnswer(text, truncated) {
    const turn = el('div', 'turn assistant');
    for (const s of segments(text)) { if (s.kind === 'code') turn.append(codeBlock(s.language, s.code)); else prose(turn, s.text); }
    if (truncated) turn.append(el('p', 'muted', 'The answer was cut short. Ask "continue" for the rest.'));
    thread.append(turn); scroll();
  }
  function addError(text) { const turn = el('div', 'turn error', text); thread.append(turn); scroll(); }
  function setBusy(busy) {
    state.busy = busy;
    sendButton.textContent = busy ? '■' : '➤';
    sendButton.title = busy ? 'Stop' : 'Send (Enter)';
    sendButton.setAttribute('aria-label', busy ? 'Stop' : 'Send');
    for (const b of actions.querySelectorAll('button')) b.disabled = busy;
    if (busy && !thinking) { thinking = el('div', 'turn assistant thinking'); thinking.append(el('i'), el('i'), el('i'), document.createTextNode(' Veyra AI is writing…')); thread.append(thinking); scroll(); }
    if (!busy && thinking) { thinking.remove(); thinking = null; }
  }

  function renderWelcome() {
    welcome.replaceChildren();
    const projectReady = state.components > 0;
    welcome.append(el('div', 'spark', '✦'), el('h3', '', projectReady ? `Ask anything about ${state.project}` : 'Write Salesforce code with AI'));
    welcome.append(el('p', 'muted', projectReady
      ? `Veyra AI knows all ${state.components} components in this project and reads the related code for each question. Changes are shown as a diff before they touch your files.`
      : 'Open a Salesforce project (sfdx-project.json) and Veyra AI can read all of its Apex, triggers, LWC, Aura and Visualforce.'));
    const examples = el('div', 'examples');
    const list = projectReady
      ? ["Give me an overview of this project's code", 'Which components call Apex, and which classes do they use?', 'Find governor-limit risks in my triggers']
      : ['Write a bulk-safe trigger that sets Account rating from AnnualRevenue', 'Create an LWC that lists contacts for the current account', 'Write a SOQL query for opportunities closing this quarter'];
    for (const text of list) { const b = el('button', 'example', text); b.onclick = () => send(text); examples.append(b); }
    welcome.append(examples);
    if (!thread.querySelector('.turn')) thread.prepend(welcome);
  }

  function renderState() {
    toggleInput.checked = state.wholeProject;
    toggle.hidden = !state.components;
    toggleText.replaceChildren(document.createTextNode('Whole project '), el('small', '', `${state.components} components`));
    actions.hidden = !state.fileName;
    input.placeholder = state.fileName ? `Ask about ${state.fileName}, or ask for new code…` : 'Ask for Apex, LWC, SOQL…';
    footnote.textContent = (state.wholeProject && state.components ? 'Your question, the open file and related project code' : state.fileName ? 'Your question and the open file' : 'Your question')
      + ' are sent to Veyra AI (Claude) when you ask. Nothing is stored.';
    renderWelcome();
  }

  // ---------- Input ----------
  function send(text) {
    if (state.busy) return;
    const question = (text ?? input.value).trim();
    if (!question) return;
    if (text == null) input.value = '';
    vscode.postMessage({ type: 'ask', text: question });
  }
  sendButton.onclick = () => (state.busy ? vscode.postMessage({ type: 'stop' }) : send());
  input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(); } });
  toggleInput.onchange = () => { state.wholeProject = toggleInput.checked; vscode.postMessage({ type: 'wholeProject', value: toggleInput.checked }); renderState(); };

  window.addEventListener('message', ({ data }) => {
    switch (data.type) {
      case 'state': state = { ...state, ...data }; renderState(); setBusy(data.busy); break;
      case 'user': addUser(data.text, data.read); break;
      case 'answer': canApply = data.canApply; addAnswer(data.text, data.truncated); break;
      case 'error': addError(data.text); break;
      case 'busy': setBusy(data.value); break;
      case 'clear': thread.replaceChildren(); renderWelcome(); break;
    }
  });
  renderState();
  vscode.postMessage({ type: 'ready' });
})();
