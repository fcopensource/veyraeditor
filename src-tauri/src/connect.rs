//! Veyra Connect: live rooms with video, voice, screen sharing, chat and live code.
//!
//! The interface talks to the room itself (LiveKit, over WebRTC). This module does the two things it can't:
//! asks veyraeditor.com for a room pass with the signed-in account (the account token never reaches the
//! interface), and writes recordings and screenshots to the user's Videos folder as they are made.
use crate::account::{self, AccountState};
use base64::{engine::general_purpose::STANDARD, Engine};
use serde::Serialize;
use serde_json::{json, Value};
use std::{collections::HashMap, fs::File, io::Write, path::{Path, PathBuf}, sync::{atomic::{AtomicU32, Ordering}, Mutex}};
use tauri::{AppHandle, Manager, State};

type Result<T> = std::result::Result<T, String>;

const FOLDER: &str = "Veyra Connect";
/// One recording chunk; the interface sends a few seconds of video at a time.
const MAX_CHUNK: usize = 48 * 1024 * 1024;

#[derive(Default)]
pub struct ConnectState { recordings: Mutex<HashMap<u32, Recording>>, next: AtomicU32 }
struct Recording { file: File, path: PathBuf }

#[derive(Serialize)]
pub struct SavedFile { id: u32, path: String }

/// Room codes look like "kfp-wxqa-mzt".
pub(crate) fn valid_code(code: &str) -> bool {
    let parts: Vec<&str> = code.split('-').collect();
    parts.len() == 3 && [3, 4, 3].iter().zip(&parts).all(|(n, p)| p.len() == *n && p.bytes().all(|b| b.is_ascii_lowercase()))
}

#[tauri::command]
pub async fn connect_create(app: AppHandle, state: State<'_, AccountState>, title: String) -> Result<Value> {
    let title: String = title.chars().filter(|c| !c.is_control()).take(80).collect();
    account::site_post(&app, &state, "/api/connect/rooms", json!({ "title": title })).await
}

#[tauri::command]
pub async fn connect_join(app: AppHandle, state: State<'_, AccountState>, code: String) -> Result<Value> {
    let code = code.trim().to_lowercase();
    if !valid_code(&code) { return Err("That room code is not valid. Codes look like abc-defg-hjk.".into()); }
    account::site_post(&app, &state, &format!("/api/connect/rooms/{code}/join"), json!({})).await
}

#[tauri::command]
pub async fn connect_host(app: AppHandle, state: State<'_, AccountState>, code: String, action: String, identity: Option<String>) -> Result<Value> {
    if !valid_code(&code) { return Err("That room code is not valid.".into()); }
    if !["lock", "unlock", "allow-edit", "deny-edit", "mute", "remove", "end"].contains(&action.as_str()) { return Err("Unknown action.".into()); }
    account::site_post(&app, &state, &format!("/api/connect/rooms/{code}/host"), json!({ "action": action, "identity": identity })).await
}

/* ---------- Recordings and screenshots ---------- */

/// Videos/Veyra Connect (or Downloads, or the home folder, when there is no Videos folder).
fn folder(app: &AppHandle) -> Result<PathBuf> {
    let paths = app.path();
    let base = paths.video_dir().or_else(|_| paths.download_dir()).or_else(|_| paths.home_dir()).map_err(|_| "No folder to save recordings in")?;
    let dir = base.join(FOLDER);
    std::fs::create_dir_all(&dir).map_err(|e| format!("Could not create {}: {e}", dir.display()))?;
    Ok(dir)
}
/// A safe file name from the interface's suggestion ("Hackathon kickoff 2026-12-05 21.07"), never overwriting a file.
fn new_file(dir: &Path, name: &str, extension: &str) -> Result<(File, PathBuf)> {
    if !["webm", "mp4", "png"].contains(&extension) { return Err("Unsupported file type".into()); }
    let clean: String = name.chars().map(|c| if c.is_alphanumeric() || " -_.()".contains(c) { c } else { ' ' }).collect();
    // Words of only dots ("..") go, and so do dots at either end: the name can't climb out of the folder or hide.
    let clean = clean.split_whitespace().filter(|word| !word.chars().all(|c| c == '.')).collect::<Vec<_>>().join(" ");
    let stem = match clean.trim_matches(|c| c == '.' || c == ' ') { "" => "Veyra Connect".to_string(), s => s.chars().take(100).collect() };
    for n in 1..1000 {
        let file = if n == 1 { format!("{stem}.{extension}") } else { format!("{stem} ({n}).{extension}") };
        let path = dir.join(file);
        match std::fs::OpenOptions::new().write(true).create_new(true).open(&path) {
            Ok(handle) => return Ok((handle, path)),
            Err(e) if e.kind() == std::io::ErrorKind::AlreadyExists => continue,
            Err(e) => return Err(format!("Could not save {}: {e}", path.display())),
        }
    }
    Err("Too many files with that name".into())
}

#[tauri::command]
pub fn connect_record_start(app: AppHandle, state: State<'_, ConnectState>, name: String, extension: String) -> Result<SavedFile> {
    let (file, path) = new_file(&folder(&app)?, &name, &extension)?;
    let id = state.next.fetch_add(1, Ordering::SeqCst) + 1;
    let shown = path.display().to_string();
    state.recordings.lock().map_err(|_| "Recording unavailable")?.insert(id, Recording { file, path });
    Ok(SavedFile { id, path: shown })
}

#[tauri::command]
pub fn connect_record_append(state: State<'_, ConnectState>, id: u32, data: String) -> Result<()> {
    if data.len() > MAX_CHUNK * 4 / 3 + 4 { return Err("Recording chunk too large".into()); }
    let bytes = STANDARD.decode(data.as_bytes()).map_err(|_| "Recording data was damaged")?;
    let mut recordings = state.recordings.lock().map_err(|_| "Recording unavailable")?;
    let recording = recordings.get_mut(&id).ok_or("This recording has already stopped")?;
    recording.file.write_all(&bytes).map_err(|e| format!("Could not write the recording (is the disk full?): {e}"))
}

#[tauri::command]
pub fn connect_record_finish(state: State<'_, ConnectState>, id: u32) -> Result<String> {
    let mut recording = state.recordings.lock().map_err(|_| "Recording unavailable")?.remove(&id).ok_or("This recording has already stopped")?;
    recording.file.flush().and_then(|_| recording.file.sync_all()).map_err(|e| format!("Could not finish the recording: {e}"))?;
    Ok(recording.path.display().to_string())
}

#[tauri::command]
pub fn connect_save_image(app: AppHandle, name: String, data: String) -> Result<String> {
    if data.len() > MAX_CHUNK * 4 / 3 + 4 { return Err("Screenshot too large".into()); }
    let bytes = STANDARD.decode(data.as_bytes()).map_err(|_| "Screenshot data was damaged")?;
    if !bytes.starts_with(b"\x89PNG\r\n\x1a\n") { return Err("Screenshot data was damaged".into()); }
    let (mut file, path) = new_file(&folder(&app)?, &name, "png")?;
    file.write_all(&bytes).map_err(|e| format!("Could not save the screenshot: {e}"))?;
    Ok(path.display().to_string())
}

/// Shows a saved recording or screenshot in Explorer, Finder or the file manager. Only files in Veyra Connect's folder.
#[tauri::command]
pub fn connect_reveal(app: AppHandle, path: String) -> Result<()> {
    let dir = folder(&app)?.canonicalize().map_err(|e| e.to_string())?;
    let target = PathBuf::from(&path).canonicalize().map_err(|_| "That file has been moved or deleted")?;
    if !target.starts_with(&dir) { return Err("Not a Veyra Connect file".into()); }
    reveal(&target)
}
fn reveal(target: &Path) -> Result<()> {
    use std::process::Command;
    #[cfg(target_os = "macos")]
    { Command::new("open").arg("-R").arg(target).spawn().map(|_| ()).map_err(|e| e.to_string()) }
    #[cfg(windows)]
    { let mut select = std::ffi::OsString::from("/select,"); select.push(dunce::simplified(target)); Command::new("explorer").arg(select).spawn().map(|_| ()).map_err(|e| e.to_string()) }
    #[cfg(not(any(target_os = "macos", windows)))]
    { Command::new("xdg-open").arg(target.parent().unwrap_or(target)).spawn().map(|_| ()).map_err(|e| e.to_string()) }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test] fn room_codes() {
        assert!(valid_code("kfp-wxqa-mzt"));
        for bad in ["", "kfp-wxqa", "KFP-WXQA-MZT", "kfp-wxqa-mzt-x", "../-wxqa-mzt", "kfp/wxqa/mzt", "kf1-wxqa-mzt"] { assert!(!valid_code(bad), "{bad}"); }
    }
    #[test] fn file_names_are_safe_and_never_overwrite() {
        let dir = tempfile::tempdir().unwrap();
        let (_, a) = new_file(dir.path(), "../../etc/passwd", "webm").unwrap();
        assert_eq!(a.parent().unwrap(), dir.path());
        assert_eq!(a.file_name().unwrap(), "etc passwd.webm");
        let (_, b) = new_file(dir.path(), "../../etc/passwd", "webm").unwrap();
        assert_eq!(b.file_name().unwrap(), "etc passwd (2).webm");
        let (_, c) = new_file(dir.path(), "", "png").unwrap();
        assert_eq!(c.file_name().unwrap(), "Veyra Connect.png");
        assert!(new_file(dir.path(), "x", "exe").is_err());
    }
}
