import * as Y from "yjs";
import { Awareness, applyAwarenessUpdate, encodeAwarenessUpdate, removeAwarenessStates } from "y-protocols/awareness";
import { RoomEvent, type Participant, type RemoteParticipant, type Room } from "livekit-client";
import { flushSync } from "react-dom";

/**
 * Live code for Veyra Connect: one person shares a file, everyone sees it change as they type, with named cursors.
 * Guests can type too when the host allows editing. Each share has its own Yjs document, owned by the person
 * sharing; it ends when they stop sharing or leave. Everything travels over the room's data channel: small edits
 * as packets, whole files (for people who join later) as byte streams, which LiveKit splits into chunks.
 */
const TOPIC = "veyra.code";
const STREAM = "veyra.code.state";
const PACKET_LIMIT = 14_000;
export const MAX_SHARED_FILE = 1_000_000;

const enum Kind { Start = 1, Update = 2, State = 3, Stop = 4, Awareness = 5, Hello = 6 }
const REMOTE = Symbol("remote");
const encoder = new TextEncoder(), decoder = new TextDecoder();

export type ShareInfo = { id: string; owner: string; ownerName: string; path: string; language: string };
export type Share = ShareInfo & { doc: Y.Doc; text: Y.Text; awareness: Awareness; mine: boolean };

/** A frame: kind (1 byte), share id (8 bytes), then the payload. */
function frame(kind: Kind, id: string, payload: Uint8Array): Uint8Array<ArrayBuffer> {
  const out = new Uint8Array(9 + payload.length);
  out[0] = kind; out.set(encoder.encode(id.padEnd(8).slice(0, 8)), 1); out.set(payload, 9);
  return out;
}
const unframe = (data: Uint8Array) => ({ kind: data[0] as Kind, id: decoder.decode(data.subarray(1, 9)).trim(), payload: data.subarray(9) });
const newId = () => Math.random().toString(36).slice(2, 10).padEnd(8, "0");

export class CodeSync {
  share: Share | null = null;
  private listeners = new Set<() => void>();
  private disposed = false;

  constructor(private room: Room, private me: { name: string; color: string }, private canGuestsEdit: () => boolean) {
    room.on(RoomEvent.DataReceived, this.onData);
    room.on(RoomEvent.ParticipantConnected, this.onJoin);
    room.on(RoomEvent.ParticipantDisconnected, this.onLeave);
    room.registerByteStreamHandler(STREAM, async (reader, from) => {
      const chunks = await reader.readAll();
      const data = new Uint8Array(chunks.reduce((n, c) => n + c.length, 0));
      let at = 0; for (const chunk of chunks) { data.set(chunk, at); at += chunk.length; }
      this.receive(data, from.identity);
    });
    // Someone may already be sharing: ask.
    void this.send(frame(Kind.Hello, "", new Uint8Array()));
  }

  subscribe(listener: () => void) { this.listeners.add(listener); return () => { this.listeners.delete(listener); }; }
  private changed() { for (const listener of this.listeners) listener(); }

  /** Whether this person may type in the shared file. */
  canEdit(identity = this.room.localParticipant.identity) { return !!this.share && (identity === this.share.owner || this.canGuestsEdit()); }

  /** Start sharing a file: everyone sees `content` and follows it as it changes. */
  start(path: string, language: string, content: string): Share {
    if (content.length > MAX_SHARED_FILE) throw new Error("This file is too large to share live (1 MB at most).");
    this.end(true);
    const doc = new Y.Doc();
    const text = doc.getText("code");
    text.insert(0, content);
    const info: ShareInfo = { id: newId(), owner: this.room.localParticipant.identity, ownerName: this.me.name, path, language };
    this.share = this.attach(info, doc, true);
    void this.send(frame(Kind.Start, info.id, encoder.encode(JSON.stringify(info))));
    void this.sendState();
    this.changed();
    return this.share;
  }
  /** Stop sharing (when it's mine) or stop following (when it's someone else's). */
  end(announce = true) {
    const share = this.share;
    if (!share) return;
    if (share.mine && announce) void this.send(frame(Kind.Stop, share.id, new Uint8Array()));
    removeAwarenessStates(share.awareness, [share.doc.clientID], "local");
    share.awareness.destroy(); share.doc.destroy();
    this.share = null;
    this.changed();
  }
  destroy() {
    if (this.disposed) return;
    this.disposed = true;
    this.end(true);
    this.room.off(RoomEvent.DataReceived, this.onData);
    this.room.off(RoomEvent.ParticipantConnected, this.onJoin);
    this.room.off(RoomEvent.ParticipantDisconnected, this.onLeave);
    try { this.room.unregisterByteStreamHandler(STREAM); } catch { /* room already closed */ }
    this.listeners.clear();
  }

  private attach(info: ShareInfo, doc: Y.Doc, mine: boolean): Share {
    const awareness = new Awareness(doc);
    awareness.setLocalStateField("user", { name: this.me.name, color: this.me.color, identity: this.room.localParticipant.identity });
    doc.on("update", (update: Uint8Array, origin: unknown) => {
      if (origin === REMOTE || this.share?.doc !== doc) return;
      void this.send(frame(Kind.Update, info.id, update));
    });
    awareness.on("update", ({ added, updated, removed }: { added: number[]; updated: number[]; removed: number[] }, origin: unknown) => {
      if (origin === REMOTE || this.share?.doc !== doc) return;
      void this.send(frame(Kind.Awareness, info.id, encodeAwarenessUpdate(awareness, [...added, ...updated, ...removed])));
    });
    awareness.on("change", () => this.changed());
    return { ...info, doc, text: doc.getText("code"), awareness, mine };
  }

  private async send(data: Uint8Array<ArrayBuffer>, to?: string[]) {
    if (this.disposed || this.room.state !== "connected") return;
    try {
      if (data.length <= PACKET_LIMIT) await this.room.localParticipant.publishData(data, { reliable: true, topic: TOPIC, destinationIdentities: to });
      else await this.room.localParticipant.sendBytes(data, { topic: STREAM, destinationIdentities: to, name: "code" });
    } catch (error) { console.warn("Veyra Connect: live code message not sent", error); }
  }
  /** The whole shared file (as a Yjs update) and my cursor, for everyone or for someone who just joined. */
  private async sendState(to?: string[]) {
    const share = this.share;
    if (!share?.mine) return;
    if (to) await this.send(frame(Kind.Start, share.id, encoder.encode(JSON.stringify({ id: share.id, owner: share.owner, ownerName: share.ownerName, path: share.path, language: share.language }))), to);
    await this.send(frame(Kind.State, share.id, Y.encodeStateAsUpdate(share.doc)), to);
    await this.send(frame(Kind.Awareness, share.id, encodeAwarenessUpdate(share.awareness, [...share.awareness.getStates().keys()])), to);
  }

  private onData = (payload: Uint8Array, participant?: RemoteParticipant | Participant, _kind?: unknown, topic?: string) => {
    if (topic !== TOPIC || !participant) return;
    this.receive(payload, participant.identity);
  };
  private receive(data: Uint8Array, from: string) {
    if (this.disposed || data.length < 9) return;
    const { kind, id, payload } = unframe(data);
    if (kind === Kind.Hello) { if (this.share?.mine) void this.sendState([from]); return; }
    if (kind === Kind.Start) {
      let info: ShareInfo;
      try { info = JSON.parse(decoder.decode(payload)); } catch { return; }
      // Only the sender can start a share in their own name.
      if (info.owner !== from || info.id !== id || typeof info.path !== "string") return;
      if (this.share?.id === id) return;
      this.end(false);
      this.share = this.attach({ id, owner: from, ownerName: String(info.ownerName || "Someone").slice(0, 60), path: info.path.slice(0, 300), language: String(info.language || "plaintext").slice(0, 40) }, new Y.Doc(), false);
      this.changed();
      return;
    }
    const share = this.share;
    if (!share || share.id !== id) return;
    if (kind === Kind.Stop) { if (from === share.owner) this.end(false); return; }
    if (kind === Kind.Awareness) { try { applyAwarenessUpdate(share.awareness, payload, REMOTE); } catch { /* malformed */ } return; }
    if (kind === Kind.Update || kind === Kind.State) {
      // The person sharing always may; others only while the host allows guests to edit.
      if (from !== share.owner && !(kind === Kind.Update && this.canGuestsEdit())) return;
      // The host's editor keeps its text in React state. Update it now, not on the next render: otherwise the editor
      // component compares against text that is a keystroke old and writes it back, undoing the newest edits.
      try { flushSync(() => Y.applyUpdate(share.doc, payload, REMOTE)); } catch (error) { console.warn("Veyra Connect: bad live code update", error); }
    }
  }
  private onJoin = (participant: RemoteParticipant) => { if (this.share?.mine) void this.sendState([participant.identity]); };
  private onLeave = (participant: RemoteParticipant) => {
    const share = this.share;
    if (!share) return;
    if (participant.identity === share.owner) { this.end(false); return; }
    const gone = [...share.awareness.getStates()].filter(([, state]) => (state as { user?: { identity?: string } }).user?.identity === participant.identity).map(([client]) => client);
    if (gone.length) removeAwarenessStates(share.awareness, gone, REMOTE);
  };
}

/** CSS for other people's cursors and selections in a shared file (y-monaco adds a class per Yjs client). */
export function cursorStyles(share: Share | null): string {
  if (!share) return "";
  const rules: string[] = [];
  share.awareness.getStates().forEach((state, client) => {
    const user = (state as { user?: { name?: string; color?: string } }).user;
    if (client === share.doc.clientID || !user) return;
    const color = /^#[0-9a-f]{6}$/i.test(user.color || "") ? user.color! : "#4fc3f7";
    const name = String(user.name || "Guest").replace(/["\\\n]/g, "").slice(0, 40);
    rules.push(`.yRemoteSelection-${client}{background:${color}33}`,
      `.yRemoteSelectionHead-${client}{position:absolute;border-left:2px solid ${color};height:100%;box-sizing:border-box}`,
      `.yRemoteSelectionHead-${client}::after{content:"${name}";position:absolute;top:-1.15em;left:-2px;padding:0 4px;border-radius:3px 3px 3px 0;background:${color};color:#0b0d10;font:600 10px/1.3 system-ui,sans-serif;white-space:nowrap;pointer-events:none;z-index:5}`);
  });
  return rules.join("\n");
}
