import { invoke } from "@tauri-apps/api/core";

/** What veyraeditor.com returns for a room: where it is, a pass to join it, and its settings. */
export type RoomSettings = { v: 1; host: number; hostName: string; title: string; locked: boolean; allowEdit: boolean; created: number };
export type JoinInfo = { url: string; token: string; code: string; title: string; host: boolean; hostName: string; invite: string; identity: string; settings: RoomSettings };
export type HostAction = "lock" | "unlock" | "allow-edit" | "deny-edit" | "mute" | "remove" | "end";

export const createRoom = (title: string) => invoke<JoinInfo>("connect_create", { title });
export const joinRoom = (code: string) => invoke<JoinInfo>("connect_join", { code });
export const hostAction = (code: string, action: HostAction, identity?: string) => invoke<{ settings: RoomSettings }>("connect_host", { code, action, identity: identity ?? null });

export const recordStart = (name: string, extension: string) => invoke<{ id: number; path: string }>("connect_record_start", { name, extension });
export const recordAppend = (id: number, data: string) => invoke<void>("connect_record_append", { id, data });
export const recordFinish = (id: number) => invoke<string>("connect_record_finish", { id });
export const saveImage = (name: string, data: string) => invoke<string>("connect_save_image", { name, data });
export const reveal = (path: string) => invoke<void>("connect_reveal", { path });

/** "kfp-wxqa-mzt" from a code, an invite link (https://veyraeditor.com/connect/…) or a veyra://connect/… link. */
export function parseRoomCode(input: string): string | null {
  const match = input.trim().toLowerCase().match(/(?:^|connect\/)([a-hj-km-np-z]{3}-[a-hj-km-np-z]{4}-[a-hj-km-np-z]{3})(?:$|[/?#\s])/);
  return match ? match[1] : null;
}

export const settingsOf = (metadata: string | undefined): RoomSettings | null => {
  try { const value = JSON.parse(metadata || ""); return value?.v === 1 ? value : null; } catch { return null; }
};
/** A participant's own metadata, signed by the server: who they are and whether they host. */
export const personOf = (metadata: string | undefined): { userId: number; host: boolean } => {
  try { const value = JSON.parse(metadata || "{}"); return { userId: Number(value.userId) || 0, host: value.host === true }; } catch { return { userId: 0, host: false }; }
};

export const COLORS = ["#ff7a59", "#4fc3f7", "#b388ff", "#69f0ae", "#ffd54f", "#f06292", "#4db6ac", "#9fa8da", "#ffb74d", "#81c784"];
export const colorFor = (identity: string) => COLORS[[...identity].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % COLORS.length];
export const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]!.toUpperCase()).join("") || "?";

/** Base64 for the Rust side, in slices so large recordings don't overflow the call stack. */
export function toBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
}
