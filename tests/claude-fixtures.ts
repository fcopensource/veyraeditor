// A recorded-style Claude Code session in the shapes of Anthropic's Agent SDK (SDKMessage, SDKControlRequest),
// used by the protocol tests and the panel tests. One turn: Claude reads a file, asks to edit it, edits, finishes.
const SESSION = "4f1c9a2e-77b0-4c1d-9d1e-0a1b2c3d4e5f";
const line = (o: unknown) => JSON.stringify(o);
const stream = (event: unknown) => line({ type: "stream_event", event, parent_tool_use_id: null, uuid: "u", session_id: SESSION });

export const ROOT = "/work/shop";
export const SESSION_ID = SESSION;

export const init = line({ type: "system", subtype: "init", session_id: SESSION, model: "claude-opus-5-5", claude_code_version: "2.1.330", cwd: ROOT, tools: ["Read", "Edit", "Bash"], mcp_servers: [], permissionMode: "default", slash_commands: [], output_style: "default", skills: [], plugins: [], apiKeySource: "none", uuid: "u0" });
export const initialized = line({ type: "control_response", response: { subtype: "success", request_id: "veyra-initialize", response: {} } });

/** Before the permission prompt. */
export const turnStart = [
  stream({ type: "message_start", message: { id: "msg_1", role: "assistant", content: [] } }),
  stream({ type: "content_block_start", index: 0, content_block: { type: "text", text: "" } }),
  stream({ type: "content_block_delta", index: 0, delta: { type: "text_delta", text: "Let me look at " } }),
  stream({ type: "content_block_delta", index: 0, delta: { type: "text_delta", text: "the cart code." } }),
  line({ type: "assistant", message: { id: "msg_1", role: "assistant", content: [{ type: "text", text: "Let me look at the cart code." }] }, parent_tool_use_id: null, uuid: "u1", session_id: SESSION }),
  line({ type: "assistant", message: { id: "msg_1", role: "assistant", content: [{ type: "tool_use", id: "toolu_read", name: "Read", input: { file_path: `${ROOT}/src/cart.ts` } }] }, parent_tool_use_id: null, uuid: "u2", session_id: SESSION }),
  line({ type: "user", message: { role: "user", content: [{ type: "tool_result", tool_use_id: "toolu_read", content: "1\texport const total = (a, b) => a + b;" }] }, parent_tool_use_id: null, uuid: "u3", session_id: SESSION }),
  line({ type: "assistant", message: { id: "msg_2", role: "assistant", content: [{ type: "tool_use", id: "toolu_edit", name: "Edit", input: { file_path: `${ROOT}/src/cart.ts`, old_string: "export const total = (a, b) => a + b;", new_string: "export const total = (a: number, b: number): number => a + b;" } }] }, parent_tool_use_id: null, uuid: "u4", session_id: SESSION }),
  line({ type: "control_request", request_id: "req_edit", request: { subtype: "can_use_tool", tool_name: "Edit", tool_use_id: "toolu_edit", input: { file_path: `${ROOT}/src/cart.ts`, old_string: "export const total = (a, b) => a + b;", new_string: "export const total = (a: number, b: number): number => a + b;" }, permission_suggestions: [{ type: "setMode", mode: "acceptEdits", destination: "session" }], decision_reason: "Edits need your approval" } }),
];

/** After the user allows the edit. */
export const turnEnd = [
  line({ type: "user", message: { role: "user", content: [{ type: "tool_result", tool_use_id: "toolu_edit", content: "The file src/cart.ts has been updated." }] }, parent_tool_use_id: null, uuid: "u5", session_id: SESSION }),
  stream({ type: "message_start", message: { id: "msg_3", role: "assistant", content: [] } }),
  stream({ type: "content_block_start", index: 0, content_block: { type: "text", text: "" } }),
  stream({ type: "content_block_delta", index: 0, delta: { type: "text_delta", text: "Added **types** to `total`." } }),
  line({ type: "assistant", message: { id: "msg_3", role: "assistant", content: [{ type: "text", text: "Added **types** to `total`." }] }, parent_tool_use_id: null, uuid: "u6", session_id: SESSION }),
  line({ type: "result", subtype: "success", is_error: false, duration_ms: 8400, duration_api_ms: 7000, num_turns: 3, result: "Added **types** to `total`.", stop_reason: "end_turn", session_id: SESSION, total_cost_usd: 0.0123, usage: {}, permission_denials: [], uuid: "u7" }),
];

export const notSignedIn = [
  line({ type: "assistant", message: { id: "msg_x", role: "assistant", content: [{ type: "text", text: "Not logged in · Please run /login" }] }, error: "authentication_failed", parent_tool_use_id: null, uuid: "e1", session_id: SESSION }),
  line({ type: "result", subtype: "success", is_error: true, duration_ms: 50, duration_api_ms: 0, num_turns: 1, result: "Not logged in · Please run /login", stop_reason: null, session_id: SESSION, total_cost_usd: 0, usage: {}, permission_denials: [], uuid: "e2" }),
];
