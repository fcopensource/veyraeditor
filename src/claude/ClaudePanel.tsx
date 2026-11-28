import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Channel, invoke } from "@tauri-apps/api/core";
import { openUrl } from "@tauri-apps/plugin-opener";
import { marked } from "marked";
import DOMPurify from "dompurify";
import { ArrowUp, Bot, Check, ChevronDown, ChevronRight, CircleAlert, CircleCheck, Download, FileCode2, FilePen, Globe, History, ListChecks, LoaderCircle, LogIn, Plus, RefreshCw, Search, ShieldAlert, Sparkles, Square, SquareTerminal, X } from "lucide-react";
import { installTool, onToolsChange, refreshTools, signInClaude, signOutClaude, toolState } from "../lsp/tools";
import {
  MODES, apply, ask, contextLabel, decide, describeTool, editLines, emptyChat, interruptMessage, modeMessage, permissionAnswer, promptWithContext,
  todos, toSaved, upsertSaved, userMessage, type Chat, type EditorContext, type Item, type Mode, type Saved,
} from "./protocol";
import "./claude.css";

/** A prompt sent from elsewhere in Veyra (the editor's "Ask Claude" and "Fix with Claude"). */
export type ClaudeRequest = { text: string; context?: EditorContext; send: boolean; nonce: number };

type Props = {
  root: string;
  visible: boolean;
  /** What's selected in the editor now, offered as a chip on the next prompt. */
  context?: EditorContext;
  /** Reads the editor's selection at the moment a prompt is sent (the chip can lag by a moment). */
  currentContext?: () => EditorContext | undefined;
  request: ClaudeRequest | null;
  onClose: () => void;
  /** Opens a workspace-relative file, optionally at a line. */
  onOpenFile: (path: string, line?: number) => void;
  /** Claude changed these files (absolute or relative paths): reload them. */
  onFilesChanged: (paths: string[]) => void;
};

const CHAT_ID = 1;
const MODELS = [{ id: "", label: "Default model" }, { id: "opus", label: "Opus" }, { id: "sonnet", label: "Sonnet" }, { id: "haiku", label: "Haiku" }];
const SUGGESTIONS = ["Explain how this project is organised", "Find bugs in the file I have open", "Write tests for the selected code", "What changed since the last commit?"];
const storageKey = (root: string) => "veyra.claude.chats:" + root;
const prefsKey = "veyra.claude.prefs";

function readSaved(root: string): Saved[] { try { const v = JSON.parse(localStorage.getItem(storageKey(root)) || "[]"); return Array.isArray(v) ? v : []; } catch { return []; } }
function writeSaved(root: string, list: Saved[]) { try { localStorage.setItem(storageKey(root), JSON.stringify(list)); } catch { /* storage full: history is a nicety */ } }
function readPrefs(): { mode: Mode; model: string } { try { const v = JSON.parse(localStorage.getItem(prefsKey) || "{}"); return { mode: MODES.some(m => m.id === v.mode) ? v.mode : "default", model: typeof v.model === "string" ? v.model : "" }; } catch { return { mode: "default", model: "" }; } }

/** A path inside the workspace, relative, or null for anything outside it. */
function relative(path: string, root: string): string | null {
  const p = path.replace(/\\/g, "/"), r = root.replace(/\\/g, "/").replace(/\/$/, "");
  const rel = p.toLowerCase().startsWith(r.toLowerCase() + "/") ? p.slice(r.length + 1) : /^([a-z]:)?\//i.test(p) ? null : p;
  return rel && !rel.split("/").includes("..") ? rel : null;
}

/** Sanitised Markdown with a Copy button on each code block; links open in the browser. */
function Markdown({ text }: { text: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const html = useMemo(() => DOMPurify.sanitize(marked.parse(text, { async: false, gfm: true, breaks: false }) as string), [text]);
  useEffect(() => {
    for (const pre of ref.current?.querySelectorAll("pre") || []) {
      if (pre.querySelector(".claude-copy")) continue;
      const button = document.createElement("button");
      button.className = "claude-copy"; button.type = "button"; button.textContent = "Copy"; button.setAttribute("aria-label", "Copy code");
      button.onclick = () => { void navigator.clipboard.writeText(pre.querySelector("code")?.textContent ?? pre.textContent ?? "").then(() => { button.textContent = "Copied"; setTimeout(() => { button.textContent = "Copy"; }, 1200); }); };
      pre.appendChild(button);
    }
  }, [html]);
  return <div ref={ref} className="claude-md" dangerouslySetInnerHTML={{ __html: html }} onClick={event => {
    const anchor = (event.target as HTMLElement).closest("a"); if (!anchor) return;
    event.preventDefault();
    const href = anchor.getAttribute("href") || "";
    if (/^https?:/i.test(href)) void openUrl(href).catch(() => { });
  }} />;
}

function Diff({ name, input, open }: { name: string; input: Record<string, unknown>; open?: boolean }) {
  const diff = editLines(name, input, 200);
  const [shown, setShown] = useState(!!open);
  if (!diff.lines.length) return null;
  return <div className="claude-diff">
    <button type="button" className="claude-diff-toggle" onClick={() => setShown(v => !v)} aria-expanded={shown}>{shown ? <ChevronDown size={12} /> : <ChevronRight size={12} />}<span className="add">+{diff.added}</span><span className="del">−{diff.removed}</span>{shown ? "Hide changes" : "Show changes"}</button>
    {shown && <pre>{diff.lines.map((l, i) => <div key={i} className={l.sign === "+" ? "add" : l.sign === "-" ? "del" : ""}><i>{l.sign}</i>{l.text || " "}</div>)}{diff.truncated && <div className="more">…</div>}</pre>}
  </div>;
}

const toolIcon = (name: string) => name === "Read" ? FileCode2 : ["Edit", "MultiEdit", "Write", "NotebookEdit"].includes(name) ? FilePen : name === "Bash" ? SquareTerminal : name === "Grep" || name === "Glob" ? Search : name.startsWith("Web") ? Globe : name === "TodoWrite" ? ListChecks : name === "Task" || name === "Agent" ? Bot : Sparkles;

export function ClaudePanel({ root, visible, context, currentContext, request, onClose, onOpenFile, onFilesChanged }: Props) {
  const [chat, setChat] = useState<Chat>(emptyChat);
  const [draft, setDraft] = useState("");
  const [useContext, setUseContext] = useState(true);
  const [{ mode, model }, setPrefs] = useState(readPrefs);
  const [installed, setInstalled] = useState<boolean | null>(null);
  const [starting, setStarting] = useState(false);
  const [running, setRunning] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [saved, setSaved] = useState<Saved[]>(() => readSaved(root));
  const [extraContext, setExtraContext] = useState<EditorContext | undefined>();
  /** From `claude auth status`: null until known (or when Claude Code can't tell), then signed in or not. */
  const [auth, setAuth] = useState<{ signedIn: boolean | null; method: string }>({ signedIn: null, method: "" });
  const [signingIn, setSigningIn] = useState(false);
  const poll = useRef<number | undefined>(undefined);
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const runningRef = useRef(false);
  const generation = useRef(0);
  const chatRef = useRef(chat); chatRef.current = chat;

  useEffect(() => { try { localStorage.setItem(prefsKey, JSON.stringify({ mode, model })); } catch { /* nicety */ } }, [mode, model]);

  // Is Claude Code installed? Re-checked when the Extensions view installs or removes it.
  useEffect(() => {
    const update = () => setInstalled(toolState("claude-code").installed);
    void refreshTools().then(update, update);
    return onToolsChange(update);
  }, []);

  /** Asks Claude Code whether someone is signed in. Returns the answer, or null when it can't tell. */
  const checkAuth = useCallback(async (): Promise<boolean | null> => {
    try {
      const status = await invoke<{ installed: boolean; signedIn: boolean; method: string } | null>("claude_auth_status");
      if (!status) return null;
      if (!status.installed) { setInstalled(false); return null; }
      setAuth({ signedIn: status.signedIn, method: status.method });
      return status.signedIn;
    } catch { return null; }
  }, []);
  useEffect(() => { if (installed) void checkAuth(); }, [installed, checkAuth]);
  useEffect(() => () => clearInterval(poll.current), []);

  /** One click: Claude Code's own sign-in opens in the browser; Veyra notices when it's done. */
  function signIn() {
    try { signInClaude(); } catch { setInstalled(false); return; }
    setSigningIn(true);
    clearInterval(poll.current);
    let tries = 0;
    poll.current = window.setInterval(async () => {
      const signed = await checkAuth();
      if (signed) {
        clearInterval(poll.current); setSigningIn(false);
        setChat(c => ({ ...c, items: [...c.items.filter(i => !(i.kind === "notice" && i.tone === "signin")), ...(c.items.length ? [{ kind: "notice", id: "signed-in-" + Date.now(), tone: "success", text: "Signed in to Claude. Send your message again." } as Item] : [])] }));
        setTimeout(() => input.current?.focus(), 0);
      } else if (++tries > 150) { clearInterval(poll.current); setSigningIn(false); } // stop after 5 minutes
    }, 2000);
  }
  function signOut() {
    try { signOutClaude(); } catch { return; }
    stopProcess();
    let tries = 0;
    clearInterval(poll.current);
    poll.current = window.setInterval(async () => { const signed = await checkAuth(); if (signed === false || ++tries > 15) clearInterval(poll.current); }, 1500);
  }

  const stopProcess = useCallback(() => { generation.current++; runningRef.current = false; setRunning(false); void invoke("claude_chat_stop", { id: CHAT_ID }).catch(() => { }); }, []);

  // A new folder is a new conversation list.
  useEffect(() => { stopProcess(); setChat(emptyChat()); setSaved(readSaved(root)); setHistoryOpen(false); }, [root, stopProcess]);
  useEffect(() => () => { void invoke("claude_chat_stop", { id: CHAT_ID }).catch(() => { }); }, []);

  // Keep the newest message in view while Claude writes, unless the user scrolled up to read.
  const pinned = useRef(true);
  useEffect(() => { const el = list.current; if (el && pinned.current) el.scrollTop = el.scrollHeight; }, [chat.items]);

  // After a turn: reload changed files and save the conversation.
  const lastResult = chat.items.filter(i => i.kind === "result").length;
  useEffect(() => {
    if (!lastResult || chat.busy) return;
    if (chat.changed.length) onFilesChanged(chat.changed);
    const title = (chat.items.find(i => i.kind === "user") as Extract<Item, { kind: "user" }> | undefined)?.text || "Conversation";
    const next = upsertSaved(readSaved(root), toSaved(chat, title));
    writeSaved(root, next); setSaved(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastResult]);

  async function start(): Promise<boolean> {
    if (runningRef.current) return true;
    const mine = ++generation.current;
    const output = new Channel<string>();
    output.onmessage = line => {
      if (generation.current !== mine) return;
      if (line.includes('"veyra_exit"')) { runningRef.current = false; setRunning(false); }
      setChat(c => apply(c, line));
    };
    setStarting(true);
    try {
      await invoke("claude_chat_start", { id: CHAT_ID, options: { mode, model: model || null, resume: chatRef.current.sessionId || null }, output });
      runningRef.current = true; setRunning(true);
      return true;
    } catch (e) {
      const text = String(e);
      if (/isn't installed/i.test(text)) setInstalled(false);
      setChat(c => ({ ...c, busy: false, items: [...c.items, { kind: "notice", id: "start-" + Date.now(), tone: "error", text }] }));
      return false;
    } finally { setStarting(false); }
  }

  async function send(text: string, attached?: EditorContext) {
    const body = text.trim();
    if (!body || chatRef.current.busy || !root) return;
    const c = attached ?? (useContext ? (currentContext?.() ?? context) : undefined);
    setChat(chat => ask(chat, body, c ? [contextLabel(c)] : undefined));
    setDraft(""); setExtraContext(undefined); pinned.current = true;
    if (!(await start())) return;
    try { await invoke("claude_chat_send", { id: CHAT_ID, message: userMessage(promptWithContext(body, c)) }); }
    catch (e) { setChat(chat => ({ ...chat, busy: false, items: [...chat.items, { kind: "notice", id: "send-" + Date.now(), tone: "error", text: String(e) }] })); }
  }

  // "Ask Claude" / "Fix with Claude" from the editor.
  useEffect(() => {
    if (!request) return;
    if (request.send) void send(request.text, request.context);
    else { setDraft(request.text); setExtraContext(request.context); setTimeout(() => input.current?.focus(), 0); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request?.nonce]);

  useEffect(() => { if (visible) setTimeout(() => input.current?.focus(), 0); }, [visible]);

  function answer(item: Extract<Item, { kind: "permission" }>, decision: "allowed" | "always" | "denied") {
    setChat(c => decide(c, item.id, decision));
    if (decision === "always" && item.suggestions?.some(s => (s as { mode?: string }).mode === "acceptEdits")) setPrefs(p => ({ ...p, mode: "acceptEdits" }));
    void invoke("claude_chat_send", { id: CHAT_ID, message: permissionAnswer(item, decision) }).catch(() => { });
  }

  function stop() {
    if (runningRef.current) void invoke("claude_chat_send", { id: CHAT_ID, message: interruptMessage() }).catch(() => stopProcess());
    // If Claude Code doesn't answer the interrupt, end the process; the conversation continues on the next prompt.
    const pending = chatRef.current.items.length;
    setTimeout(() => { if (chatRef.current.busy && chatRef.current.items.length === pending) { stopProcess(); setChat(c => apply(c, JSON.stringify({ type: "veyra_exit", code: null, stderr: "" }))); } }, 4000);
  }

  function changeMode(next: Mode) {
    setPrefs(p => ({ ...p, mode: next }));
    if (runningRef.current) void invoke("claude_chat_send", { id: CHAT_ID, message: modeMessage(next) }).catch(() => { });
  }
  function changeModel(next: string) {
    setPrefs(p => ({ ...p, model: next }));
    if (runningRef.current && !chatRef.current.busy) stopProcess(); // the next prompt continues the same conversation on the new model
  }

  function newChat() { if (chatRef.current.busy) return; stopProcess(); setChat(emptyChat()); setHistoryOpen(false); setTimeout(() => input.current?.focus(), 0); }
  function resume(entry: Saved) { if (chatRef.current.busy) return; stopProcess(); setChat({ ...emptyChat(), sessionId: entry.sessionId, items: entry.items }); setHistoryOpen(false); pinned.current = true; }
  function forget(entry: Saved) { const next = saved.filter(s => s.sessionId !== entry.sessionId); writeSaved(root, next); setSaved(next); }

  const askedFirst = new Set(chat.items.flatMap(i => (i.kind === "permission" ? [i.toolUseId] : [])));
  const pendingPermission = chat.items.find(i => i.kind === "permission" && !i.decision) as Extract<Item, { kind: "permission" }> | undefined;
  const chip = extraContext ?? (useContext ? context : undefined);
  const status = !root ? "No folder" : installed === false ? "Not installed" : auth.signedIn === false ? (signingIn ? "Signing in…" : "Not signed in") : starting ? "Starting…" : pendingPermission ? "Waiting for you" : chat.busy ? "Working…" : running ? "Ready" : "Idle";

  const renderItem = (item: Item, index: number) => {
    switch (item.kind) {
      case "user":
        return <div key={item.id} className="claude-user"><div>{item.text}</div>{item.context?.length ? <small>{item.context.map(c => <span key={c}><FileCode2 size={11} />{c}</span>)}</small> : null}</div>;
      case "text":
        return <div key={item.id} className={"claude-text" + (item.streaming ? " streaming" : "")}><Markdown text={item.text} /></div>;
      case "tool": {
        if (item.name === "TodoWrite") return <div key={item.id} className="claude-todos"><div className="claude-step-title"><ListChecks size={13} />Plan</div>{todos(item.input).map((t, i) => <div key={i} className={"todo " + t.status}><span>{t.status === "completed" ? <Check size={12} /> : t.status === "in_progress" ? <LoaderCircle size={12} className="spin" /> : null}</span>{t.text}</div>)}</div>;
        const { verb, target } = describeTool(item.name, item.input, root, item.status !== "running");
        const Icon = toolIcon(item.name);
        const file = typeof item.input.file_path === "string" ? relative(item.input.file_path, root) : null;
        // When Claude asked first, the permission card shows the change: the step doesn't repeat it.
        const isEdit = ["Edit", "MultiEdit", "Write"].includes(item.name) && !askedFirst.has(item.id);
        return <div key={item.id} className={"claude-step " + item.status}>
          <div className="claude-step-title">
            {item.status === "running" ? <LoaderCircle size={13} className="spin" /> : item.status === "error" ? <CircleAlert size={13} /> : <Icon size={13} />}
            <span>{verb}</span>{target && (file ? <button type="button" className="claude-link" title={"Open " + file} onClick={() => onOpenFile(file)}>{target}</button> : <code title={target}>{target}</code>)}
          </div>
          {isEdit && <Diff name={item.name} input={item.input} open={index >= chat.items.length - 4} />}
          {item.status === "error" && item.output ? <pre className="claude-output error">{item.output.slice(0, 2000)}</pre>
            : item.name === "Bash" && item.output ? <details className="claude-output-wrap"><summary>Output</summary><pre className="claude-output">{item.output.slice(-6000)}</pre></details> : null}
        </div>;
      }
      case "permission": {
        const { verb, target } = describeTool(item.name, item.input, root, false);
        const isEdit = ["Edit", "MultiEdit", "Write"].includes(item.name);
        const question = isEdit ? `Claude wants to ${item.name === "Write" ? "write" : "edit"} ${target}` : item.name === "Bash" ? "Claude wants to run a command" : `Claude wants to use ${verb}${target ? " " + target : ""}`;
        return <div key={item.id} className={"claude-permission" + (item.decision ? " answered" : "")} role="group" aria-label="Permission request">
          <div className="claude-permission-title"><ShieldAlert size={14} />{question}</div>
          {item.name === "Bash" && <pre className="claude-command">{String(item.input.command ?? "")}</pre>}
          {isEdit && <Diff name={item.name} input={item.input} open />}
          {item.reason && !item.decision && <small>{item.reason}</small>}
          {item.decision ? <div className={"claude-decision " + item.decision}>{item.decision === "denied" ? <><X size={12} />Denied</> : <><Check size={12} />{item.decision === "always" ? "Allowed, and won't ask again this session" : "Allowed"}</>}</div>
            : <div className="claude-permission-actions">
              <button type="button" className="primary" autoFocus onClick={() => answer(item, "allowed")}>Allow</button>
              {item.suggestions?.length ? <button type="button" onClick={() => answer(item, "always")}>{isEdit ? "Allow all edits" : "Always allow"}</button> : null}
              <button type="button" className="deny" onClick={() => answer(item, "denied")}>Deny</button>
            </div>}
        </div>;
      }
      case "result":
        return <div key={item.id} className={"claude-result" + (item.ok ? "" : " error")}>
          {item.text && <div className="claude-result-text">{item.text}</div>}
          <small>{item.ok ? <Check size={11} /> : <CircleAlert size={11} />}{item.turns ? `${item.turns} step${item.turns === 1 ? "" : "s"}` : ""}{item.ms ? ` · ${(item.ms / 1000).toFixed(1)}s` : ""}{item.cost && chat.keySource && chat.keySource !== "none" ? ` · $${item.cost.toFixed(3)}` : ""}</small>
        </div>;
      case "notice":
        if (item.tone === "signin") return <div key={item.id} className="claude-signin"><LogIn size={16} /><div><b>Sign in to Claude</b><span>{signingIn ? "Finish signing in in your browser. This updates by itself." : "Your browser opens Claude's sign-in page. Come back here when you're done."}</span></div><button type="button" className="primary" disabled={signingIn} onClick={signIn}>{signingIn ? <><LoaderCircle size={13} className="spin" />Waiting…</> : "Sign in"}</button></div>;
        return <div key={item.id} className={"claude-notice " + item.tone}>{item.tone === "error" ? <CircleAlert size={13} /> : item.tone === "success" ? <CircleCheck size={13} /> : <LoaderCircle size={13} className="spin" />}<span>{item.text}</span></div>;
    }
  };

  const greeting = (() => { const h = new Date().getHours(); return h < 5 ? "Working late" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening"; })();
  const needsSignIn = installed !== false && auth.signedIn === false;
  const accountLabel = auth.method === "claude.ai" ? "your Claude account" : auth.method === "api_key" || auth.method === "api_key_helper" ? "an Anthropic API key" : auth.method === "oauth_token" ? "a Claude token" : auth.method === "third_party" ? "your cloud provider" : "";

  return <aside className={"claude-panel" + (visible ? "" : " hidden")} aria-label="Claude Code">
    <header className="claude-head">
      <div className="claude-title"><span className="claude-mark"><Sparkles size={13} /></span><b>Claude Code</b><span className={"claude-status " + (pendingPermission ? "wait" : chat.busy || starting ? "busy" : running ? "ready" : "")} title={chat.model ? `${chat.model} · Claude Code ${chat.version}` : undefined}>{status}</span></div>
      <div className="claude-head-actions">
        <button type="button" className={"claude-icon" + (historyOpen ? " selected" : "")} title="Earlier conversations" aria-label="Earlier conversations" onClick={() => setHistoryOpen(v => !v)}><History size={15} /></button>
        <button type="button" className="claude-icon" title="New conversation" aria-label="New conversation" disabled={chat.busy} onClick={newChat}><Plus size={16} /></button>
        <button type="button" className="claude-icon" title="Close" aria-label="Close Claude Code" onClick={onClose}><X size={15} /></button>
      </div>
    </header>

    {historyOpen && <div className="claude-history" role="list" aria-label="Earlier conversations">
      <small className="claude-history-head">Recents</small>
      {saved.length ? saved.map(s => <div key={s.sessionId} role="listitem" className={s.sessionId === chat.sessionId ? "current" : ""}>
        <button type="button" onClick={() => resume(s)}><b>{s.title}</b><small>{new Date(s.updated).toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</small></button>
        <button type="button" className="claude-icon" title="Remove from this list" aria-label={"Remove " + s.title} onClick={() => forget(s)}><X size={12} /></button>
      </div>) : <p>Your conversations in this folder appear here.</p>}
    </div>}

    <div className="claude-body" ref={list} onScroll={e => { const el = e.currentTarget; pinned.current = el.scrollHeight - el.scrollTop - el.clientHeight < 40; }}>
      {!root ? <div className="claude-welcome"><span className="claude-mark big"><Sparkles size={22} /></span><h2>Open a folder</h2><p>Claude Code works in your project. Open a folder to start.</p></div>
        : installed === false ? <div className="claude-welcome"><span className="claude-mark big"><Download size={20} /></span><h2>Install Claude Code</h2><p>Anthropic's coding agent reads your project, edits files and runs commands, always with your OK. It works with a Claude Pro, Max, Team or Enterprise plan, or an Anthropic Console account.</p>
          <button type="button" className="claude-cta" onClick={() => void installTool("claude-code").catch(() => { })}><Download size={15} />Install with Anthropic's installer</button>
          <button type="button" className="claude-quiet" onClick={() => { setInstalled(null); void refreshTools().then(() => setInstalled(toolState("claude-code").installed)); }}><RefreshCw size={13} />I've installed it</button>
          <small>The installer runs in a terminal, so you see every step.</small></div>
          : needsSignIn && !chat.items.length ? <div className="claude-welcome"><span className="claude-mark big"><Sparkles size={22} /></span><h2>{greeting}</h2><p>Sign in with your Claude account to start. Your browser opens Claude's own sign-in page; Veyra never sees your password.</p>
            <button type="button" className="claude-cta" disabled={signingIn} onClick={signIn}>{signingIn ? <><LoaderCircle size={15} className="spin" />Waiting for your browser…</> : <><LogIn size={15} />Sign in with Claude</>}</button>
            {signingIn && <small>Finish signing in in your browser. This page updates by itself.</small>}
            <small className="claude-plans">Works with Claude Pro, Max, Team and Enterprise, or an Anthropic Console account.</small></div>
          : !chat.items.length ? <div className="claude-welcome"><span className="claude-mark big"><Sparkles size={22} /></span><h2>{greeting}</h2><p>How can I help you today?</p>
            <div className="claude-suggestions">{SUGGESTIONS.map(s => <button type="button" key={s} onClick={() => void send(s)}>{s}</button>)}</div></div>
            : chat.items.map(renderItem)}
      {chat.busy && !pendingPermission && !chat.items.some(i => i.kind === "text" && i.streaming) && <div className="claude-thinking" aria-label="Claude is thinking"><Sparkles size={16} /></div>}
    </div>

    <form className="claude-composer" onSubmit={e => { e.preventDefault(); void send(draft, extraContext); }}>
      {chip && <div className="claude-chips"><span className="claude-chip" title={chip.selection ? `Lines ${chip.selection.startLine}-${chip.selection.endLine} of ${chip.path}` : chip.path}><FileCode2 size={11} />{chip.problems?.length ? "Problems in " : ""}{contextLabel(chip)}<button type="button" aria-label="Don't include this" onClick={() => { if (extraContext) setExtraContext(undefined); else setUseContext(false); }}><X size={10} /></button></span></div>}
      {!chip && context && !useContext && <div className="claude-chips"><button type="button" className="claude-chip ghost" onClick={() => setUseContext(true)}><Plus size={10} />Include {contextLabel(context)}</button></div>}
      <textarea ref={input} value={draft} rows={2} disabled={!root || installed === false || needsSignIn} placeholder={needsSignIn ? "Sign in to start chatting" : pendingPermission ? "Answer Claude's question above first" : chat.items.length ? "Reply to Claude…" : "How can I help you today?"}
        aria-label="Message to Claude" onChange={e => setDraft(e.target.value)}
        onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void send(draft, extraContext); } else if (e.key === "Escape" && chat.busy) { e.preventDefault(); stop(); } }} />
      <div className="claude-composer-bar">
        <select className="claude-pill" value={mode} onChange={e => changeMode(e.target.value as Mode)} aria-label="When Claude asks first" title={MODES.find(m => m.id === mode)?.hint}>{MODES.map(m => <option key={m.id} value={m.id}>{m.label}</option>)}</select>
        <span className="claude-spacer" />
        <select className="claude-model" value={model} onChange={e => changeModel(e.target.value)} aria-label="Model" disabled={chat.busy}>{MODELS.map(m => <option key={m.id} value={m.id}>{m.label}</option>)}</select>
        {chat.busy ? <button type="button" className="claude-stop" onClick={stop} title="Stop (Esc)" aria-label="Stop"><Square size={11} fill="currentColor" /></button>
          : <button type="submit" className="claude-send" disabled={!draft.trim() || !root || installed === false || needsSignIn} aria-label="Send" title="Send (Enter)"><ArrowUp size={16} strokeWidth={2.4} /></button>}
      </div>
    </form>
    <div className="claude-foot">{auth.signedIn && accountLabel ? <>Signed in with {accountLabel} · <button type="button" onClick={signOut}>Sign out</button></> : "Runs Claude Code from Anthropic with your own Claude account."} Claude can make mistakes: check its changes.</div>
  </aside>;
}
