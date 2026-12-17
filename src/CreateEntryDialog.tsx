import { useRef, useState } from "react";
import { ChevronRight, CircleAlert, CornerDownLeft, FilePlus2, FolderPlus, X } from "lucide-react";
import { DimensionalIcon } from "./DimensionalIcon";
import "./create-entry.css";

type Props = { directory: boolean; parent: string; project: string; onCreate: (path: string) => Promise<void>; onClose: () => void };

/** New file / New folder: a compact quick input near the top of the window, like VS Code's. */
export function CreateEntryDialog({ directory, parent, project, onCreate, onClose }: Props) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [working, setWorking] = useState(false);
  const submitting = useRef(false);
  const label = directory ? "New folder" : "New file";
  const path = [parent, name].filter(Boolean).join("/");
  const invalid = !name.trim() ? "Enter a name to continue." : name.split("/").some(part => !part.trim() || part === "." || part === "..") || /[\\\x00-\x1f]/.test(name) || name.startsWith("/") ? "Use a relative name or path. Empty segments and dot segments (. or ..) are not allowed." : "";
  async function submit() {
    if (submitting.current) return;
    if (invalid) { setError(invalid); return; }
    submitting.current = true; setWorking(true); setError("");
    try { await onCreate(path); onClose(); } catch (e) { setError(String(e)); }
    finally { submitting.current = false; setWorking(false); }
  }
  const typed = name.trim();
  return <div className="overlay creation-overlay quick-create-overlay" onMouseDown={() => { if (!working) onClose(); }} onKeyDown={e => { if (e.key === "Escape" && !working) { e.stopPropagation(); onClose(); } }}>
    <form className="dialog quick-create" role="dialog" aria-modal="true" aria-labelledby="creation-title" onMouseDown={e => e.stopPropagation()} onKeyDown={e => {
      if (e.key !== "Tab") return;
      const controls = e.currentTarget.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled)');
      const first = controls[0], last = controls[controls.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last?.focus(); }
      if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
    }} onSubmit={e => { e.preventDefault(); void submit(); }}>
      <header>
        {directory ? <FolderPlus size={15} /> : <FilePlus2 size={15} />}
        <h2 id="creation-title">{label}</h2>
        <span className="quick-create-where">Create in <b>{project}</b>{parent && <><ChevronRight size={11} /><code>{parent}</code></>}</span>
        <button type="button" title="Cancel creation" aria-label="Cancel creation" disabled={working} onClick={onClose}><X size={15} /></button>
      </header>
      <div className={"quick-create-field" + (error ? " invalid" : "")}>
        <span className="quick-create-icon" aria-hidden="true">{typed ? <DimensionalIcon path={typed.split("/").pop() || typed} directory={directory} /> : directory ? <FolderPlus size={15} /> : <FilePlus2 size={15} />}</span>
        <input autoFocus aria-label={label} autoComplete="off" spellCheck={false} value={name} disabled={working}
          placeholder={directory ? "Folder name, e.g. components/ui" : "File name, e.g. components/Button.tsx"}
          onChange={e => { setName(e.target.value); setError(""); }} aria-describedby="creation-help" aria-invalid={!!error} />
      </div>
      {error && <p className="quick-create-error" role="alert"><CircleAlert size={13} />{error}</p>}
      <footer>
        <code id="creation-help" title="Use / for nested folders. Missing folders are created, and existing files are never overwritten.">
          {project}/{parent && <span>{parent}/</span>}{typed ? <b>{name}{directory ? "/" : ""}</b> : <i>{directory ? "folder" : "file"} name · use / for folders</i>}
        </code>
        <kbd>Esc</kbd>
        <button className="primary" type="submit" disabled={working || !typed}>{working ? "Creating…" : <><CornerDownLeft size={12} />Create</>}</button>
      </footer>
    </form>
  </div>;
}
