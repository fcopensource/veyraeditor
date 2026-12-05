import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import Editor, { DiffEditor, type OnMount } from "@monaco-editor/react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { Files, Search, GitBranch, Settings2, FolderOpen, ChevronRight, ChevronDown, Folder, Plus, X, RefreshCw, PanelLeft, PanelBottom, Columns2, TerminalSquare, CircleAlert, CircleX, Save, ArrowUpRight, Command, MoreHorizontal, Braces, Trash2, Pencil, WrapText, FilePlus2, FolderPlus, CheckCheck, Copy, Scissors, ClipboardPaste, ExternalLink } from "lucide-react";
import { monaco, languageFor } from "./editor";
// xterm loads on first terminal use instead of at startup.
const Terminal = lazy(() => import("./Terminal").then(module => ({ default: module.Terminal })));
import "./App.css";
import "./explorer.css";
import {CreateEntryDialog} from "./CreateEntryDialog";
import {Package} from "lucide-react";
import {ExtensionsPanel} from "./ExtensionsPanel";
import {ExtensionPage} from "./ExtensionPage";
import {AccountButton} from "./AccountButton";
import {Bug,Radio} from "lucide-react";
import {animatePanel,revealChildren} from "./motion";
import {goLive,goOffline,isHtml,setLiveActive,stopLiveServer,useLiveServer} from "./live";
import {DebugPanel,debugKeys,useDebugState} from "./DebugPanel";
import {DebugConsole} from "./DebugConsole";
import {attachDebugging,toggleBreakpointAtCursor} from "./debug/editorDebug";
import {setBreakpointRoot} from "./debug/breakpoints";
import type {TerminalRequest} from "./lsp/tools";
import {continueRun,isDebugging,restartDebugging,setDebugHost,startDebugging,stepInto,stepOut,stepOver,stopDebugging,debugState} from "./debug/session";
import {ExtIcon,PAGE_PREFIX,targetId,type ExtensionTarget} from "./extensionUi";
import {activateExtensions,installedExtensions,saveExtensions,themeId,type Extension} from "./extensions";
import {SupportDialog} from './SupportDialog';
import {Heart} from "lucide-react";
import {DimensionalIcon} from './DimensionalIcon';
import {PrismIcon,type PrismTone} from './PrismIcon';
import './studio.css';
import {SourceControl,parseBranch} from './SourceControl';
import {HeartPulse,ArrowDown,ArrowUp,Rows2,Play,Puzzle,Keyboard} from "lucide-react";
import {HealthPanel} from './HealthPanel';
import {clearErrors,runHealth,startMonitor,type HealthReport} from './health';
import {lineChanges} from './linediff';
import './workbench.css';
import './ide.css';
import {MainMenu,WindowControls,customTitleBar} from "./TitleBar";
import {UpdateChecker} from './UpdateChecker';
import {TabBar} from './TabBar';
import {CommandPalette,type PaletteCommand} from './CommandPalette';
import {SearchPanel} from './SearchPanel';
import {setProject} from './features/native';
import {startErrorLens} from './features/errorLens';
import {startAutoRenameTag} from './features/autoRenameTag';
import {startPathIntellisense} from './features/pathIntellisense';
import {startNpmIntellisense} from './features/npmIntellisense';
import {TodoPanel} from './TodoPanel';
import {ClaudePanel,type ClaudeRequest} from './claude/ClaudePanel';
import {ConnectPanel,type EditorSource} from './connect/ConnectPanel';
import {parseRoomCode} from './connect/api';
import {getCurrent as deepLinks,onOpenUrl} from '@tauri-apps/plugin-deep-link';
import {Video as ConnectIcon} from "lucide-react";
import type {EditorContext} from './claude/protocol';
import {Sparkles} from "lucide-react";
import {ListTodo} from "lucide-react";
import {SettingsPanel} from './SettingsPanel';
import {defaultPreferences,readPreferences,rulerColumns} from './preferences';
import {MarkdownPreview} from './MarkdownPreview';
import {cleanupModel,cleanupText} from './saveCleanup';
import {isWindows,keys,quoteForShell,revealLabel} from './platform';
import {backgroundModels,registerLanguageCompletions,resetProjectModels,syncProjectModels} from './completions';
import {ensureServers,initLanguageTools,stopAll as stopLanguageServers} from './lsp/tools';
/** Map `git status --short` lines to a per-path letter (M, A, D, U, R) plus the set of folders containing changes. */
function gitDecorations(status:string){
  const files=new Map<string,string>(),folders=new Set<string>();
  for(const line of status.split('\n')){
    if(line.length<4||line.startsWith('## '))continue;
    const x=line[0],y=line[1],path=line.slice(3).replace(/^"|"$/g,'').split(' -> ').at(-1)!;
    const code=x==='?'?'U':y!==' '?y:x;files.set(path,code==='?'?'U':code);
    const parts=path.split('/');for(let i=1;i<parts.length;i++)folders.add(parts.slice(0,i).join('/'));
  }
  return {files,folders};
}

type Entry = { path: string; name: string; directory: boolean };
type Tab = { path: string; text: string; original: string; external?: boolean };
type Modal = { title: string; detail?: string; initial?: string; input?: boolean; choices: string[]; resolve: (value: string | null) => void };
type ExplorerMenu = { x: number; y: number; entry: Entry };
const baseName = (path: string) => path.split(/[\\/]/).filter(Boolean).pop() || path;
const dirty = (tab: Tab) => tab.text !== tab.original;
const IconFile = DimensionalIcon;
/** A greeting for the Welcome page that follows the time of day. */
function greeting(now = new Date()) {
  const hour = now.getHours();
  if (hour < 5) return "Burning the midnight oil";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

/** Each project gets one of these by name: its badge, and a tint across the main toolbar. */
type RecentProject = { path: string; name: string; opened: number };
const RECENT_PROJECTS_KEY = "veyra.recentProjects";
function loadRecentProjects(): RecentProject[] {
  try { const list = JSON.parse(localStorage.getItem(RECENT_PROJECTS_KEY) || "[]"); return Array.isArray(list) ? list.filter(p => p && typeof p.path === "string").slice(0, 12) : []; } catch { return []; }
}
function saveRecentProjects(list: RecentProject[]) { try { localStorage.setItem(RECENT_PROJECTS_KEY, JSON.stringify(list.slice(0, 12))); } catch { /* storage full or blocked */ } }
function projectColor(name: string) { return PROJECT_COLORS[[...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % PROJECT_COLORS.length]; }
function projectInitials(name: string) { return name.replace(/[^a-z0-9]/gi, "").slice(0, 2).toUpperCase() || "VS"; }
function timeAgo(when: number, now = Date.now()) {
  const minutes = Math.round((now - when) / 60000);
  if (minutes < 1) return "just now"; if (minutes < 60) return minutes + " min ago";
  const hours = Math.round(minutes / 60); if (hours < 24) return hours + " h ago";
  const days = Math.round(hours / 24); if (days < 7) return days === 1 ? "yesterday" : days + " days ago";
  return new Date(when).toLocaleDateString();
}
const PROJECT_COLORS = ["#c48a1c", "#3d8bd9", "#4a9b5c", "#9a5fd1", "#d0605c", "#2a9d95", "#c2569a"];

export default function App() {
  const [root, setRoot] = useState("");
  const [tree, setTree] = useState<Record<string,Entry[]>>({});
  const [expanded, setExpanded] = useState<Set<string>>(new Set([""]));
  const [selectedFolder,setSelectedFolder]=useState("");
  const [selectedPath,setSelectedPath]=useState("");
  const [selectedPaths,setSelectedPaths]=useState<Set<string>>(new Set());
  const [creation,setCreation]=useState<{directory:boolean;parent:string}|null>(null);
  const [indexed, setIndexed] = useState<string[]>([]);
  const [tabs, setTabs] = useState<Tab[]>([]);
  const debug=useDebugState();
  const live=useLiveServer();
  // Page tabs (extension details) live beside file tabs; while one is active it covers the editor.
  const [pages, setPages] = useState<ExtensionTarget[]>([]);
  const [activePage, setActivePage] = useState<string|null>(null);
  const [active, setActive] = useState("");
  const [panel, setPanel] = useState("files");
  const [supportOpen,setSupportOpen]=useState(false);
  const [extensions,setExtensions]=useState(installedExtensions);
  const [extensionTheme,setExtensionTheme]=useState(()=>localStorage.getItem('veyra.extensionTheme')||'');
  useEffect(()=>activateExtensions(extensions),[extensions]);
  const availableThemes=extensions.filter(x=>x.enabled).flatMap(x=>x.themes.map((_,i)=>themeId(x.id,i)));
  const effectiveTheme=availableThemes.includes(extensionTheme)?extensionTheme:'';
  const selectedTheme=extensions.filter(x=>x.enabled).flatMap(x=>x.themes.map((t,i)=>({...t,id:themeId(x.id,i)}))).find(t=>t.id===effectiveTheme);
  const themeColors=selectedTheme?.data.colors;
  const themeLight=selectedTheme?.data.base==='vs';
  const workspaceTheme:CSSProperties|undefined=themeColors?{
    '--editor':themeColors['editor.background']||(themeLight?'#ffffff':'#1e1e1e'),
    '--sidebar':themeColors['sideBar.background']||themeColors['editor.background']||(themeLight?'#f3f3f3':'#252526'),
    '--toolbar':themeColors['titleBar.activeBackground']||themeColors['sideBar.background']||themeColors['editor.background']||(themeLight?'#dddddd':'#333333'),
    '--text':themeColors['foreground']||themeColors['editor.foreground']||(themeLight?'#333333':'#d4d4d4'),
    '--bright':themeColors['editor.foreground']||(themeLight?'#202020':'#eeeeee'),
    '--muted':themeColors['descriptionForeground']||themeColors['editor.foreground']||(themeLight?'#606060':'#aaaaaa'),
    '--border':themeColors['panel.border']||(themeLight?'#cccccc':'#454545'),
    '--accent':themeColors['focusBorder']||themeColors['button.background']||(themeLight?'#0066b8':'#80cbbf'),
    '--hover':themeColors['list.hoverBackground']||(themeLight?'#e8e8e8':'#343434'),
    '--selection':themeColors['list.activeSelectionBackground']||(themeLight?'#cce5ff':'#264f78'),
    '--card':themeColors['sideBar.background']||themeColors['editor.background']||(themeLight?'#ffffff':'#252526'),
  } as CSSProperties:undefined;
  function changeExtensions(next:Extension[]){saveExtensions(next);setExtensions(next);}
  function changeExtensionTheme(theme:string){localStorage.setItem('veyra.extensionTheme',theme);setExtensionTheme(theme);}
  // A clean start: with no folder open only the Welcome screen shows; the project view opens with a project.
  const [sidebar, setSidebar] = useState(false);
  // The sidebar stays mounted while it slides closed, so it can animate out.
  const [sidebarMounted, setSidebarMounted] = useState(false);
  const sidebarRef = useRef<HTMLElement>(null);
  const sidebarOpen = useRef(true), sidebarStarted = useRef(false), panelStarted = useRef(false);
  const [sidebarWidth, setSidebarWidth] = useState(258);
  const [bottom, setBottom] = useState<"terminal"|"problems"|"todo"|"debug"|null>(null);
  // Claude Code panel, on the right. Mounted on first open and then kept, so a conversation survives closing it.
  const [claudeOpen,setClaudeOpen]=useState(false);
  const [claudeMounted,setClaudeMounted]=useState(false);
  // Veyra Connect: live rooms in a panel on the right, like Claude Code.
  const [connectOpen,setConnectOpen]=useState(false);
  const [connectMounted,setConnectMounted]=useState(false);
  const [connectWide,setConnectWide]=useState(false);
  const [connectUnread,setConnectUnread]=useState(0);
  const [connectJoin,setConnectJoin]=useState<{code:string;nonce:number}|null>(null);
  const [connectWidth,setConnectWidth]=useState(()=>{const w=Number(localStorage.getItem("veyra.connect.width"));return w>=320&&w<=900?w:420;});
  const [claudeWidth,setClaudeWidth]=useState(()=>{const w=Number(localStorage.getItem("veyra.claude.width"));return w>=300&&w<=760?w:420;});
  const [claudeRequest,setClaudeRequest]=useState<ClaudeRequest|null>(null);
  const [claudeContext,setClaudeContext]=useState<EditorContext|undefined>();
  const claudeTimer=useRef<number|undefined>(undefined);
  const [todoCount, setTodoCount] = useState<number|null>(null);
  const [recentProjects, setRecentProjects] = useState<RecentProject[]>(loadRecentProjects);
  const [terminals, setTerminals] = useState<Array<{id:number;name:string}>>([]);
  const [activeTerminal, setActiveTerminal] = useState<number|null>(null);
  const terminalSequence = useRef(1);
  const [split, setSplit] = useState(false);
  // Zen mode hides everything but the editor and remembers what was open, to put it back afterwards.
  const [zen,setZen]=useState(false);const zenState=useRef<{sidebar:boolean;bottom:typeof bottom}|null>(null);
  const [mdPreview,setMdPreview]=useState(false);
  const closedTabs=useRef<string[]>([]);const lastBottom=useRef<typeof bottom>(null);const lastExtra=useRef({id:"",at:0});const lastEscape=useRef(0);
  const [preferences, setPreferences] = useState(readPreferences);
  const prefsRef = useRef(preferences); prefsRef.current = preferences;
  useEffect(()=>{monaco.editor.setTheme(effectiveTheme||(preferences.light?'vs':'veyra'));},[effectiveTheme,preferences.light,extensions]);
  const [status, setStatus] = useState("Ready");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [git, setGit] = useState("");
  const [diff, setDiff] = useState<{path:string;original:string;modified:string}|null>(null);
  const [diffInline,setDiffInline]=useState(false);
  const [health,setHealth]=useState<HealthReport|null>(null);
  const [healthRunning,setHealthRunning]=useState(false);
  const [updateCheck,setUpdateCheck]=useState(0);
  const headCache=useRef(new Map<string,string|null>());
  const gitDecorationIds=useRef<monaco.editor.IEditorDecorationsCollection|null>(null);
  const diskCheck=useRef<()=>Promise<void>>(async()=>{});
  const decorations=useMemo(()=>gitDecorations(git),[git]);
  const branchInfo=parseBranch(git.split("\n")[0]||"");
  const [searchSeed, setSearchSeed] = useState({text:"",n:0});
  // null = closed; otherwise the palette's initial text ("" for files, ">" for commands).
  const [palette, setPalette] = useState<string|null>(null);
  // Which flavour of the files palette is open: Search Everywhere (double Shift) or Recent Files (Ctrl+E).
  const [paletteScope, setPaletteScope] = useState<"everywhere"|"recent"|undefined>(undefined);
  useEffect(()=>{ if(palette===null) setPaletteScope(undefined); },[palette]);
  const [recentFiles, setRecentFiles] = useState<string[]>([]);
  const [recentCommands, setRecentCommands] = useState<string[]>([]);
  const [shellName, setShellName] = useState(isWindows?"pwsh":"zsh");
  const shellRef=useRef(shellName);shellRef.current=shellName;
  const [modal, setModal] = useState<Modal|null>(null);
  const [explorerMenu,setExplorerMenu]=useState<ExplorerMenu|null>(null);
  const [clipboard,setClipboard]=useState<{entry:Entry;cut:boolean}|null>(null);
  const [dragging,setDragging]=useState<Entry|null>(null);
  const [dragTarget,setDragTarget]=useState("");
  const [input, setInput] = useState("");
  const [problems, setProblems] = useState<monaco.editor.IMarker[]>([]);
  const [symbols, setSymbols] = useState<{name:string;line:number}[]>([]);
  const [position, setPosition] = useState({lineNumber:1,column:1});
  const editor = useRef<monaco.editor.IStandaloneCodeEditor|null>(null);
  const state = useRef({tabs,active,root}); state.current = {tabs,active,root};
  const saving = useRef(new Set<string>());
  const opening = useRef(new Set<string>());
  const diskCheckRunning=useRef(false);
  const cursorTimer=useRef<number|undefined>(undefined);
  const modalRef = useRef<Modal|null>(null); modalRef.current = modal;
  const file = tabs.find(t => t.path === active);
  const selectedEntry=Object.values(tree).flat().find(entry=>entry.path===selectedPath);
  const selectedEntries=Object.values(tree).flat().filter(entry=>selectedPaths.has(entry.path));
  const countDirty = tabs.filter(dirty).length;
  const projectName = root ? baseName(root) : "Your next idea";
  const projectType = indexed.includes("Cargo.toml") ? "Rust" : indexed.includes("package.json") ? "JavaScript / TypeScript" : indexed.some(p=>p==="pyproject.toml"||p==="requirements.txt") ? "Python" : "Workspace";
  const report = (e: unknown) => { setError(String(e)); setStatus("Action needs attention"); };
  const ask = (title: string, choices: string[], detail?: string, initial?: string) => new Promise<string|null>(resolve => {
    setInput(initial || ""); setModal({title,choices,detail,initial,input:initial!==undefined,resolve});
  });
  const answer = (value: string|null) => { modal?.resolve(value); setModal(null); };

  async function refresh(reveal?:unknown) {
    if (!state.current.root) return;
    const currentRoot = state.current.root;
    try {
      const folders=new Set(expanded);
      folders.add("");
      if(typeof reveal==="string"){
        const parts=reveal.split("/").filter(Boolean);
        for(let i=1;i<=parts.length;i++)folders.add(parts.slice(0,i).join("/"));
      }
      const loaded=await Promise.all([...folders].map(async path=>{
        try{return [path,await invoke<Entry[]>("list_directory",{path})] as const;}
        catch(e){if(!path)throw e;return null;}
      }));
      const paths = await invoke<string[]>("project_files");
      if (state.current.root !== currentRoot) return;
      const entries=loaded.filter((item):item is NonNullable<typeof item>=>item!==null);
      setTree(Object.fromEntries(entries));setExpanded(new Set(entries.map(([path])=>path)));setIndexed(paths);
      void refreshGit();
    } catch(e) { report(e); }
  }
  async function refreshGit() {
    try { setGit(await invoke<string>("git_status")); } catch { setGit(""); }
  }
  async function saveTab(path = state.current.active) {
    const tab = state.current.tabs.find(t=>t.path===path);
    if (!tab || !dirty(tab)) return true;
    if (saving.current.has(path)) return false;
    saving.current.add(path);
    try {
      let content=tab.text;
      if(prefsRef.current.formatOnSave&&path===state.current.active&&editor.current){
        try{await editor.current.getAction("editor.action.formatDocument")?.run();}catch{/* no formatter for this language */}
        content=editor.current.getModel()?.getValue()??content;
      }
      const cleanup={trimTrailingWhitespace:prefsRef.current.trimTrailingWhitespace,insertFinalNewline:prefsRef.current.insertFinalNewline};
      if(cleanup.trimTrailingWhitespace||cleanup.insertFinalNewline){
        const model=path===state.current.active?editor.current?.getModel():null;
        if(model&&model.getValue()===content){
          const edits=cleanupModel(model,path,cleanup);
          if(edits.length){editor.current!.pushUndoStop();editor.current!.executeEdits("veyra.saveCleanup",edits);editor.current!.pushUndoStop();content=model.getValue();}
        }
        else content=cleanupText(content,path,cleanup);
      }
      await invoke("save_file",{path,content,original:tab.original});
      setTabs(all=>all.map(t=>t.path===path?{...t,text:content,original:content,external:false}:t));
      window.dispatchEvent(new CustomEvent("veyra-saved",{detail:path}));
      setStatus("Saved " + baseName(path)); void refreshGit(); return true;
    } catch(e) { report(e); return false; }
    finally { saving.current.delete(path); }
  }
  /** F5 start/continue, Shift+F5 stop, Ctrl/Cmd+Shift+F5 restart, F9 breakpoint, F10 step over, F11 into, Shift+F11 out. */
  async function debugKey(e:KeyboardEvent){
    const s=debugState();
    try{
      if(e.key==="F9"){toggleBreakpointAtCursor(editor.current,state.current.active);return;}
      if(e.key==="F5"){
        if(e.shiftKey&&(e.ctrlKey||e.metaKey)){await restartDebugging();return;}
        if(e.shiftKey){await stopDebugging();return;}
        if(s.status==="paused"){await continueRun();return;}
        if(isDebugging())return;
        const program=state.current.active;
        if(!program.toLowerCase().endsWith(".py")){setPanel("debug");setSidebar(true);setStatus("Open a Python file to debug it");return;}
        setPanel("debug");setSidebar(true);setBottom("debug");
        await startDebugging(program);return;
      }
      if(s.status!=="paused")return;
      if(e.key==="F10")await stepOver();
      if(e.key==="F11")await (e.shiftKey?stepOut():stepInto());
    }catch(error){report(error);}
  }
  async function saveAll() { for (const tab of state.current.tabs.filter(dirty)) if (!await saveTab(tab.path)) return false; return true; }
  async function allowDiscard(title: string, selected = state.current.tabs) {
    if (!selected.some(dirty)) return true;
    const choice = await ask(title,["Cancel","Discard changes","Save changes"],"There are unsaved edits. Save them before continuing.");
    if (choice === "Discard changes") return true;
    if (choice === "Save changes") { for (const tab of selected.filter(dirty)) if (!await saveTab(tab.path)) return false; return true; }
    return false;
  }
  async function chooseFolder() {
    if (busy || !await allowDiscard("Switch workspace?")) return;
    setBusy(true);
    try {
      const selected = await invoke<string|null>("choose_folder");
      if (!selected) return;
      await adoptWorkspace(selected);
    } catch(e) { report(e); } finally { setBusy(false); }
  }
  /** Reopen a project from the Recent Projects list, no dialog. A folder that has gone is dropped from the list. */
  async function openRecentProject(path:string) {
    if (busy || path===root || !await allowDiscard("Switch workspace?")) return;
    setBusy(true);
    try { await adoptWorkspace(await invoke<string>("open_folder",{path})); }
    catch(e) { setRecentProjects(list=>list.filter(item=>item.path!==path)); report(e); } finally { setBusy(false); }
  }
  async function adoptWorkspace(selected:string) {
    {
      stopLiveServer();setTerminals([]);setActiveTerminal(null);setRoot(selected); state.current.root=selected;
      setSelectedFolder("");setSelectedPath("");setSelectedPaths(new Set());setCreation(null);
      setTabs([]); setActive(""); setTree({}); setIndexed([]); setRecentFiles([]); setDiff(null);
      void stopLanguageServers();resetProjectModels();monaco.editor.getModels().forEach(model=>model.dispose());
      setTodoCount(null);
      await refresh(); setStatus("Opened " + baseName(selected));
    }
  }
  function openExtension(target:ExtensionTarget){
    const id=targetId(target);
    setPages(all=>all.some(page=>targetId(page)===id)?all.map(page=>targetId(page)===id?{...page,...target,icon:target.icon||page.icon}:page):[...all,target]);
    setActivePage(id);
  }
  function closePage(id:string){
    setPages(all=>{const remaining=all.filter(page=>targetId(page)!==id);if(activePage===id)setActivePage(remaining.length&&!state.current.active?targetId(remaining.at(-1)!):null);return remaining;});
  }
  async function openFile(path: string, line?: number, column = 1) {
    setActivePage(null);
    setDiff(null); setPalette(null); setRecentFiles(recent=>[path,...recent.filter(item=>item!==path)].slice(0,30));
    backgroundModels.delete(monaco.Uri.file(state.current.root+"/"+path).toString());
    setSelectedPath(path);setSelectedFolder(path.includes("/")?path.slice(0,path.lastIndexOf("/")):"");
    if (state.current.tabs.some(t=>t.path===path)) { setActive(path); }
    else {
      if (opening.current.has(path)) return;
      opening.current.add(path);
      const capturedRoot = state.current.root;
      try {
        const text = await invoke<string>("read_file",{path});
        if (capturedRoot!==state.current.root) return;
        setTabs(all=>all.some(t=>t.path===path)?all:[...all,{path,text,original:text}]); setActive(path);
      } catch(e) { report(e); } finally { opening.current.delete(path); }
    }
    if (line) setTimeout(()=>{editor.current?.revealLineInCenter(line);editor.current?.setPosition({lineNumber:line,column});editor.current?.focus();},160);
  }
  /** Give a workspace file a model and a background tab (without switching to it), e.g. before a cross-file edit. */
  async function ensureOpen(path:string){
    if(state.current.tabs.some(tab=>tab.path===path))return;
    const text=await invoke<string>("read_file",{path});
    const uri=monaco.Uri.file(state.current.root+"/"+path);
    const model=monaco.editor.getModel(uri);
    if(model){backgroundModels.delete(uri.toString());if(model.getValue()!==text&&!state.current.tabs.some(tab=>tab.path===path))model.setValue(text);}
    else monaco.editor.createModel(text,languageFor(path),uri);
    setTabs(all=>all.some(tab=>tab.path===path)?all:[...all,{path,text,original:text}]);
    state.current.tabs=[...state.current.tabs,{path,text,original:text}];
  }
  async function closeTab(path: string) {
    const tab = state.current.tabs.find(t=>t.path===path);
    if (!tab || !await allowDiscard("Close " + baseName(path) + "?",[tab])) return;
    closedTabs.current=[path,...closedTabs.current.filter(item=>item!==path)].slice(0,20);
    setTabs(all=>{ const remaining=all.filter(t=>t.path!==path); if(state.current.active===path) setActive(remaining.at(-1)?.path || ""); return remaining; });
    setTimeout(()=>{
      const model=monaco.editor.getModel(monaco.Uri.file(state.current.root+"/"+path));if(!model)return;
      if(!/\.(tsx?|jsx?|mjs|cjs|mts|cts)$/.test(path)){model.dispose();return;}
      backgroundModels.add(model.uri.toString());
      void invoke<string>("read_file",{path}).then(text=>{if(!model.isDisposed()&&backgroundModels.has(model.uri.toString()))model.setValue(text);}).catch(()=>{});
    },50);
  }
  async function toggleFolder(path: string) {
    setSelectedPath(path);setSelectedFolder(path);
    if (expanded.has(path)) setExpanded(previous=>{const next=new Set(previous);next.delete(path);return next;});
    else {
      try { const entries=await invoke<Entry[]>("list_directory",{path}); setTree(previous=>({...previous,[path]:entries}));setExpanded(previous=>new Set([...previous,path])); } catch(e) { report(e); }
    }
  }
  async function create(directory=false,parent=selectedFolder) {
    if(busy||creation||modal)return;
    if (!state.current.root){await chooseFolder();if(!state.current.root)return;parent="";}
    setCreation({directory,parent});
  }
  async function createAt(path:string) {
    if(!creation)return;
    const workspace=state.current.root;
    await invoke("create_entry",{path,directory:creation.directory});
    if(state.current.root!==workspace)return;
    const parent=path.includes("/")?path.slice(0,path.lastIndexOf("/")):"";
    await refresh(creation.directory?path:parent);
    setSelectedFolder(creation.directory?path:parent);setSelectedPath(path);setSelectedPaths(new Set([path]));
    if(!creation.directory)await openFile(path);
    setStatus("Created "+path);setError("");
  }
  async function renameEntry(entry:Entry) {
    setExplorerMenu(null);
    const affected=state.current.tabs.filter(tab=>tab.path===entry.path||(entry.directory&&tab.path.startsWith(entry.path+"/")));
    if(!await allowDiscard("Save before renaming?",affected))return;
    const label=entry.directory?"folder":"file";
    const next=await ask("Rename "+label,["Cancel","Rename"],"Enter a workspace-relative path. The destination must not already exist.",entry.path);
    if(!next || next===entry.path)return;
    try {
      await invoke("rename_file",{path:entry.path,next});
      affected.forEach(tab=>monaco.editor.getModel(monaco.Uri.file(state.current.root+"/"+tab.path))?.dispose());
      setTabs(all=>all.filter(tab=>!affected.some(item=>item.path===tab.path)));
      if(affected.some(tab=>tab.path===state.current.active))setActive("");
      setSelectedPath(next);setSelectedPaths(new Set([next]));setSelectedFolder(entry.directory?next:(next.includes("/")?next.slice(0,next.lastIndexOf("/")):""));
      await refresh(next.includes("/")?next.slice(0,next.lastIndexOf("/")):"");
      if(!entry.directory&&affected.length)await openFile(next);
      setStatus(`Renamed ${entry.name} to ${baseName(next)}`);
    }catch(e){report(e);}
  }
  async function rename(){if(file)await renameEntry({path:file.path,name:baseName(file.path),directory:false});}
  async function trashEntry(entry:Entry) {
    setExplorerMenu(null);
    const affected=state.current.tabs.filter(tab=>tab.path===entry.path||(entry.directory&&tab.path.startsWith(entry.path+"/")));
    if(!await allowDiscard("Save before moving to Trash?",affected))return;
    const result=await ask("Move "+entry.name+" to Trash?",["Cancel","Move to Trash"],`The ${entry.directory?'folder and everything inside it':'file'} can be recovered from Trash.`);
    if(result!=="Move to Trash")return;
    try {
      await invoke("trash_file",{path:entry.path});
      affected.forEach(tab=>monaco.editor.getModel(monaco.Uri.file(state.current.root+"/"+tab.path))?.dispose());
      setTabs(all=>all.filter(tab=>!affected.some(item=>item.path===tab.path)));
      if(affected.some(tab=>tab.path===state.current.active))setActive("");
      setSelectedPath("");setSelectedPaths(new Set());setSelectedFolder(entry.path.includes("/")?entry.path.slice(0,entry.path.lastIndexOf("/")):"");
      await refresh();setStatus("Moved "+entry.name+" to Trash");
    }catch(e){report(e);}
  }
  async function trashEntries(entries:Entry[]) {
    setExplorerMenu(null);
    if(entries.length===1){await trashEntry(entries[0]);return;}
    const topLevel=entries.filter(entry=>!entries.some(parent=>parent.directory&&entry.path.startsWith(parent.path+"/")));
    const affected=state.current.tabs.filter(tab=>topLevel.some(entry=>tab.path===entry.path||(entry.directory&&tab.path.startsWith(entry.path+"/"))));
    if(!await allowDiscard("Save before moving to Trash?",affected))return;
    const result=await ask(`Move ${topLevel.length} items to Trash?`,["Cancel","Move to Trash"],"The selected files and folders can be recovered from Trash.");
    if(result!=="Move to Trash")return;
    try{
      for(const entry of topLevel)await invoke("trash_file",{path:entry.path});
      affected.forEach(tab=>monaco.editor.getModel(monaco.Uri.file(state.current.root+"/"+tab.path))?.dispose());
      setTabs(all=>all.filter(tab=>!affected.some(item=>item.path===tab.path)));
      if(affected.some(tab=>tab.path===state.current.active))setActive("");
      setSelectedPath("");setSelectedPaths(new Set());await refresh();setStatus(`Moved ${topLevel.length} items to Trash`);
    }catch(e){report(e);}
  }
  async function trash(){if(file)await trashEntry({path:file.path,name:baseName(file.path),directory:false});}
  function copyToClipboard(entry:Entry,cut=false){setClipboard({entry,cut});setExplorerMenu(null);setStatus(`${cut?'Cut':'Copied'} ${entry.name}`);}
  async function pasteInto(parent:string){
    if(!clipboard)return;setExplorerMenu(null);
    const next=(parent?parent+"/":"")+clipboard.entry.name;
    if(next===clipboard.entry.path){report('Choose a different destination folder.');return;}
    try{
      if(clipboard.cut){
        const affected=state.current.tabs.filter(tab=>tab.path===clipboard.entry.path||(clipboard.entry.directory&&tab.path.startsWith(clipboard.entry.path+"/")));
        if(!await allowDiscard("Save before moving?",affected))return;
        await invoke('rename_file',{path:clipboard.entry.path,next});
        affected.forEach(tab=>monaco.editor.getModel(monaco.Uri.file(state.current.root+"/"+tab.path))?.dispose());
        setTabs(all=>all.filter(tab=>!affected.some(item=>item.path===tab.path)));if(affected.some(tab=>tab.path===state.current.active))setActive('');
        setClipboard(null);setStatus(`Moved ${clipboard.entry.name}`);
      }else{await invoke('copy_entry',{path:clipboard.entry.path,next});setStatus(`Pasted ${clipboard.entry.name}`);}
      await refresh(parent);setSelectedPath(next);setSelectedPaths(new Set([next]));setSelectedFolder(clipboard.entry.directory?next:parent);
    }catch(e){report(e);}
  }
  async function duplicateEntry(entry:Entry){setExplorerMenu(null);try{const next=await invoke<string>('duplicate_entry',{path:entry.path});await refresh(next.includes('/')?next.slice(0,next.lastIndexOf('/')):'');setSelectedPath(next);setSelectedPaths(new Set([next]));setStatus(`Duplicated ${entry.name}`);}catch(e){report(e);}}
  async function revealEntry(entry:Entry){setExplorerMenu(null);try{await invoke('reveal_in_finder',{path:entry.path});setStatus(`${revealLabel}: ${entry.name}`);}catch(e){report(e);}}
  async function moveEntry(entry:Entry,parent:string){
    const next=(parent?parent+"/":"")+entry.name;if(next===entry.path)return;
    if(entry.directory&&(parent===entry.path||parent.startsWith(entry.path+"/"))){report('A folder cannot be moved inside itself.');return;}
    const affected=state.current.tabs.filter(tab=>tab.path===entry.path||(entry.directory&&tab.path.startsWith(entry.path+"/")));
    if(!await allowDiscard("Save before moving?",affected))return;
    try{await invoke('rename_file',{path:entry.path,next});affected.forEach(tab=>monaco.editor.getModel(monaco.Uri.file(state.current.root+"/"+tab.path))?.dispose());setTabs(all=>all.filter(tab=>!affected.some(item=>item.path===tab.path)));if(affected.some(tab=>tab.path===state.current.active))setActive('');await refresh(parent);setSelectedPath(next);setSelectedPaths(new Set([next]));setSelectedFolder(entry.directory?next:parent);setStatus(`Moved ${entry.name} to ${parent||projectName}`);}catch(e){report(e);}
  }
  async function reload() {
    if(!file || !await allowDiscard("Reload from disk?",[file]))return;
    try{const text=await invoke<string>("read_file",{path:file.path});setTabs(all=>all.map(t=>t.path===file.path?{...t,text,original:text,external:false}:t));}catch(e){report(e);}
  }
  async function showGitDiff(path:string){
    try{
      const original=await invoke<string>("git_show",{path})??"";
      const open=state.current.tabs.find(tab=>tab.path===path);
      const modified=open?open.text:await invoke<string>("read_file",{path}).catch(()=>"");
      setDiff({path,original,modified:modified??""});setStatus("Diff · "+path+" · HEAD ↔ working tree");
    }catch(e){report(e);}
  }
  /** Diagnostics for files open in tabs only. */
  function openMarkers(){const open=new Set(state.current.tabs.map(tab=>monaco.Uri.file(state.current.root+"/"+tab.path).toString()));return monaco.editor.getModelMarkers({}).filter(marker=>open.has(marker.resource.toString()));}
  async function checkHealth(){
    setHealthRunning(true);
    try{const current=state.current;setHealth(await runHealth({root:current.root,openFiles:current.tabs.length+backgroundModels.size,unsaved:current.tabs.filter(dirty).length,errorMarkers:openMarkers().filter(m=>m.severity===8).length}));}
    finally{setHealthRunning(false);}
  }
  function openPalette(mode:"commands"|"files") { setPaletteScope(undefined); setPalette(mode==="commands"?">":""); }
  function searchEverywhere() { setPaletteScope("everywhere"); setPalette(""); }
  function recentFilesPalette() { setPaletteScope("recent"); setPalette(""); }
  useEffect(()=>{
    if(!root) return;
    setRecentProjects(list=>[{path:root,name:baseName(root),opened:Date.now()},...list.filter(item=>item.path.toLowerCase()!==root.toLowerCase())].slice(0,12));
  },[root]);
  useEffect(()=>saveRecentProjects(recentProjects),[recentProjects]);
  // Search Everywhere: tap Shift twice, like Android Studio. Any other key in between cancels it.
  const lastShift=useRef(0);
  useEffect(()=>{
    const down=(e:KeyboardEvent)=>{ if(e.key!=="Shift") lastShift.current=0; };
    const up=(e:KeyboardEvent)=>{
      if(e.key!=="Shift"||e.ctrlKey||e.metaKey||e.altKey) return;
      const now=performance.now();
      if(now-lastShift.current<400){ lastShift.current=0; if(!creation) searchEverywhere(); }
      else lastShift.current=now;
    };
    window.addEventListener("keydown",down,true);window.addEventListener("keyup",up,true);
    return()=>{window.removeEventListener("keydown",down,true);window.removeEventListener("keyup",up,true);};
  });
  /** Open the search panel, seeding it with the editor selection like VS Code does. */
  function openSearch(){
    const model=editor.current?.getModel(),selection=editor.current?.getSelection();
    const text=model&&selection&&!selection.isEmpty()?model.getValueInRange(selection):"";
    if(text&&!text.includes("\n"))setSearchSeed(seed=>({text,n:seed.n+1}));
    setPanel("search");setSidebar(true);
  }
  function gotoLine(line:number,column=1){const instance=editor.current;if(!instance)return;instance.revealLineInCenter(line);instance.setPosition({lineNumber:line,column});instance.focus();}
  async function beforeReplace(paths:string[],count:number){
    const choice=await ask(`Replace ${count} occurrence${count===1?"":"s"} in ${paths.length} file${paths.length===1?"":"s"}?`,["Cancel","Replace"],"Files are changed on disk. Unsaved editors for these files are saved first.");
    if(choice!=="Replace")return false;
    for(const tab of state.current.tabs.filter(tab=>paths.includes(tab.path)&&dirty(tab)))if(!await saveTab(tab.path))return false;
    return true;
  }
  async function afterReplace(paths:string[],count:number){
    const open=state.current.tabs.filter(tab=>paths.includes(tab.path));
    const fresh=await Promise.all(open.map(async tab=>[tab.path,await invoke<string>("read_file",{path:tab.path}).catch(()=>null)] as const));
    setTabs(all=>all.map(tab=>{const disk=fresh.find(([path])=>path===tab.path)?.[1];return disk==null?tab:{...tab,text:disk,original:disk,external:false};}));
    setStatus(`Replaced ${count} occurrence${count===1?"":"s"} in ${paths.length} file${paths.length===1?"":"s"}`);void refreshGit();
  }
  /** Auto save only clean saves: skip files that changed on disk, which need a manual decision. */
  async function autoSaveAll(){for(const tab of state.current.tabs.filter(tab=>dirty(tab)&&!tab.external))await saveTab(tab.path);}
  function newTerminal(){if(!root){setStatus("Open a workspace to start a terminal");return;}const id=terminalSequence.current++;setTerminals(all=>[...all,{id,name:`${shellName} ${all.length+1}`}]);setActiveTerminal(id);setBottom("terminal");setStatus("New terminal started");}
  /** The open file, its selection and (optionally) the editor's problems there, for Claude. */
  function editorContext(withProblems=false):EditorContext|undefined{
    const instance=editor.current,path=state.current.active,model=instance?.getModel();
    if(!instance||!model||!path||path.startsWith(PAGE_PREFIX))return undefined;
    const range=instance.getSelection();const text=range&&!range.isEmpty()?model.getValueInRange(range):"";
    const selection=text.trim()&&range?{text:text.slice(0,20000),startLine:range.startLineNumber,endLine:range.endLineNumber}:undefined;
    const [first,last]=selection?[selection.startLine,selection.endLine]:[1,model.getLineCount()];
    const problems=withProblems?monaco.editor.getModelMarkers({resource:model.uri}).filter(m=>m.severity>=monaco.MarkerSeverity.Warning&&m.startLineNumber>=first&&m.startLineNumber<=last).map(m=>({line:m.startLineNumber,message:m.message,severity:m.severity===monaco.MarkerSeverity.Error?"error":"warning"})):undefined;
    return {path,language:model.getLanguageId(),selection,problems};
  }
  function openConnect(){setConnectMounted(true);setConnectOpen(true);}
  function toggleConnect(){setConnectMounted(true);setConnectOpen(open=>!open);}
  /** Share the open file live, or send the selection to the room's chat. */
  function connectCommand(what:"share-file"|"send-selection"){openConnect();window.setTimeout(()=>window.dispatchEvent(new CustomEvent("veyra-connect",{detail:what})),0);}
  /** The open file, for Connect: its model, the editor showing it, and the selected text. */
  function editorSource():EditorSource{
    const instance=editor.current,model=instance?.getModel(),path=state.current.active;
    if(!instance||!model||!path||path.startsWith(PAGE_PREFIX))return null;
    const selection=instance.getSelection();
    return {path,language:languageFor(path),model,editor:instance,selection:selection&&!selection.isEmpty()?model.getValueInRange(selection):""};
  }
  function openClaude(){setClaudeMounted(true);setClaudeOpen(true);}
  function toggleClaude(){setClaudeMounted(true);setClaudeOpen(open=>!open);}
  /** Opens Claude with the selection attached: send=false puts the text in the box to finish, send=true sends it. */
  function askClaude(text:string,send:boolean,withProblems=false){const context=editorContext(withProblems);openClaude();setClaudeRequest({text,context,send,nonce:Date.now()});}
  const FIX_PROMPT="Fix the problems the editor reports here. Explain the cause in a sentence, then make the fix.";
  function toggleZen(){
    const saved=zenState.current;
    if(saved){zenState.current=null;setZen(false);setSidebar(saved.sidebar);setBottom(saved.bottom);setStatus("Left Zen mode");}
    else{zenState.current={sidebar,bottom};setZen(true);setSidebar(false);setBottom(null);setStatus("Zen mode · press Esc twice to leave");}
  }
  /** Editor zoom: a bigger or smaller font, with the line height scaled to match. step 0 resets both. */
  function zoom(step:number){
    const p=prefsRef.current;
    const fontSize=step===0?defaultPreferences.fontSize:Math.min(32,Math.max(8,p.fontSize+step));
    const lineHeight=step===0?defaultPreferences.lineHeight:Math.round(p.lineHeight*fontSize/p.fontSize);
    setPreferences(value=>({...value,fontSize,lineHeight}));setStatus(`Editor font size ${fontSize}`);
  }
  function reopenClosed(){
    const open=new Set(state.current.tabs.map(tab=>tab.path));
    closedTabs.current=closedTabs.current.filter(path=>!open.has(path));
    const path=closedTabs.current.shift();
    if(path)void openFile(path);else setStatus("No recently closed editors");
  }
  function togglePanel(){
    if(bottom){lastBottom.current=bottom;setBottom(null);return;}
    const last=lastBottom.current;
    if(last&&last!=="terminal")setBottom(last);else if(root)showTerminal();else setBottom("problems");
  }
  function toggleMarkdownPreview(){
    if(!/\.(md|markdown|mdx)$/i.test(state.current.active)){setStatus("Open a Markdown file to preview it");return;}
    setMdPreview(value=>!value);
  }
  function clearTerminal(){
    if(activeTerminal===null){setStatus("No terminal to clear");return;}
    window.dispatchEvent(new CustomEvent("veyra-terminal",{detail:{sessionId:activeTerminal,action:"clear"}}));
  }
  /** Menu items and shortcuts added in 0.13. On a Mac a menu shortcut can arrive as a key press and then a menu event: run it once. */
  function runExtra(id:string,source:"key"|"menu"){
    const extra:Record<string,()=>void>={"view.zen":toggleZen,"view.connect":toggleConnect,"view.zoomIn":()=>zoom(1),"view.zoomOut":()=>zoom(-1),"view.zoomReset":()=>zoom(0),"file.reopenClosed":reopenClosed,"view.panel":togglePanel,"view.markdownPreview":toggleMarkdownPreview,"terminal.clear":clearTerminal};
    const action=extra[id];if(!action)return false;
    const now=Date.now();
    if(source==="key")lastExtra.current={id,at:now};else if(lastExtra.current.id===id&&now-lastExtra.current.at<150)return true;
    action();return true;
  }
  function showTerminal() {if(!root){setStatus("Open a workspace to start a terminal");return;}if(!terminals.length)newTerminal();else{setActiveTerminal(current=>current??terminals[0].id);setBottom("terminal");}}
  function closeTerminal(id:number){void invoke("terminal_stop",{sessionId:id});setTerminals(all=>{const index=all.findIndex(item=>item.id===id);const next=all.filter(item=>item.id!==id);if(activeTerminal===id)setActiveTerminal(next[Math.min(index,next.length-1)]?.id??null);if(!next.length)setBottom(null);return next;});}
  function renameTerminal(id:number){const current=terminals.find(item=>item.id===id);if(!current)return;const name=window.prompt("Terminal name",current.name)?.trim();if(name)setTerminals(all=>all.map(item=>item.id===id?{...item,name}:item));}
  async function closeFolder(){if(!root||!await allowDiscard("Close workspace?"))return;terminals.forEach(item=>void invoke("terminal_stop",{sessionId:item.id}));stopLiveServer();setRoot("");state.current.root="";setTabs([]);setActive("");setTree({});setIndexed([]);setSelectedPath("");setSelectedPaths(new Set());setSelectedFolder("");setGit("");setDiff(null);setTerminals([]);setActiveTerminal(null);setBottom(null);void stopLanguageServers();resetProjectModels();monaco.editor.getModels().forEach(model=>model.dispose());setStatus("Workspace closed");}
  function editorAction(id:string){void editor.current?.getAction(id)?.run();editor.current?.focus();}
  function runActiveFile(){if(!file){setStatus("Open a file to run it");return;}let sessionId=activeTerminal;if(sessionId===null){sessionId=terminalSequence.current++;setTerminals([{id:sessionId,name:`${shellName} 1`}]);setActiveTerminal(sessionId);}setBottom("terminal");const quoted=quoteForShell(shellName,file.path);const extension=file.path.split('.').pop()?.toLowerCase();const command=extension==='py'?`${isWindows?"python":"python3"} ${quoted}`:extension==='js'||extension==='mjs'||extension==='cjs'?`node ${quoted}`:extension==='ts'||extension==='tsx'?`npx tsx ${quoted}`:extension==='rs'?'cargo run':extension==='sh'?`bash ${quoted}`:extension==='ps1'?`& ${quoted}`:extension==='go'?`go run ${quoted}`:'';if(!command){setStatus("No runner configured for ."+(extension||"file"));return;}window.setTimeout(()=>void invoke("terminal_write",{sessionId,data:command+"\r"}).catch(report),450);setStatus("Running "+file.path);}
  // Smooth sidebar: it slides open and closed, and switching panels eases the new content in.
  useLayoutEffect(()=>{if(sidebarStarted.current&&sidebarMounted&&sidebarRef.current)void animatePanel(sidebarRef.current,true,"left");},[sidebarMounted]);
  useLayoutEffect(()=>{
    sidebarOpen.current=sidebar;
    if(!sidebarStarted.current){sidebarStarted.current=true;return;}
    if(sidebar){if(sidebarMounted&&sidebarRef.current)void animatePanel(sidebarRef.current,true,"left");else setSidebarMounted(true);return;}
    void animatePanel(sidebarRef.current,false,"left").then(()=>{if(!sidebarOpen.current)setSidebarMounted(false);});
  },[sidebar]);
  useEffect(()=>{if(root)setSidebar(true);},[root]);
  useEffect(()=>{if(!panelStarted.current){panelStarted.current=true;return;}revealChildren(sidebarRef.current,":scope > :not(.sidebar-heading)");},[panel]);
  /** Live Server: serve the folder and open `path` (an HTML file) or the folder's index in the browser. */
  function openLive(path:string){if(!state.current.root){setStatus("Open a folder to use Live Server");return;}void goLive(path).then(info=>setStatus(`Live Server: ${info.page}`)).catch(report);}
  function stopLive(){void goOffline().then(()=>setStatus("Live Server stopped")).catch(report);}
  useEffect(()=>{setLiveActive(active);},[active]);
  const commands = [
    {name:'Support Veyra',shortcut:'',run:()=>setSupportOpen(true)},
    {name:"Open folder",shortcut:"⌘O",run:chooseFolder},
    {name:"Search everywhere",shortcut:"⇧⇧",run:searchEverywhere},{name:"Recent files",shortcut:"⌘E",run:recentFilesPalette},
    {name:"Show TODO",shortcut:"",run:()=>setBottom("todo")},
    ...recentProjects.filter(item=>item.path!==root).slice(0,8).map(item=>({name:"Open recent project: "+item.name,shortcut:"",run:()=>openRecentProject(item.path)})),{name:"New file",shortcut:"⌘N",run:()=>create()},
    {name:"Save file",shortcut:"⌘S",run:()=>saveTab()},{name:"Save all",shortcut:"⇧⌘S",run:saveAll},
    {name:"Find in file",shortcut:"⌘F",run:()=>editor.current?.getAction("actions.find")?.run()},
    {name:"Replace in file",shortcut:"⌥⌘F",run:()=>editor.current?.getAction("editor.action.startFindReplaceAction")?.run()},
    {name:"Format document",shortcut:"⇧⌥F",run:()=>editor.current?.getAction("editor.action.formatDocument")?.run()},
    {name:"Reload file from disk",shortcut:"",run:reload},{name:"Rename file",shortcut:"",run:rename},
    {name:"Move file to Trash",shortcut:"",run:trash},{name:"Open terminal",shortcut:"⌃`",run:showTerminal},
    {name:"Toggle split editor",shortcut:"",run:()=>setSplit(!split)},{name:"Connect: Open live rooms",shortcut:"",run:openConnect},{name:"Connect: Share this file live",shortcut:"",run:()=>connectCommand("share-file")},{name:"Connect: Send selection to chat",shortcut:"",run:()=>connectCommand("send-selection")},{name:"Toggle Zen mode",shortcut:"⌘K Z",run:toggleZen},{name:"Zoom in",shortcut:"⌘=",run:()=>zoom(1)},{name:"Zoom out",shortcut:"⌘-",run:()=>zoom(-1)},{name:"Reset zoom",shortcut:"⌘0",run:()=>zoom(0)},{name:"Reopen closed editor",shortcut:"⇧⌘T",run:reopenClosed},{name:"Toggle panel",shortcut:"⌘J",run:togglePanel},{name:"Markdown: Open preview to the side",shortcut:"⇧⌘V",run:toggleMarkdownPreview},{name:"Terminal: Clear",shortcut:"",run:clearTerminal},{name:"Claude Code: Open",shortcut:"⌥⌘C",run:openClaude},{name:"Claude Code: Ask about the selection",shortcut:"⌥⌘K",run:()=>askClaude("",false)},{name:"Claude Code: Fix problems in this file",shortcut:"",run:()=>askClaude(FIX_PROMPT,true,true)},{name:"Toggle sidebar",shortcut:"⌘B",run:()=>setSidebar(v=>!v)},{name:"New terminal",shortcut:"⌃⇧`",run:newTerminal},{name:"Search in files",shortcut:"⇧⌘F",run:openSearch},{name:"Toggle word wrap",shortcut:"⌥Z",run:()=>setPreferences(p=>({...p,wrap:!p.wrap}))},{name:"Toggle minimap",shortcut:"",run:()=>setPreferences(p=>({...p,minimap:!p.minimap}))},{name:"Toggle light / dark theme",shortcut:"",run:()=>setPreferences(p=>({...p,light:!p.light}))},{name:"Go to line",shortcut:"⌃G",run:()=>setPalette(":")},{name:"Go to symbol in editor",shortcut:"⇧⌘O",run:()=>setPalette("@")},{name:"Show source control",shortcut:"⌃⇧G",run:()=>{setPanel("git");setSidebar(true);void refreshGit();}},{name:"Show health monitor",shortcut:"",run:()=>{setPanel("health");setSidebar(true);void checkHealth();}},{name:"Close folder",shortcut:"",run:closeFolder},{name:"Settings",shortcut:"⌘,",run:()=>{setPanel("settings");setSidebar(true);}},{name:"Check for updates",shortcut:"",run:()=>setUpdateCheck(n=>n+1)},{name:"Start debugging",shortcut:"F5",run:()=>void debugKey(new KeyboardEvent("keydown",{key:"F5"}))},{name:"Toggle breakpoint",shortcut:"F9",run:()=>toggleBreakpointAtCursor(editor.current,state.current.active)},{name:"Stop debugging",shortcut:"⇧F5",run:()=>void stopDebugging()},{name:"Show Run and Debug",shortcut:"",run:()=>{setPanel("debug");setSidebar(true);}},{name:"Live Server: Open with Live Server",shortcut:"Alt+L Alt+O",run:()=>openLive(state.current.active)},{name:"Live Server: Stop Live Server",shortcut:"Alt+L Alt+C",run:stopLive},
  ];
  const paletteCommands:PaletteCommand[]=commands.map(command=>({...command,id:command.name}));

  useEffect(()=>{localStorage.setItem("veyra.preferences",JSON.stringify(preferences));},[preferences]);
  useEffect(()=>{invoke<{os:string;shell:string}|null>("platform_info").then(info=>{if(info?.shell)setShellName(info.shell);}).catch(()=>{});},[]);
  // Auto save: after a delay once edits settle, or when focus leaves the window or the editor tab.
  useEffect(()=>{if(preferences.autoSave!=="afterDelay"||!tabs.some(tab=>dirty(tab)&&!tab.external))return;const timer=window.setTimeout(()=>void autoSaveAll(),preferences.autoSaveDelay);return()=>clearTimeout(timer);},[tabs,preferences.autoSave,preferences.autoSaveDelay]);
  useEffect(()=>{if(preferences.autoSave!=="onFocusChange")return;const blur=()=>void autoSaveAll();window.addEventListener("blur",blur);return()=>window.removeEventListener("blur",blur);},[preferences.autoSave]);
  const previousActive=useRef("");
  useEffect(()=>{const previous=previousActive.current;previousActive.current=active;if(preferences.autoSave==="onFocusChange"&&previous&&previous!==active){const tab=state.current.tabs.find(item=>item.path===previous);if(tab&&dirty(tab)&&!tab.external)void saveTab(previous);}},[active]);
  // Autocomplete: language snippets and AI ghost text (registered once), plus project files for cross-file IntelliSense.
  useEffect(()=>{registerLanguageCompletions();},[]);
  useEffect(()=>{if(!root||!indexed.length)return;const timer=window.setTimeout(()=>void syncProjectModels(root,indexed,path=>invoke<string>("read_file",{path})),1500);return()=>clearTimeout(timer);},[root,indexed]);
  // Terminal tools (Claude Code): open a new terminal tab in the project and run the tool or its installer there.
  useEffect(()=>{
    const run=(event:Event)=>{
      const request=(event as CustomEvent<TerminalRequest>).detail;
      if(!state.current.root){setStatus(`Open a folder first: ${request.name} runs in your project`);return;}
      const shell=shellRef.current,powershell=/pwsh|powershell/i.test(shell),cmd=/^cmd$/i.test(shell);
      const command=request.script==="install-claude-code"
        ?(cmd?"curl -fsSL https://claude.ai/install.cmd -o install.cmd && install.cmd && del install.cmd":powershell?"irm https://claude.ai/install.ps1 | iex":"curl -fsSL https://claude.ai/install.sh | bash")
        :(powershell?"& ":"")+quoteForShell(shell,request.program||"")+(request.args?.length?" "+request.args.join(" "):"");
      const id=terminalSequence.current++;
      setTerminals(all=>[...all,{id,name:request.name}]);setActiveTerminal(id);setBottom("terminal");
      // The shell starts when its tab mounts; keep trying briefly until it accepts input.
      let attempts=0;
      const send=()=>void invoke("terminal_write",{sessionId:id,data:command+"\r"}).catch(()=>{if(++attempts<20)window.setTimeout(send,300);else setStatus("The terminal didn't start: try again");});
      window.setTimeout(send,600);
    };
    window.addEventListener("veyra-run-in-terminal",run);return()=>window.removeEventListener("veyra-run-in-terminal",run);
  },[]);
  // Debugger: it reveals paused lines in the editor and saves files before starting; breakpoints are per project.
  useEffect(()=>{setDebugHost({root:()=>state.current.root,reveal:(path,line)=>void openFile(path,line),saveAll:async()=>{await saveAll();}});},[]);
  useEffect(()=>{setBreakpointRoot(root);if(!root)void stopDebugging();},[root]);
  // Language servers (web tools): started per workspace when a matching file opens.
  // Veyra's own extensions, built in: Error Lens, Auto Rename Tag, Path IntelliSense and npm IntelliSense.
  useEffect(()=>{startErrorLens();startAutoRenameTag();startPathIntellisense();startNpmIntellisense();},[]);
  useEffect(()=>{setProject(root,indexed);},[root,indexed]);
  useEffect(()=>{initLanguageTools({
    root:()=>state.current.root,
    openFile:(path,line,column)=>void openFile(path,line,column),
    ensureOpen:ensureOpen,
    notify:message=>setStatus(message),
  });},[]);
  useEffect(()=>{if(root)ensureServers();},[root]);
  // Edits made to a model outside the active editor (rename, quick fixes, formatting) must reach its tab, or saving would lose them.
  useEffect(()=>{
    const subscriptions=new Map<string,monaco.IDisposable>();
    const watch=(model:monaco.editor.ITextModel)=>{
      if(subscriptions.has(model.id))return;
      subscriptions.set(model.id,model.onDidChangeContent(()=>{
        const rootPath=monaco.Uri.file(state.current.root).path,path=model.uri.path;
        if(!path.startsWith(rootPath+"/"))return;
        const relative=decodeURIComponent(path.slice(rootPath.length+1)),text=model.getValue();
        setTabs(all=>all.some(tab=>tab.path===relative&&tab.text!==text)?all.map(tab=>tab.path===relative?{...tab,text}:tab):all);
      }));
      model.onWillDispose(()=>{subscriptions.get(model.id)?.dispose();subscriptions.delete(model.id);});
    };
    monaco.editor.getModels().forEach(watch);
    const created=monaco.editor.onDidCreateModel(watch);
    return()=>{created.dispose();subscriptions.forEach(subscription=>subscription.dispose());};
  },[]);
  // Health: passive monitoring from launch, a full check shortly after start and then every minute.
  useEffect(()=>{startMonitor();const first=window.setTimeout(()=>void checkHealth(),2500);const timer=window.setInterval(()=>{if(document.visibilityState==="visible")void checkHealth();},60000);return()=>{clearTimeout(first);clearInterval(timer);};},[]);
  // Git: keep status fresh like VS Code (poll while visible, and whenever the window regains focus).
  useEffect(()=>{
    if(!root)return;
    const timer=window.setInterval(()=>{if(document.visibilityState==="visible")void refreshGit();},10000);
    const focus=()=>{void refresh();};window.addEventListener("focus",focus);
    return()=>{clearInterval(timer);window.removeEventListener("focus",focus);};
  },[root]);
  // A new commit, checkout or stash changes HEAD, so cached HEAD contents are stale.
  useEffect(()=>{headCache.current.clear();},[git]);
  // Gutter markers: added (green), modified (blue) and deleted (red) lines against HEAD.
  useEffect(()=>{
    const instance=editor.current;if(!instance||!file)return;
    if(!preferences.gitGutter){gitDecorationIds.current?.clear();return;}
    const path=file.path,text=file.text,code=decorations.files.get(path);
    const timer=window.setTimeout(async()=>{
      const clear=()=>gitDecorationIds.current?.clear();
      if(!git||code==="U"||code==="A"||path.includes("..")){clear();return;}
      // Empty HEAD content for a file Git reports as clean means it is ignored, so it gets no markers.
      if(!headCache.current.has(path)){try{const head=await invoke<string>("git_show",{path})??"";headCache.current.set(path,!head&&!code?null:head);}catch{headCache.current.set(path,null);}}
      const head=headCache.current.get(path);
      if(head==null||state.current.active!==path){if(head==null)clear();return;}
      const changes=lineChanges(head,text)||[];
      const decorationsList=changes.map(change=>({range:new monaco.Range(change.start,1,change.end,1),options:{isWholeLine:true,linesDecorationsClassName:"git-gutter git-gutter-"+change.kind,overviewRuler:{color:change.kind==="added"?"#4fb286":change.kind==="deleted"?"#e06c75":"#5aa5e6",position:monaco.editor.OverviewRulerLane.Left}}}));
      if(gitDecorationIds.current)gitDecorationIds.current.set(decorationsList);else gitDecorationIds.current=instance.createDecorationsCollection(decorationsList);
    },250);
    return()=>clearTimeout(timer);
  },[file?.path,file?.text,git,decorations,preferences.gitGutter]);
  useEffect(()=>{void invoke("set_dirty",{dirty:countDirty>0});},[countDirty]);
  useEffect(()=>{
    const unlisten=listen("confirm-quit",async()=>{if(modalRef.current)return;if(await allowDiscard("Quit Veyra?"))void invoke("quit");});
    return ()=>{void unlisten.then(f=>f());};
  },[]);
  useEffect(()=>{
    const handle=(id:string)=>{
      const panels:Record<string,string>={"view.explorer":"files","view.search":"search","view.git":"git","view.extensions":"extensions"};
      if(panels[id]){setPanel(panels[id]);setSidebar(true);if(id==='view.git')void refreshGit();return;}
      const actions:Record<string,string>={"edit.undo":"undo","edit.redo":"redo","edit.cut":"editor.action.clipboardCutAction","edit.copy":"editor.action.clipboardCopyAction","edit.paste":"editor.action.clipboardPasteAction","edit.selectAll":"editor.action.selectAll","edit.find":"actions.find","edit.replace":"editor.action.startFindReplaceAction","edit.toggleLineComment":"editor.action.commentLine","edit.toggleBlockComment":"editor.action.blockComment","selection.expand":"editor.action.smartSelect.expand","selection.shrink":"editor.action.smartSelect.shrink","selection.copyUp":"editor.action.copyLinesUpAction","selection.copyDown":"editor.action.copyLinesDownAction","selection.moveUp":"editor.action.moveLinesUpAction","selection.moveDown":"editor.action.moveLinesDownAction","selection.cursorAbove":"editor.action.insertCursorAbove","selection.cursorBelow":"editor.action.insertCursorBelow","selection.nextMatch":"editor.action.addSelectionToNextFindMatch","selection.allMatches":"editor.action.selectHighlights","go.symbol":"editor.action.quickOutline","go.definition":"editor.action.revealDefinition","go.references":"editor.action.goToReferences","go.line":"editor.action.gotoLine","go.nextProblem":"editor.action.marker.next","go.previousProblem":"editor.action.marker.prev"};
      if(actions[id]){editorAction(actions[id]);return;}
      if(runExtra(id,"menu"))return;if(id==='file.new')void create();else if(id==='file.open')void chooseFolder();else if(id==='file.save')void saveTab();else if(id==='file.saveAll')void saveAll();else if(id==='file.closeEditor')void closeTab(state.current.active);else if(id==='file.closeFolder')void closeFolder();else if(id==='edit.findFiles')openSearch();else if(id==='view.palette'||id==='help.commands')openPalette('commands');else if(id==='go.file')openPalette('files');else if(id==='view.problems')setBottom('problems');else if(id==='view.todo')setBottom('todo');else if(id==='view.gitGraph'){setPanel('git');setSidebar(true);void refreshGit();}else if(id==='view.terminal')showTerminal();else if(id==='terminal.new')newTerminal();else if(id==='view.wordWrap')setPreferences(value=>({...value,wrap:!value.wrap}));else if(id==='view.split')setSplit(value=>!value);else if(id==='run.active'||id==='terminal.runActive')runActiveFile();else if(id==='run.debug')void debugKey(new KeyboardEvent("keydown",{key:"F5"}));else if(id==='run.breakpoint')editorAction('editor.debug.action.toggleBreakpoint');else if(id==='help.shortcuts')setStatus('Keyboard shortcuts are shown in the native menus');else if(id==='help.updates')setUpdateCheck(n=>n+1);else if(id==='help.about')setStatus('Veyra Studio · local-first AI code editor');
    };const unlisten=listen<string>("menu-command",event=>handle(event.payload));const local=(event:Event)=>handle((event as CustomEvent<string>).detail);window.addEventListener("veyra-menu",local);return()=>{window.removeEventListener("veyra-menu",local);void unlisten.then(dispose=>dispose());};
  });
  useEffect(()=>{
    const key=(e:KeyboardEvent)=>{
      if(creation)return;
      if(/^F(5|9|10|11)$/.test(e.key)&&!e.altKey){e.preventDefault();e.stopPropagation();void debugKey(e);return;}
      if(e.key==="Escape"&&zen){const now=Date.now();if(now-lastEscape.current<600){lastEscape.current=0;toggleZen();}else lastEscape.current=now;}
      if(e.key==="Escape"){setPalette(null);setDiff(null);setSupportOpen(false);setExplorerMenu(null);return;}
      // File shortcuts (Delete, Ctrl/Cmd+A/C/X/V/D) apply only in the file tree, never while typing in a text field:
      // otherwise Backspace in the Extensions search or a commit message moved the selected file to the Trash (#2).
      const target=e.target as HTMLElement|null;
      const typing=!!target&&(target.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
      const explorerFocused=!typing&&!!target?.closest?.('.tree')&&selectedEntry;
      if(explorerFocused&&(e.key==="Backspace"||e.key==="Delete")){e.preventDefault();void trashEntries(selectedEntries.length?selectedEntries:[selectedEntry]);return;}
      if(!(e.metaKey||e.ctrlKey))return;
      const k=e.key.toLowerCase();
      // Zoom (Ctrl/Cmd + = - 0), Reopen Closed Editor (Ctrl/Cmd+Shift+T), Toggle Panel (Ctrl/Cmd+J), Markdown Preview (Ctrl/Cmd+Shift+V).
      // The editor's own text box counts as typing for file shortcuts, but not for these.
      const inTerminal=!!target?.closest?.('.terminal-panel');const inText=typing&&!target?.closest?.('.monaco-editor');
      const extra=e.altKey?"":(e.code==="Equal"||e.code==="NumpadAdd")?"view.zoomIn":(e.code==="Minus"||e.code==="NumpadSubtract")?"view.zoomOut":(e.code==="Digit0"||e.code==="Numpad0")&&!e.shiftKey?"view.zoomReset":
        k==="t"&&e.shiftKey?"file.reopenClosed":k==="j"&&!e.shiftKey&&!inText?"view.panel":k==="v"&&e.shiftKey&&!inText&&!inTerminal?"view.markdownPreview":"";
      if(extra){e.preventDefault();e.stopPropagation();runExtra(extra,"key");return;}
      if(explorerFocused&&k==='a'){e.preventDefault();setSelectedPaths(new Set(visibleEntries().map(entry=>entry.path)));setStatus(`Selected ${visibleEntries().length} items`);return;}
      if(explorerFocused&&['c','x','v','d'].includes(k)){
        e.preventDefault();e.stopPropagation();
        if(k==='c')copyToClipboard(selectedEntry,false);if(k==='x')copyToClipboard(selectedEntry,true);
        if(k==='v')void pasteInto(selectedEntry.directory?selectedEntry.path:(selectedEntry.path.includes('/')?selectedEntry.path.slice(0,selectedEntry.path.lastIndexOf('/')):''));
        if(k==='d')void duplicateEntry(selectedEntry);return;
      }
      if(["s","o","p","n","b",",","w","e"].includes(k)&&!(k==="e"&&e.shiftKey)){e.preventDefault();e.stopPropagation();}
      if(k==="e"&&!e.shiftKey)recentFilesPalette();
      if(k==="s")void (e.shiftKey?saveAll():saveTab());
      if(k==="o")void chooseFolder();
      if(k==="n")void create();
      if(k==="p")openPalette(e.shiftKey?"commands":"files");
      if(k==="b")setSidebar(v=>!v);
      if(k===","){setPanel("settings");setSidebar(true);}
      if(k==="w")void closeTab(state.current.active);
      if(k==="f"&&e.shiftKey){e.preventDefault();openSearch();}
    };
    window.addEventListener("keydown",key,true);return()=>window.removeEventListener("keydown",key,true);
  });
  useEffect(()=>{
    const check=async()=>{
      if(diskCheckRunning.current||document.visibilityState!=="visible")return;
      const {tabs,root}=state.current;
      if(!root)return;
      diskCheckRunning.current=true;
      try{
        const results=await Promise.all(tabs.map(async tab=>{
          if(saving.current.has(tab.path))return null;
          try{return {path:tab.path,disk:await invoke<string>("read_file",{path:tab.path})};}
          catch{return null;}
        }));
        if(state.current.root!==root)return;
        const disks=new Map(results.filter((item):item is NonNullable<typeof item>=>item!==null).map(item=>[item.path,item.disk]));
        setTabs(all=>{
          let changed=false;
          const next=all.map(tab=>{
            const disk=disks.get(tab.path);if(disk===undefined||saving.current.has(tab.path))return tab;
            if(dirty(tab)){const external=disk!==tab.original;if(external===!!tab.external)return tab;changed=true;return {...tab,external};}
            if(disk===tab.original&&!tab.external)return tab;
            changed=true;return {...tab,text:disk,original:disk,external:false};
          });
          return changed?next:all;
        });
      }finally{diskCheckRunning.current=false;}
    };
    diskCheck.current=check;const timer=setInterval(check,8000);return()=>clearInterval(timer);
  },[]);
  useEffect(()=>{
    if(!file){setSymbols([]);return;}
    const text=file.text;
    const timer=window.setTimeout(()=>setSymbols(text.split("\n").flatMap((line,i)=>{
        const match=line.match(/(?:function|class|interface|type|def|fn|struct|enum)\s+(\w+)/) || line.match(/(?:export\s+)?(?:const|let)\s+(\w+)\s*=/);
        return match?[{name:match[1],line:i+1}]:[];
      }).slice(0,80)),250);
    return()=>clearTimeout(timer);
  },[file?.text]);
  const mounted: OnMount = (instance) => {
    editor.current=instance;gitDecorationIds.current=null;
    instance.onDidChangeCursorPosition(e=>{clearTimeout(cursorTimer.current);cursorTimer.current=window.setTimeout(()=>setPosition(e.position),80);});
    instance.addCommand(monaco.KeyMod.CtrlCmd|monaco.KeyCode.KeyS,()=>void saveTab());
    const debugging=attachDebugging(instance,()=>state.current.active);instance.onDidDispose(()=>debugging.dispose());
    // Live Server, with the same shortcuts as Live Server for VS Code: Alt+L Alt+O to open, Alt+L Alt+C to stop.
    instance.addAction({id:'veyra.live.open',label:'Open with Live Server',precondition:'editorLangId == html',contextMenuGroupId:'navigation',contextMenuOrder:2,run:()=>openLive(state.current.active)});
    instance.addAction({id:'veyra.live.go',label:'Live Server: Go Live',keybindings:[monaco.KeyMod.chord(monaco.KeyMod.Alt|monaco.KeyCode.KeyL,monaco.KeyMod.Alt|monaco.KeyCode.KeyO)],run:()=>openLive(state.current.active)});
    instance.addAction({id:'veyra.live.stop',label:'Live Server: Stop',keybindings:[monaco.KeyMod.chord(monaco.KeyMod.Alt|monaco.KeyCode.KeyL,monaco.KeyMod.Alt|monaco.KeyCode.KeyC)],run:()=>stopLive()});
    // Claude Code: ask about the selection, or fix what the editor reports.
    instance.onDidChangeCursorSelection(()=>{clearTimeout(claudeTimer.current);claudeTimer.current=window.setTimeout(()=>setClaudeContext(editorContext()),200);});
    instance.addAction({id:'veyra.claude.ask',label:'Ask Claude About This',contextMenuGroupId:'navigation',contextMenuOrder:0.5,keybindings:[monaco.KeyMod.CtrlCmd|monaco.KeyMod.Alt|monaco.KeyCode.KeyK],run:()=>askClaude("",false)});
    // Zen mode: Ctrl/Cmd+K Z, as in VS Code.
    instance.addAction({id:'veyra.zen',label:'Toggle Zen Mode',keybindings:[monaco.KeyMod.chord(monaco.KeyMod.CtrlCmd|monaco.KeyCode.KeyK,monaco.KeyCode.KeyZ)],run:()=>{window.dispatchEvent(new CustomEvent("veyra-menu",{detail:"view.zen"}));}});
    instance.addAction({id:'veyra.connect.send',label:'Send to Veyra Connect Chat',contextMenuGroupId:'navigation',contextMenuOrder:0.7,run:()=>connectCommand("send-selection")});
    instance.addAction({id:'veyra.claude.fix',label:'Fix with Claude',contextMenuGroupId:'navigation',contextMenuOrder:0.6,run:()=>askClaude(FIX_PROMPT,true,true)});
    instance.focus();
  };
  // Invite links (veyra://connect/<code>) open Veyra Connect and join that room.
  useEffect(()=>{
    const handle=(urls:string[]|null)=>{const code=(urls||[]).map(parseRoomCode).find(Boolean);if(code){setConnectMounted(true);setConnectOpen(true);setConnectJoin({code,nonce:Date.now()});}};
    void deepLinks().then(handle).catch(()=>{});
    const stop=onOpenUrl(handle).catch(()=>null);
    return()=>{void stop.then(unlisten=>unlisten?.());};
  },[]);
  // Ctrl+Alt+C (⌥⌘C) shows or hides Claude Code. (Ctrl+Esc, the Claude Code shortcut in VS Code, opens the Start menu on Windows.)
  useEffect(()=>{
    const key=(e:KeyboardEvent)=>{if((e.ctrlKey||e.metaKey)&&e.altKey&&!e.shiftKey&&e.code==="KeyC"){e.preventDefault();e.stopPropagation();toggleClaude();}};
    window.addEventListener("keydown",key,true);return()=>window.removeEventListener("keydown",key,true);
  },[]);
  // The chip in the Claude panel follows the file you switch to.
  useEffect(()=>{const timer=window.setTimeout(()=>setClaudeContext(editorContext()),120);return()=>clearTimeout(timer);},[active]);
  function visibleEntries(parent=""):Entry[]{return (tree[parent]||[]).flatMap(entry=>[entry,...(entry.directory&&expanded.has(entry.path)?visibleEntries(entry.path):[])]);}
  function selectEntry(entry:Entry,event:React.MouseEvent){
    if(event.metaKey||event.ctrlKey){setSelectedPaths(previous=>{const next=new Set(previous);if(next.has(entry.path))next.delete(entry.path);else next.add(entry.path);return next;});setSelectedPath(entry.path);return true;}
    if(event.shiftKey&&selectedPath){const visible=visibleEntries(),start=visible.findIndex(item=>item.path===selectedPath),end=visible.findIndex(item=>item.path===entry.path);if(start>=0&&end>=0)setSelectedPaths(new Set(visible.slice(Math.min(start,end),Math.max(start,end)+1).map(item=>item.path)));return true;}
    setSelectedPaths(new Set([entry.path]));setSelectedPath(entry.path);return false;
  }
  function treeItems(parent="",depth=0): React.ReactNode {
    return (tree[parent]||[]).map(entry=><div key={entry.path}>
      <div draggable className={"explorer-entry "+(selectedPaths.has(entry.path)||selectedPath===entry.path?"selected ":"")+(dragging?.path===entry.path?"dragging ":"")+(dragTarget===entry.path?"drag-target":"")} onDragStart={event=>{setDragging(entry);event.dataTransfer.effectAllowed='move';event.dataTransfer.setData('text/plain',entry.path);}} onDragEnd={()=>{setDragging(null);setDragTarget("");}} onDragOver={event=>{if(entry.directory&&dragging&&dragging.path!==entry.path){event.preventDefault();event.dataTransfer.dropEffect='move';setDragTarget(entry.path);}}} onDragLeave={()=>{if(dragTarget===entry.path)setDragTarget("");}} onDrop={event=>{event.preventDefault();const moving=dragging;setDragging(null);setDragTarget("");if(entry.directory&&moving)void moveEntry(moving,entry.path);}} onContextMenu={event=>{event.preventDefault();event.stopPropagation();if(!selectedPaths.has(entry.path)){setSelectedPaths(new Set([entry.path]));setSelectedPath(entry.path);}if(entry.directory)setSelectedFolder(entry.path);setExplorerMenu({x:event.clientX,y:event.clientY,entry});}}>
      <button className={"tree-row "+(active===entry.path?"active ":"")+(decorations.files.has(entry.path)?"git-"+decorations.files.get(entry.path):decorations.folders.has(entry.path)?"git-folder":"")} aria-pressed={selectedPaths.has(entry.path)||selectedPath===entry.path} aria-expanded={entry.directory?expanded.has(entry.path):undefined} style={{paddingLeft:12+depth*14}} title={entry.path} onClick={event=>{if(selectEntry(entry,event))return;entry.directory?void toggleFolder(entry.path):void openFile(entry.path);}}>
        {entry.directory?<>{expanded.has(entry.path)?<ChevronDown size={12}/>:<ChevronRight size={12}/>}<DimensionalIcon path={entry.path} directory open={expanded.has(entry.path)}/></>:<><span className="tree-indent"/><IconFile path={entry.path}/></>}
        <span>{entry.name}</span>{tabs.some(t=>t.path===entry.path&&dirty(t))&&<i className="dirty-dot"/>}{decorations.files.has(entry.path)?<em className="git-badge" title={{M:"Modified",A:"Added",D:"Deleted",U:"Untracked",R:"Renamed"}[decorations.files.get(entry.path)!]||"Changed"}>{decorations.files.get(entry.path)}</em>:decorations.folders.has(entry.path)&&!expanded.has(entry.path)?<em className="git-dot" title="Contains changes"/>:null}
      </button>{entry.directory&&<div className="folder-actions"><button aria-label={"New file in "+entry.path} title="New file here" onClick={()=>create(false,entry.path)}><FilePlus2 size={13}/></button><button aria-label={"New folder in "+entry.path} title="New folder here" onClick={()=>create(true,entry.path)}><FolderPlus size={13}/></button></div>}</div>{entry.directory&&expanded.has(entry.path)&&<div className="tree-children">{treeItems(entry.path,depth+1)}{tree[entry.path]?.length===0&&<button className="empty-folder" style={{paddingLeft:35+depth*14}} onClick={()=>create(false,entry.path)}>Empty folder · create a file</button>}</div>}
    </div>);
  }
  const modelUri = file?monaco.Uri.file(root+"/"+file.path).toString():"";
  const editorOptions=useMemo<monaco.editor.IStandaloneEditorConstructionOptions>(()=>({fontSize:preferences.fontSize,fontFamily:preferences.fontFamily,fontLigatures:preferences.ligatures,lineHeight:preferences.lineHeight,automaticLayout:true,minimap:{enabled:preferences.minimap},wordWrap:preferences.wrap?"on":"off",padding:{top:18},smoothScrolling:true,scrollBeyondLastLine:false,bracketPairColorization:{enabled:true},guides:{bracketPairs:preferences.bracketGuides,indentation:true},tabSize:preferences.tabSize,insertSpaces:preferences.insertSpaces,lineNumbers:preferences.lineNumbers,renderWhitespace:preferences.renderWhitespace,cursorStyle:preferences.cursorStyle,cursorBlinking:preferences.cursorBlinking,cursorSmoothCaretAnimation:preferences.smoothCaret?"on":"off",rulers:rulerColumns(preferences.rulers),renderLineHighlight:"all",glyphMargin:true,stickyScroll:{enabled:preferences.stickyScroll},quickSuggestions:{other:true,comments:false,strings:true},suggestOnTriggerCharacters:true,wordBasedSuggestions:"allDocuments",tabCompletion:"on",snippetSuggestions:"inline",suggest:{preview:true,showWords:true,showSnippets:true,showKeywords:true},inlineSuggest:{enabled:false},parameterHints:{enabled:true}}),[preferences]);
  return <main style={workspaceTheme} className={"app "+((selectedTheme?themeLight:preferences.light)?"light":"")+(selectedTheme?' extension-themed':'')+(zen?' zen':'')}>
    <header className={"toolbar"+(customTitleBar?" titlebar":"")} data-tauri-drag-region style={{"--project":root?PROJECT_COLORS[[...projectName].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7)%PROJECT_COLORS.length]:"#5a5d63"} as CSSProperties}>
      {customTitleBar&&<MainMenu/>}<div className="identity" data-tauri-drag-region><span className="brand-gem"><img src="/veyra.png" alt="Veyra"/></span>
        <button className="project-widget" title={root?"Open another folder":"Open a folder"} onClick={chooseFolder}><span className="project-badge">{(root?projectName:"Veyra").replace(/[^a-z0-9]/gi,"").slice(0,2).toUpperCase()||"VS"}</span><span className="workspace-name">{root?projectName:"Workspace"}</span><ChevronDown size={13}/></button>
        {root&&<button className="vcs-widget" title="Branch and commit" aria-label={"Branch "+(branchInfo.name||"none")} onClick={()=>{setPanel("git");setSidebar(true);void refreshGit();}}><GitBranch size={14}/><span>{branchInfo.name||"No branch"}</span>{decorations.files.size>0&&<span className="status-changes">{decorations.files.size}</span>}<ChevronDown size={13}/></button>}
      </div>
      <div className="toolbar-spacer" data-tauri-drag-region/>
      <div className="toolbar-actions"><div className="run-widget"><button className="icon-button run" title={"Run and Debug · "+debugKeys.start} aria-label="Open the run and debug view" onClick={()=>{setPanel('debug');setSidebar(true);}}><Play size={16}/></button><button className="icon-button debug" title="Debug console" aria-label="Show the debug console" onClick={()=>setBottom("debug")}><Bug size={16}/></button></div><button className="icon-button" title={"Toggle sidebar · "+keys("⌘B")} onClick={()=>setSidebar(!sidebar)}><PanelLeft size={17}/></button><button className={"icon-button "+(bottom?"selected":"")} title="Toggle bottom panel" onClick={()=>bottom?setBottom(null):showTerminal()}><PanelBottom size={17}/></button><button className={"icon-button "+(split?"selected":"")} title="Split editor" onClick={()=>setSplit(!split)}><Columns2 size={17}/></button><button className="support-toggle" title="Support Veyra: Buy Me a Coffee or Stripe" aria-label="Support Veyra" onClick={()=>setSupportOpen(true)}><Heart size={15}/>Support</button><button className="icon-button" title={"Search Everywhere · "+keys("⇧⌘P")} aria-label="Search files and commands" onClick={()=>openPalette("commands")}><Search size={17}/></button><button className={"icon-button "+(panel==="settings"&&sidebar?"selected":"")} title="Settings" aria-label="Open settings" onClick={()=>{setPanel("settings");setSidebar(true);}}><Settings2 size={17}/></button><AccountButton notify={setStatus} beforeInstall={()=>allowDiscard("Install update and restart?")}/></div>{customTitleBar&&<WindowControls/>}
    </header>
    <div className="workbench">
      <nav className="activity" aria-label="Workspace panels">
        {([{id:"files",icon:Files,label:"Explorer",tone:'blue'},{id:"search",icon:Search,label:"Search workspace · "+keys("⇧⌘F"),tone:'cyan'},{id:"git",icon:GitBranch,label:"Source control",tone:'coral'}] as const).map(({id,icon:Icon,label,tone})=><button title={label} aria-label={label} className={panel===id&&sidebar?"selected":""} key={id} onClick={()=>{setPanel(id);setSidebar(true);if(id==="git")void refreshGit();}}><PrismIcon tone={tone as PrismTone}><Icon size={17}/></PrismIcon></button>)}
        <button title={"Run and Debug · "+debugKeys.start} aria-label="Run and Debug" className={panel==='debug'&&sidebar?'selected':''} onClick={()=>{setPanel('debug');setSidebar(true);}}><PrismIcon tone="coral"><Bug size={17}/></PrismIcon></button>
        <button title="Extensions" aria-label="Extensions" className={panel==='extensions'&&sidebar?'selected':''} onClick={()=>{setPanel('extensions');setSidebar(true);}}><PrismIcon tone="violet"><Package size={17}/></PrismIcon></button>
        <div className="nav-spacer"/><button title="Problems" aria-label="Problems" className={bottom==="problems"?"selected":""} onClick={()=>setBottom(bottom==="problems"?null:"problems")}><PrismIcon tone="coral"><CircleAlert size={17}/></PrismIcon></button><button title="Open terminal" className={bottom==="terminal"?"selected":""} onClick={showTerminal}><PrismIcon tone="mint"><TerminalSquare size={17}/></PrismIcon></button><button title={"Settings · "+keys("⌘,")} className={panel==="settings"&&sidebar?"selected":""} onClick={()=>{setPanel("settings");setSidebar(true);}}><PrismIcon tone="gold"><Settings2 size={17}/></PrismIcon></button>
      </nav>
      {sidebarMounted&&<><aside ref={sidebarRef} className="sidebar" style={{width:sidebarWidth}}>
        <div className="sidebar-heading"><span>{panel==='extensions'?'Extensions':panel==="files"?"Project":panel==="search"?"Find in Files":panel==="git"?"Commit":panel==="health"?"Health":panel==="debug"?"Run and Debug":"Settings"}</span><button className="icon-button" title="Open folder" onClick={chooseFolder}><FolderOpen size={15}/></button></div>
        {panel==='extensions'&&<ExtensionsPanel items={extensions} onChange={changeExtensions} theme={effectiveTheme} onTheme={changeExtensionTheme} onOpen={openExtension} selected={activePage?.slice(PAGE_PREFIX.length)}/>}
        {panel==="files"&&<>
          <div className="workspace-section"><span><ChevronDown size={13}/>{root?<><DimensionalIcon path={projectName} directory open/><b>{projectName}</b><small title={root}>{root}</small></>:"No folder open"}</span><div><button title={"New file · "+keys("⌘N")} onClick={()=>create()}><FilePlus2 size={14}/></button><button title="New folder" onClick={()=>create(true)}><FolderPlus size={14}/></button><button title="Refresh files" onClick={refresh}><RefreshCw size={13}/></button></div></div>
          <div className="creation-target"><span>CREATE IN</span><strong title={selectedFolder||projectName}>{selectedFolder||"Project root"}</strong><button aria-label="Select workspace root" title="Create in project root" onClick={()=>{setSelectedFolder("");setSelectedPath("");}}><FolderOpen size={13}/></button></div><div className="tree">{root?treeItems():<div className="sidebar-empty"><PrismIcon tone="blue" size="large"><FolderOpen size={25}/></PrismIcon><p>Your files, together.</p><small>Open a folder to explore your project.</small><button className="primary" onClick={chooseFolder}>Open folder</button></div>}</div>
          <div className="outline"><div className="outline-heading"><ChevronDown size={12}/> Structure <span>Detected symbols</span></div><div>{symbols.length?symbols.map(s=><button key={s.line} onClick={()=>{editor.current?.revealLineInCenter(s.line);editor.current?.setPosition({lineNumber:s.line,column:1});}}><Braces size={12}/>{s.name}<small>{s.line}</small></button>):<small className="hint">Open a code file to see symbols.</small>}</div></div>
        </>}
        <SearchPanel root={root} seed={searchSeed} visible={panel==="search"} openFile={(path,line,column)=>void openFile(path,line,column)} beforeReplace={beforeReplace} afterReplace={(paths,count)=>void afterReplace(paths,count)}/>
        {panel==="git"&&<SourceControl status={git} activePath={file&&!file.path.includes("..")?file.path:""} refresh={refreshGit} openDiff={showGitDiff} report={report} notify={setStatus} onWorkspaceChanged={()=>{headCache.current.clear();void refresh();void diskCheck.current();}}/>}
        {panel==="health"&&<HealthPanel report={health} running={healthRunning} onRun={()=>void checkHealth()} onClearErrors={()=>{clearErrors();void checkHealth();}}/>}
        {panel==="settings"&&<SettingsPanel preferences={preferences} onChange={setPreferences} shortcuts={commands}/>}
        {panel==="debug"&&<DebugPanel active={active} onOpen={(path,line)=>void openFile(path,line)} notify={setStatus}/>}
      </aside><div className="resize-handle" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);}} onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))setSidebarWidth(Math.max(190,Math.min(420,e.clientX-49)));}} onPointerUp={e=>e.currentTarget.releasePointerCapture(e.pointerId)}/></>}
      <section className="content">
        <TabBar tabs={[...tabs.map(tab=>({path:tab.path,dirty:dirty(tab)})),...pages.map(page=>({path:targetId(page),dirty:false,label:"Extension: "+page.title,icon:<ExtIcon src={page.icon} name={page.title} size={16}/>}))]} active={activePage??active} root={root} quickOpenTitle={"Quick open · "+keys("⌘P")}
          onSelect={path=>{if(path.startsWith(PAGE_PREFIX))setActivePage(path);else void openFile(path);}} onClose={path=>{if(path.startsWith(PAGE_PREFIX))closePage(path);else void closeTab(path);}}
          onCloseMany={paths=>void (async()=>{for(const path of paths){if(path.startsWith(PAGE_PREFIX))closePage(path);else await closeTab(path);}})()}
          onReorder={(from,to)=>{
            if(from.startsWith(PAGE_PREFIX)!==to.startsWith(PAGE_PREFIX))return;
            if(from.startsWith(PAGE_PREFIX)){setPages(all=>{const next=[...all],moving=next.findIndex(page=>targetId(page)===from),target=next.findIndex(page=>targetId(page)===to);if(moving<0||target<0)return all;const [item]=next.splice(moving,1);next.splice(target,0,item);return next;});return;}
            setTabs(all=>{const next=[...all],moving=next.findIndex(tab=>tab.path===from),target=next.findIndex(tab=>tab.path===to);if(moving<0||target<0)return all;const [item]=next.splice(moving,1);next.splice(target,0,item);return next;});}}
          onQuickOpen={()=>openPalette("files")}
          onReveal={path=>{setPanel("files");setSidebar(true);setSelectedPath(path);setSelectedPaths(new Set([path]));void refresh(path.includes("/")?path.slice(0,path.lastIndexOf("/")):"");}}/>
        {file&&!activePage&&<div className="breadcrumbs"><IconFile path={file.path}/><span className="crumbs">{file.path.split("/").map((part,i)=><span key={i}>{i>0&&<ChevronRight size={12}/>}{part}</span>)}</span><div/><button title={"Save · "+keys("⌘S")} onClick={()=>saveTab()} disabled={!dirty(file)}><Save size={14}/></button><button title="Rename" onClick={rename}><Pencil size={13}/></button><button title="Move to Trash" onClick={trash}><Trash2 size={13}/></button><button title="More commands" onClick={()=>openPalette("commands")}><MoreHorizontal size={16}/></button></div>}
        {file?.external&&!activePage&&<div className="warning"><CircleAlert size={15}/>This file changed on disk. Your unsaved edits are preserved.<button onClick={reload}>Review / reload</button></div>}
        <div className="editing-area">
          {activePage&&(()=>{const page=pages.find(item=>targetId(item)===activePage);return page&&<div className="page-overlay"><ExtensionPage key={activePage} target={page} items={extensions} onChange={changeExtensions} theme={effectiveTheme} onTheme={changeExtensionTheme} onOpen={openExtension}/></div>;})()}
          {diff!==null?<div className="diff-view"><div><GitBranch size={16}/><b>{diff.path}</b><small>HEAD ↔ Working tree</small><button title={diffInline?"Show side by side":"Show inline"} aria-label="Toggle inline diff" onClick={()=>setDiffInline(v=>!v)}>{diffInline?<Columns2 size={15}/>:<Rows2 size={15}/>}</button><button title="Open file" aria-label="Open file" onClick={()=>{const path=diff.path;setDiff(null);void openFile(path);}}><ExternalLink size={14}/></button><button title="Close diff" aria-label="Close diff" onClick={()=>setDiff(null)}><X size={16}/></button></div>{diff.original===diff.modified?<pre>No changes against HEAD.</pre>:<div className="diff-editor"><DiffEditor original={diff.original} modified={diff.modified} language={languageFor(diff.path)} theme={effectiveTheme||(preferences.light?"vs":"veyra")} options={{readOnly:true,renderSideBySide:!diffInline,automaticLayout:true,minimap:{enabled:false},scrollBeyondLastLine:false,renderOverviewRuler:true}}/></div>}</div>:file?<div className="editor-splits">{[0,...(split?[1]:[])].map(index=><div className="monaco-pane" key={index}><Editor path={modelUri} keepCurrentModel language={languageFor(file.path)} value={file.text} theme={effectiveTheme||(preferences.light?"vs":"veyra")} onMount={mounted} onValidate={()=>setProblems(openMarkers())} onChange={text=>setTabs(all=>all.map(t=>t.path===file.path?{...t,text:text??""}:t))} options={editorOptions}/></div>)}{mdPreview&&/\.(md|markdown|mdx)$/i.test(file.path)&&<MarkdownPreview path={file.path} text={file.text} onClose={()=>setMdPreview(false)} onOpenLink={path=>void openFile(path)}/>}</div>:<div className="welcome">
            <aside className="welcome-nav" aria-label="Welcome"><div className="welcome-brand"><span><b>Veyra Studio</b><small>The lightweight VS Code alternative</small></span></div><button className="selected" onClick={chooseFolder}><Folder size={15}/>Projects</button><button onClick={()=>{setPanel("settings");setSidebar(true);}}><Settings2 size={15}/>Customize</button><button onClick={()=>{setPanel("extensions");setSidebar(true);}}><Puzzle size={15}/>Plugins</button><button onClick={()=>openPalette("commands")}><Keyboard size={15}/>Commands</button><div className="welcome-nav-spacer"/><button className="welcome-support" onClick={()=>setSupportOpen(true)}><Heart size={15}/>Support Veyra</button></aside>
            <div className="welcome-main"><div className="welcome-hero"><span className="welcome-greeting"><i aria-hidden="true"/>{greeting()}</span><h1>Welcome to <em>Veyra Studio</em><i className="welcome-caret" aria-hidden="true"/></h1><p>Start from a blank file, open a project from your computer, or find any command.</p></div>
              <div className="welcome-actions"><button onClick={()=>create()}><span><FilePlus2 size={22}/></span><b>New file</b><small>Start from a blank page</small><kbd>{keys("⌘N")}</kbd></button><button onClick={chooseFolder}><span><FolderOpen size={22}/></span><b>Open a project</b><small>Any folder on your computer</small><kbd>{keys("⌘O")}</kbd></button><button onClick={()=>openPalette("commands")}><span><Command size={22}/></span><b>Find a command</b><small>Every action, one search</small><kbd>{keys("⇧⌘P")}</kbd></button></div>
              {root&&<div className="welcome-recent"><small>CURRENT PROJECT</small><button onClick={()=>openPalette("files")}><span className="project-badge">{projectName.replace(/[^a-z0-9]/gi,"").slice(0,2).toUpperCase()||"VS"}</span><span><b>{projectName}</b><small>{projectType+" · "+indexed.length+" indexed files"}</small></span><ArrowUpRight size={15}/></button></div>}
              {recentProjects.filter(item=>item.path!==root).length>0&&<div className="welcome-projects"><div className="welcome-projects-head"><small>RECENT PROJECTS</small><button onClick={()=>setRecentProjects(list=>list.filter(item=>item.path===root))}>Clear</button></div>
                {recentProjects.filter(item=>item.path!==root).slice(0,6).map(item=><div key={item.path} className="welcome-project" style={{"--project":projectColor(item.name)} as CSSProperties}>
                  <button disabled={busy} onClick={()=>void openRecentProject(item.path)} title={item.path}><span className="project-badge">{projectInitials(item.name)}</span><span><b>{item.name}</b><small>{item.path}</small></span><em>{timeAgo(item.opened)}</em></button>
                  <button className="welcome-project-remove" title="Remove from Recent Projects" aria-label={"Remove "+item.name+" from Recent Projects"} onClick={()=>setRecentProjects(list=>list.filter(p=>p.path!==item.path))}><X size={13}/></button>
                </div>)}</div>}
              <div className="welcome-footer"><span><kbd>⇧⇧</kbd> Search everywhere</span><span><kbd>{keys("⌘E")}</kbd> Recent files</span><span><kbd>{keys("⌘P")}</kbd> Jump to file</span><span><kbd>{keys("⌘S")}</kbd> Save your work</span></div></div>
          </div>}
        </div>
        {bottom&&<div className="bottom-tabs"><button className={bottom==="terminal"?"active":""} onClick={showTerminal}><TerminalSquare size={13}/>Terminal {terminals.length>0&&<span>{terminals.length}</span>}</button><button className={bottom==="problems"?"active":""} onClick={()=>setBottom("problems")}><CircleAlert size={13}/>Problems <span>{problems.length}</span></button><button className={bottom==="todo"?"active":""} onClick={()=>setBottom("todo")}><ListTodo size={13}/>TODO {todoCount!==null&&<span>{todoCount}</span>}</button><button className={bottom==="debug"?"active":""} onClick={()=>setBottom("debug")}><Bug size={13}/>Debug Console</button><div/><small>{bottom==="terminal"?"Independent shells in your workspace":bottom==="debug"?"Program output and expressions":bottom==="todo"?"TODO, FIXME and HACK comments across the project":"Diagnostics for open files"}</small>{bottom==="terminal"&&<button title={"New terminal · "+keys("⌃⇧`")} onClick={newTerminal}><Plus size={15}/></button>}<button title="Hide panel" onClick={()=>setBottom(null)}><X size={14}/></button></div>}
        {terminals.length>0&&root&&<div className={"terminal-workbench "+(bottom!=="terminal"?"hidden":"")}><div className="terminal-session-bar"><div>{terminals.map(item=><button key={item.id} className={item.id===activeTerminal?"active":""} onClick={()=>setActiveTerminal(item.id)} onDoubleClick={()=>renameTerminal(item.id)}><TerminalSquare size={13}/><span>{item.name}</span><i onClick={event=>{event.stopPropagation();closeTerminal(item.id)}}><X size={11}/></i></button>)}</div><button title="New terminal" onClick={newTerminal}><Plus size={15}/></button><button title="Rename active terminal" disabled={activeTerminal===null} onClick={()=>activeTerminal!==null&&renameTerminal(activeTerminal)}><Pencil size={13}/></button><button title="Kill active terminal" disabled={activeTerminal===null} onClick={()=>activeTerminal!==null&&closeTerminal(activeTerminal)}><Trash2 size={13}/></button></div><div className="terminal-panel"><Suspense fallback={null}>{terminals.map(item=><div key={item.id} className={item.id===activeTerminal?"terminal-session active":"terminal-session"}><Terminal root={root} sessionId={item.id} active={item.id===activeTerminal} fontSize={preferences.terminalFontSize} lightTheme={selectedTheme?themeLight:preferences.light}/></div>)}</Suspense></div></div>}
        {bottom==="debug"&&<DebugConsole/>}
        {bottom==="todo"&&<TodoPanel root={root} generation={0} openFile={(path,line,column)=>void openFile(path,line,column)} onCount={setTodoCount}/>}
        {bottom==="problems"&&<div className="problems-panel">{problems.length?problems.map((p,i)=><button key={i} onClick={()=>{const relative=p.resource.path.slice(root.length+1);void openFile(relative,p.startLineNumber);}}>{p.severity===8?<CircleX size={14}/>:<CircleAlert size={14}/>}<span>{p.message}</span><small>{baseName(p.resource.path)}:{p.startLineNumber}</small></button>):<div><CheckCheck size={18}/>No diagnostics reported for open files.</div>}</div>}
      </section>
      {claudeMounted&&<div className={"claude-dock"+(claudeOpen?"":" hidden")} style={{"--claude-width":claudeWidth+"px"} as CSSProperties}>
        <div className="claude-resize" role="separator" aria-orientation="vertical" aria-label="Resize Claude Code" onPointerDown={e=>e.currentTarget.setPointerCapture(e.pointerId)} onPointerMove={e=>{if(!e.currentTarget.hasPointerCapture(e.pointerId))return;const right=e.currentTarget.parentElement!.getBoundingClientRect().right;setClaudeWidth(Math.round(Math.max(300,Math.min(760,right-e.clientX))));}} onPointerUp={e=>{e.currentTarget.releasePointerCapture(e.pointerId);localStorage.setItem("veyra.claude.width",String(claudeWidth));}}/>
        <ClaudePanel root={root} visible={claudeOpen} context={claudeContext} currentContext={()=>editorContext()} request={claudeRequest} onClose={()=>setClaudeOpen(false)} onOpenFile={(path,line)=>void openFile(path,line)} onFilesChanged={()=>{void diskCheck.current();void refreshGit();void refresh();}}/>
      </div>}
      {connectMounted&&<div className={"connect-dock"+(connectOpen?"":" hidden")} style={{"--connect-width":(connectWide?Math.max(connectWidth,720):connectWidth)+"px"} as CSSProperties}>
        <div className="connect-resize" role="separator" aria-orientation="vertical" aria-label="Resize Veyra Connect" onPointerDown={e=>e.currentTarget.setPointerCapture(e.pointerId)} onPointerMove={e=>{if(!e.currentTarget.hasPointerCapture(e.pointerId))return;const right=e.currentTarget.parentElement!.getBoundingClientRect().right;setConnectWide(false);setConnectWidth(Math.round(Math.max(320,Math.min(900,right-e.clientX))));}} onPointerUp={e=>{e.currentTarget.releasePointerCapture(e.pointerId);localStorage.setItem("veyra.connect.width",String(connectWidth));}}/>
        <ConnectPanel visible={connectOpen} onClose={()=>setConnectOpen(false)} notify={setStatus} onUnread={setConnectUnread} editorSource={editorSource} joinRequest={connectJoin} wide={connectWide} onWide={setConnectWide}/>
      </div>}
      <nav className="stripe-right" aria-label="Right tool windows"><button title="Veyra Connect · live rooms" aria-label="Veyra Connect" className={"connect-stripe"+(connectOpen?" selected":"")} onClick={toggleConnect}><ConnectIcon size={16}/>{connectUnread>0&&!connectOpen&&<span className="badge">{connectUnread>9?"9+":connectUnread}</span>}</button><button title={"Claude Code · "+keys("⌥⌘C")} aria-label="Claude Code" className={"claude-stripe"+(claudeOpen?" selected":"")} onClick={toggleClaude}><Sparkles size={16}/></button><button title="Health monitor" aria-label="Health monitor" className={panel==='health'&&sidebar?'selected':''} onClick={()=>{setPanel('health');setSidebar(true);void checkHealth();}}><HeartPulse size={16}/></button></nav>
    </div>
    {zen&&<button className="zen-exit" title="Leave Zen mode (Esc Esc)" onClick={toggleZen}><X size={13}/>Exit Zen mode</button>}
    <footer className={"statusbar"+(debug.status==="starting"||debug.status==="running"||debug.status==="paused"?" debugging":"")}><span className="status-crumbs" aria-label="Location">{root?<><Folder size={12}/><span>{projectName}</span>{file&&!activePage&&file.path.split("/").map((part,i)=><span className="crumb" key={i}><ChevronRight size={11}/>{part}</span>)}</>:<span>Veyra Studio</span>}</span>{(branchInfo.ahead>0||branchInfo.behind>0)&&<button title={`${branchInfo.behind} to pull, ${branchInfo.ahead} to push`} onClick={()=>{setPanel("git");setSidebar(true);}}>{branchInfo.behind>0&&<><ArrowDown size={11}/>{branchInfo.behind}</>}{branchInfo.ahead>0&&<><ArrowUp size={11}/>{branchInfo.ahead}</>}</button>}<button className={"health-pill "+(health?.grade||"")} title={health?`Veyra health ${health.score}/100 · click for details`:"Checking Veyra health…"} aria-label="Open health monitor" onClick={()=>{setPanel("health");setSidebar(true);void checkHealth();}}><HeartPulse size={12}/>{health?health.score:"…"}</button><button onClick={()=>setBottom("problems")}><CircleX size={12}/>{problems.filter(p=>p.severity===8).length}<CircleAlert size={12}/>{problems.filter(p=>p.severity!==8).length}</button><span className="status-text">{busy?"Opening workspace…":status}</span>{root&&<button className={"live-pill"+(live?" on":"")} title={live?`Live Server is serving this folder at ${live.url} · click to stop`:"Start Live Server and open this page in your browser"} aria-label={live?"Stop Live Server":"Go Live"} onClick={()=>live?stopLive():openLive(state.current.active)}><Radio size={12}/>{live?`Port : ${live.port}`:"Go Live"}</button>}<span className="status-position" title={`Line ${position.lineNumber}, column ${position.column}`}>{position.lineNumber}:{position.column}</span>{file&&!activePage&&<span title="Line separator">{file.text.includes("\r\n")?"CRLF":"LF"}</span>}<span>UTF-8</span><span title="Indentation">{preferences.insertSpaces?`${preferences.tabSize} spaces`:"Tab"}</span><button onClick={()=>setPreferences(p=>({...p,wrap:!p.wrap}))} title="Toggle word wrap"><WrapText size={13}/></button><span>{file?languageFor(file.path):"Veyra"}</span><span className="status-ready"><i/>{countDirty?countDirty+" unsaved":"All saved"}</span></footer>
    <UpdateChecker manualCheck={updateCheck} notify={setStatus}/>
    {error&&<div className="toast" role="alert"><CircleAlert size={18}/><span>{error}</span><button onClick={()=>setError("")}><X size={15}/></button></div>}
    {explorerMenu&&<><button className="context-menu-dismiss" aria-label="Close context menu" onClick={()=>setExplorerMenu(null)} onContextMenu={event=>{event.preventDefault();setExplorerMenu(null);}}/><div className="explorer-context-menu" role="menu" aria-label={explorerMenu.entry.name+" actions"} style={{left:Math.min(explorerMenu.x,window.innerWidth-220),top:Math.max(8,Math.min(explorerMenu.y,window.innerHeight-390))}}>
      <header><DimensionalIcon path={explorerMenu.entry.path} directory={explorerMenu.entry.directory}/><span><b>{selectedEntries.length>1?`${selectedEntries.length} items`:explorerMenu.entry.name}</b><small>{selectedEntries.length>1?'Multiple selection':explorerMenu.entry.directory?'Folder':'File'}</small></span></header>
      {explorerMenu.entry.directory&&<><button role="menuitem" onClick={()=>{const path=explorerMenu.entry.path;setExplorerMenu(null);void create(false,path);}}><FilePlus2 size={14}/>New File</button><button role="menuitem" onClick={()=>{const path=explorerMenu.entry.path;setExplorerMenu(null);void create(true,path);}}><FolderPlus size={14}/>New Folder</button><i/></>}
      <button role="menuitem" onClick={()=>copyToClipboard(explorerMenu.entry)}><Copy size={14}/>Copy <kbd>{keys("⌘C")}</kbd></button><button role="menuitem" onClick={()=>copyToClipboard(explorerMenu.entry,true)}><Scissors size={14}/>Cut <kbd>{keys("⌘X")}</kbd></button>{explorerMenu.entry.directory&&<button role="menuitem" disabled={!clipboard} onClick={()=>void pasteInto(explorerMenu.entry.path)}><ClipboardPaste size={14}/>Paste {clipboard&&<small>{clipboard.entry.name}</small>}</button>}<button role="menuitem" onClick={()=>void duplicateEntry(explorerMenu.entry)}><Copy size={14}/>Duplicate <kbd>{keys("⌘D")}</kbd></button><i/>
      {!explorerMenu.entry.directory&&isHtml(explorerMenu.entry.path)&&<><button role="menuitem" onClick={()=>{const path=explorerMenu.entry.path;setExplorerMenu(null);openLive(path);}}><Radio size={14}/>Open with Live Server <kbd>Alt+L O</kbd></button><i/></>}
      <button role="menuitem" disabled={selectedEntries.length>1} onClick={()=>void renameEntry(explorerMenu.entry)}><Pencil size={14}/>Rename <kbd>↵</kbd></button><button role="menuitem" disabled={selectedEntries.length>1} onClick={()=>void revealEntry(explorerMenu.entry)}><ExternalLink size={14}/>{revealLabel}</button><button role="menuitem" className="danger" onClick={()=>void trashEntries(selectedEntries.length?selectedEntries:[explorerMenu.entry])}><Trash2 size={14}/>Move {selectedEntries.length>1?`${selectedEntries.length} items`:'to Trash'}</button>
    </div></>}
    {palette!==null&&<CommandPalette key={palette+"|"+(paletteScope||"")} scope={paletteScope} initial={palette} files={indexed} recentFiles={recentFiles} commands={paletteCommands} recentCommands={recentCommands} symbols={symbols} lineCount={editor.current?.getModel()?.getLineCount()||1} hasWorkspace={!!root} onOpenFile={path=>void openFile(path)} onGotoLine={gotoLine} onCommand={command=>{setRecentCommands(recent=>[command.id,...recent.filter(id=>id!==command.id)].slice(0,8));void command.run();}} onClose={()=>setPalette(null)}/>}
    {creation&&<CreateEntryDialog directory={creation.directory} parent={creation.parent} project={projectName} onCreate={createAt} onClose={()=>setCreation(null)}/>}
    {supportOpen&&<SupportDialog onClose={()=>setSupportOpen(false)} notify={setStatus}/>}
    {modal&&<div className="overlay"><form className="dialog" onSubmit={e=>{e.preventDefault();answer(modal.input?input:modal.choices.at(-1)!);}}><h2>{modal.title}</h2><p>{modal.detail}</p>{modal.input&&<input aria-label={modal.title} autoFocus value={input} onChange={e=>setInput(e.target.value)}/>}<div>{modal.choices.map((choice,i)=><button key={choice} type="button" className={i===modal.choices.length-1?"primary":"secondary"} onClick={()=>answer(choice==="Cancel"?null:modal.input?input:choice)}>{choice}</button>)}</div></form></div>}
  </main>;
}
