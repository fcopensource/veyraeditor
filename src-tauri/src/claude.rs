//! The Claude Code panel: runs the user's own `claude` CLI in its documented streaming JSON mode
//! (`-p --input-format stream-json --output-format stream-json`), the same way Anthropic's Agent SDK drives it.
//!
//! Rust only carries lines: every JSON line the CLI prints goes to the panel unchanged, and the panel's messages
//! (prompts, permission answers, stop) are written to the CLI's stdin as one JSON line each. The user signs in to
//! Claude in the CLI itself; Veyra never sees or stores Claude credentials.
use super::{err, plain, quiet, root, Workspace};
use serde::{Deserialize, Serialize};
use std::{
    collections::HashMap,
    io::{BufRead, BufReader, Write},
    process::{Child, ChildStdin, Stdio},
    sync::{atomic::{AtomicU64, Ordering}, Arc, Mutex},
};
use tauri::{ipc::Channel, Manager, State};

type Result<T> = std::result::Result<T, String>;

struct Chat { child: Child, stdin: ChildStdin, generation: u64 }
impl Drop for Chat { fn drop(&mut self) { let _ = self.child.kill(); let _ = self.child.wait(); } }

#[derive(Default)]
pub struct ClaudeState { chats: Mutex<HashMap<u32, Chat>> }
static GENERATION: AtomicU64 = AtomicU64::new(1);

/// How the panel wants Claude Code started.
#[derive(Deserialize, Debug, Default)]
#[serde(rename_all = "camelCase")]
pub struct StartOptions {
    /// default (ask before edits and commands), acceptEdits (edit files without asking) or plan (read and plan only).
    mode: String,
    /// A session id to continue an earlier conversation.
    resume: Option<String>,
    /// A model alias or id, like "sonnet" or "claude-opus-5-5"; empty for Claude Code's default.
    model: Option<String>,
}

const MODES: [&str; 3] = ["default", "acceptEdits", "plan"];

/// The command line for a chat. Values are checked so nothing the panel sends can become another flag.
pub(crate) fn chat_args(options: &StartOptions) -> Result<Vec<String>> {
    if !MODES.contains(&options.mode.as_str()) { return Err(format!("Unknown permission mode: {}", options.mode)); }
    let mut args: Vec<String> = [
        "-p", "--output-format", "stream-json", "--verbose", "--input-format", "stream-json",
        "--include-partial-messages", "--permission-prompt-tool=stdio", "--permission-mode",
    ].iter().map(|s| s.to_string()).collect();
    args.push(options.mode.clone());
    if let Some(id) = options.resume.as_deref().filter(|id| !id.is_empty()) {
        let ok = id.len() <= 64 && id.chars().all(|c| c.is_ascii_alphanumeric() || c == '-') && !id.starts_with('-');
        if !ok { return Err("That conversation id isn't valid.".into()); }
        args.push("--resume".into()); args.push(id.into());
    }
    if let Some(model) = options.model.as_deref().map(str::trim).filter(|m| !m.is_empty()) {
        let ok = model.len() <= 80 && !model.starts_with('-') && model.chars().all(|c| c.is_ascii_alphanumeric() || "-._:[]".contains(c));
        if !ok { return Err("That model name isn't valid.".into()); }
        args.push("--model".into()); args.push(model.into());
    }
    Ok(args)
}

/// A message for the CLI must be one JSON object on one line.
pub(crate) fn check_line(message: &str) -> Result<()> {
    if message.contains('\n') || message.contains('\r') { return Err("A message must be a single line.".into()); }
    match serde_json::from_str::<serde_json::Value>(message) {
        Ok(serde_json::Value::Object(_)) => Ok(()),
        _ => Err("A message must be a JSON object.".into()),
    }
}

/// The handshake the Agent SDK sends first; the CLI answers with a control_response.
const INITIALIZE: &str = r#"{"type":"control_request","request_id":"veyra-initialize","request":{"subtype":"initialize"}}"#;

/// Starts Claude Code for chat `id` in the open folder. Every line it prints is sent on `output`; when it stops,
/// a final {"type":"veyra_exit","code":…,"stderr":…} line is sent.
#[tauri::command]
pub async fn claude_chat_start(app: tauri::AppHandle, workspace: State<'_, Workspace>, state: State<'_, ClaudeState>, id: u32, options: StartOptions, output: Channel<String>) -> Result<()> {
    let root = root(&workspace)?;
    let args = chat_args(&options)?;
    let program = tauri::async_runtime::spawn_blocking(super::cli::claude_path).await.map_err(err)?
        .ok_or("Claude Code isn't installed. Install it from the Claude panel or the Extensions view.")?;
    let mut child = quiet(&program).args(&args).current_dir(plain(&root))
        .stdin(Stdio::piped()).stdout(Stdio::piped()).stderr(Stdio::piped())
        .spawn().map_err(|e| format!("Couldn't start Claude Code: {e}"))?;
    let mut stdin = child.stdin.take().ok_or("No stdin")?;
    let stdout = child.stdout.take().ok_or("No stdout")?;
    let stderr = child.stderr.take().ok_or("No stderr")?;
    stdin.write_all(INITIALIZE.as_bytes()).and_then(|_| stdin.write_all(b"\n")).and_then(|_| stdin.flush()).map_err(err)?;
    let generation = GENERATION.fetch_add(1, Ordering::SeqCst);
    // Starting a chat that is already running replaces it (the old process is killed when dropped).
    state.chats.lock().map_err(err)?.insert(id, Chat { child, stdin, generation });

    // Keep the end of stderr, to explain a failed start.
    let log = Arc::new(Mutex::new(String::new()));
    let log_writer = log.clone();
    std::thread::spawn(move || {
        for line in BufReader::new(stderr).lines().map_while(std::result::Result::ok) {
            if let Ok(mut text) = log_writer.lock() { text.push_str(&line); text.push('\n'); if text.len() > 4000 { let cut = text.len() - 4000; text.drain(..cut); } }
        }
    });
    std::thread::spawn(move || {
        for line in BufReader::new(stdout).lines().map_while(std::result::Result::ok) {
            if !line.trim().is_empty() && output.send(line).is_err() { break; }
        }
        // Only this run's entry is removed: a newer chat with the same id may have replaced it already.
        let state = app.state::<ClaudeState>();
        let code = state.chats.lock().ok().and_then(|mut chats| {
            if chats.get(&id).map(|c| c.generation) == Some(generation) { chats.remove(&id) } else { None }
        }).and_then(|mut chat| chat.child.wait().ok()).and_then(|status| status.code());
        let stderr = log.lock().map(|t| t.clone()).unwrap_or_default();
        let _ = output.send(serde_json::json!({ "type": "veyra_exit", "code": code, "stderr": stderr }).to_string());
    });
    Ok(())
}

/// Writes one JSON message (a prompt, a permission answer, an interrupt) to the chat's Claude Code.
#[tauri::command]
pub fn claude_chat_send(state: State<'_, ClaudeState>, id: u32, message: String) -> Result<()> {
    check_line(&message)?;
    let mut chats = state.chats.lock().map_err(err)?;
    let chat = chats.get_mut(&id).ok_or("Claude Code isn't running for this chat.")?;
    chat.stdin.write_all(message.as_bytes()).and_then(|_| chat.stdin.write_all(b"\n")).and_then(|_| chat.stdin.flush()).map_err(err)
}

/// Stops the chat's Claude Code. The conversation can be continued later with its session id.
#[tauri::command]
pub fn claude_chat_stop(state: State<'_, ClaudeState>, id: u32) { if let Ok(mut chats) = state.chats.lock() { chats.remove(&id); } }

/// Whether Claude Code is installed and signed in, from `claude auth status` (JSON; exit code 0 when signed in).
#[derive(Serialize, Debug, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct AuthStatus { installed: bool, signed_in: bool, method: String, expires: Option<String> }

/// Reads `claude auth status`: the documented fields are authMethod (none, claude.ai, oauth_token, api_key,
/// api_key_helper, third_party) and loginExpiresAt.
pub(crate) fn parse_auth(success: bool, stdout: &str) -> AuthStatus {
    let json: serde_json::Value = serde_json::from_str(stdout.trim()).unwrap_or(serde_json::Value::Null);
    let method = json.get("authMethod").and_then(|v| v.as_str()).unwrap_or("").to_string();
    let expires = json.get("loginExpiresAt").and_then(|v| v.as_str()).map(String::from);
    AuthStatus { installed: true, signed_in: success && method != "none", method, expires }
}

#[tauri::command]
pub async fn claude_auth_status() -> Result<AuthStatus> {
    tauri::async_runtime::spawn_blocking(|| {
        let Some(program) = super::cli::claude_path() else { return Ok(AuthStatus { installed: false, signed_in: false, method: String::new(), expires: None }); };
        let output = quiet(&program).args(["auth", "status"]).stdin(Stdio::null()).output().map_err(err)?;
        Ok(parse_auth(output.status.success(), &String::from_utf8_lossy(&output.stdout)))
    }).await.map_err(err)?
}

#[cfg(test)]
mod tests {
    use super::*;
    fn options(mode: &str, resume: Option<&str>, model: Option<&str>) -> StartOptions {
        StartOptions { mode: mode.into(), resume: resume.map(Into::into), model: model.map(Into::into) }
    }

    #[test] fn args_drive_the_streaming_json_mode_like_the_agent_sdk() {
        let args = chat_args(&options("default", None, None)).unwrap();
        assert_eq!(args, ["-p", "--output-format", "stream-json", "--verbose", "--input-format", "stream-json", "--include-partial-messages", "--permission-prompt-tool=stdio", "--permission-mode", "default"]);
        let args = chat_args(&options("acceptEdits", Some("4f1c9a2e-77b0-4c1d-9d1e-0a1b2c3d4e5f"), Some("claude-opus-5-5"))).unwrap();
        assert!(args.ends_with(&["--resume".into(), "4f1c9a2e-77b0-4c1d-9d1e-0a1b2c3d4e5f".into(), "--model".into(), "claude-opus-5-5".into()]));
        assert!(chat_args(&options("plan", Some(""), Some("  "))).unwrap().ends_with(&["--permission-mode".into(), "plan".into()]));
    }

    #[test] fn nothing_from_the_panel_can_become_a_flag() {
        assert!(chat_args(&options("bypassPermissions", None, None)).is_err(), "only the three modes the panel offers");
        assert!(chat_args(&options("default", Some("--dangerously-skip-permissions"), None)).is_err());
        assert!(chat_args(&options("default", Some("a b"), None)).is_err());
        assert!(chat_args(&options("default", None, Some("--settings=x"))).is_err());
        assert!(chat_args(&options("default", None, Some("opus; rm -rf /"))).is_err());
        assert!(chat_args(&options("default", None, Some("claude-sonnet-5-5[1m]"))).is_ok());
    }

    #[test] fn auth_status_is_read_from_the_documented_fields() {
        let signed = parse_auth(true, r#"{"authMethod":"claude.ai","configDirectory":"/home/a/.claude","loginExpiresAt":"2027-01-01T00:00:00Z"}"#);
        assert_eq!(signed, AuthStatus { installed: true, signed_in: true, method: "claude.ai".into(), expires: Some("2027-01-01T00:00:00Z".into()) });
        assert!(parse_auth(true, r#"{"authMethod":"api_key","loginExpiresAt":null}"#).signed_in);
        assert!(!parse_auth(false, r#"{"authMethod":"none"}"#).signed_in, "exit code 1: not signed in");
        assert!(!parse_auth(true, r#"{"authMethod":"none"}"#).signed_in);
        assert!(!parse_auth(false, "not json").signed_in);
    }

    #[test] fn only_single_json_objects_are_written() {
        assert!(check_line(r#"{"type":"user"}"#).is_ok());
        assert!(check_line("{\"a\":1}\n{\"b\":2}").is_err());
        assert!(check_line("[1,2]").is_err());
        assert!(check_line("hello").is_err());
        assert!(check_line(INITIALIZE).is_ok());
    }
}
