import { useCallback, useEffect, useMemo, useReducer, useRef, useState, type FormEvent, type ReactNode } from "react";
import { invoke } from "@tauri-apps/api/core";
import { openUrl } from "@tauri-apps/plugin-opener";
import { marked } from "marked";
import DOMPurify from "dompurify";
import { MonacoBinding } from "y-monaco";
import * as Y from "yjs";
import {
  DisconnectReason, LocalVideoTrack, Room, RoomEvent, ScreenSharePresets, Track, VideoPresets, createLocalVideoTrack,
  type LocalParticipant, type Participant, type RemoteParticipant, type RemoteTrack, type TrackPublication,
} from "livekit-client";
import {
  Camera, Check, Circle, Code2, Copy, Crown, Eye, Hand, Link2, LoaderCircle, Lock, LogIn, LogOut, Maximize2, MessageSquare, Mic, MicOff,
  Minimize2, MonitorUp, Pencil, PhoneOff, Plus, Radio, Send, Square, Unlock, UserMinus, Users, Video, VideoOff, VolumeX, X,
} from "lucide-react";
import { monaco } from "../editor";
import { accountChanged } from "../AccountButton";
import {
  colorFor, createRoom, hostAction, initials, joinRoom, parseRoomCode, personOf, recordAppend, recordFinish, recordStart, reveal, saveImage,
  settingsOf, toBase64, type HostAction, type JoinInfo, type RoomSettings,
} from "./api";
import { CodeSync, MAX_SHARED_FILE, cursorStyles, type Share } from "./sync";
import "./connect.css";

const SITE = "https://veyraeditor.com";
const CHAT = "veyra.chat", HISTORY = "veyra.chat.history", SIGNALS = "veyra.signal";
const RECENT_KEY = "veyra.connect.recent";
type Account = { name: string; email: string };
type Message = { id: string; from: string; name: string; text: string; at: number; system?: boolean };
type Recent = { code: string; title: string; at: number };
type Recording = { id: number; path: string; recorder: MediaRecorder; stop: () => void; started: number };
type Saved = { message: string; path?: string };
/** What the editor can give Connect: the open file and its selection, and the editor to share it from. */
export type EditorSource = { path: string; language: string; model: monaco.editor.ITextModel; editor: monaco.editor.IStandaloneCodeEditor; selection: string } | null;

const readRecent = (): Recent[] => { try { const v = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]"); return Array.isArray(v) ? v.slice(0, 5) : []; } catch { return []; } };
const remember = (code: string, title: string) => { try { localStorage.setItem(RECENT_KEY, JSON.stringify([{ code, title, at: Date.now() }, ...readRecent().filter(r => r.code !== code)].slice(0, 5))); } catch { /* storage off */ } };
const errorText = (error: unknown) => String((error as Error)?.message ?? error ?? "Something went wrong").replace(/^Error:\s*/, "");
const nameOf = (p: Participant) => p.name || p.identity;
const time = (at: number) => new Date(at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
const stamp = () => { const d = new Date(), p = (n: number) => String(n).padStart(2, "0"); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}.${p(d.getMinutes())}.${p(d.getSeconds())}`; };
const encoder = new TextEncoder(), decoder = new TextDecoder();

type Props = {
  visible: boolean; onClose: () => void; notify: (message: string) => void; onUnread: (count: number) => void;
  editorSource: () => EditorSource; joinRequest: { code: string; nonce: number } | null; wide: boolean; onWide: (wide: boolean) => void;
};

/** Veyra Connect: live rooms with video, voice, screen sharing, chat, live code and recording. */
export function ConnectPanel({ visible, onClose, notify, onUnread, editorSource, joinRequest, wide, onWide }: Props) {
  const [account, setAccount] = useState<Account | null | undefined>(undefined);
  const [stage, setStage] = useState<"home" | "prejoin" | "connecting" | "room">("home");
  const [pending, setPending] = useState<{ kind: "create"; title: string } | { kind: "join"; code: string } | null>(null);
  const [error, setError] = useState("");
  const [info, setInfo] = useState<JoinInfo | null>(null);
  const [settings, setSettings] = useState<RoomSettings | null>(null);
  const [, refresh] = useReducer((n: number) => n + 1, 0);
  const [tab, setTab] = useState<"chat" | "code" | "people">("chat");
  const [messages, setMessages] = useState<Message[]>([]);
  const [unread, setUnread] = useState(0);
  const [hands, setHands] = useState<Set<string>>(new Set());
  const [recordingBy, setRecordingBy] = useState<Map<string, string>>(new Map());
  const [recording, setRecording] = useState<Recording | null>(null);
  const [saved, setSaved] = useState<Saved | null>(null);
  const [banner, setBanner] = useState("");
  const [audioBlocked, setAudioBlocked] = useState(false);
  const [share, setShare] = useState<Share | null>(null);
  const [devices, setDevices] = useState<{ mics: MediaDeviceInfo[]; cams: MediaDeviceInfo[] }>({ mics: [], cams: [] });
  const [micOn, setMicOn] = useState(true), [camOn, setCamOn] = useState(true);
  const [micId, setMicId] = useState(""), [camId, setCamId] = useState("");
  const [busy, setBusy] = useState("");
  const room = useRef<Room | null>(null);
  const sync = useRef<CodeSync | null>(null);
  const audio = useRef<HTMLDivElement>(null);
  const names = useRef(new Map<string, string>());
  const leaving = useRef(false);
  const tabRef = useRef(tab), visibleRef = useRef(visible);
  tabRef.current = tab; visibleRef.current = visible;

  /* ---------- Account ---------- */
  const loadAccount = useCallback(() => { invoke<Account | null>("veyra_account").then(a => setAccount(a?.email ? a : null)).catch(() => setAccount(null)); }, []);
  useEffect(() => { loadAccount(); window.addEventListener("veyra-account", loadAccount); return () => window.removeEventListener("veyra-account", loadAccount); }, [loadAccount]);

  /* ---------- Unread chat ---------- */
  useEffect(() => { if (visible && tab === "chat") setUnread(0); }, [visible, tab]);
  useEffect(() => { onUnread(unread); }, [unread, onUnread]);

  /* ---------- Invite links (veyra://connect/<code>) ---------- */
  useEffect(() => {
    if (!joinRequest) return;
    if (room.current) { if (info?.code !== joinRequest.code) setError(`Leave this room first to join ${joinRequest.code}.`); return; }
    setPending({ kind: "join", code: joinRequest.code }); setError(""); setStage("prejoin");
  }, [joinRequest]); // eslint-disable-line react-hooks/exhaustive-deps

  const addMessage = useCallback((message: Message) => {
    setMessages(list => list.some(m => m.id === message.id) ? list : [...list, message].slice(-500));
    if (!message.system && message.from !== room.current?.localParticipant.identity && !(visibleRef.current && tabRef.current === "chat")) setUnread(n => n + 1);
  }, []);
  const system = useCallback((text: string) => addMessage({ id: crypto.randomUUID(), from: "", name: "", text, at: Date.now(), system: true }), [addMessage]);

  /* ---------- Joining ---------- */
  async function enter() {
    if (!pending) return;
    setError(""); setStage("connecting");
    let pass: JoinInfo;
    try { pass = pending.kind === "create" ? await createRoom(pending.title) : await joinRoom(pending.code); }
    catch (e) { setError(errorText(e)); setStage("prejoin"); if (/sign in/i.test(errorText(e))) loadAccount(); return; }
    const next = new Room({
      adaptiveStream: true, dynacast: true,
      videoCaptureDefaults: { resolution: VideoPresets.h540.resolution },
      publishDefaults: { simulcast: true, screenShareEncoding: ScreenSharePresets.h1080fps15.encoding },
      audioCaptureDefaults: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
    });
    wire(next);
    try {
      await next.connect(pass.url, pass.token);
    } catch (e) {
      next.removeAllListeners(); setError("Could not connect to the room: " + errorText(e)); setStage("prejoin"); return;
    }
    room.current = next; leaving.current = false;
    setInfo(pass); setSettings(settingsOf(next.metadata) ?? pass.settings); setMessages([]); setHands(new Set()); setRecordingBy(new Map());
    remember(pass.code, pass.title);
    names.current.set(next.localParticipant.identity, nameOf(next.localParticipant));
    // People already in the room: their messages should carry their names too, not their room identities.
    next.remoteParticipants.forEach(p => names.current.set(p.identity, nameOf(p)));
    const color = colorFor(next.localParticipant.identity);
    const code = new CodeSync(next, { name: nameOf(next.localParticipant), color }, () => settingsOf(next.metadata)?.allowEdit === true);
    code.subscribe(() => { setShare(code.share ? { ...code.share } : null); });
    sync.current = code;
    setStage("room"); setTab("chat");
    system(pass.host ? `You started “${pass.title}”. Invite people with the code ${pass.code}.` : `You joined “${pass.title}”, hosted by ${pass.hostName}.`);
    // Turn on the mic and camera after joining, so a missing or blocked device never stops you getting in.
    try { await next.localParticipant.setMicrophoneEnabled(micOn, micId ? { deviceId: micId } : undefined); }
    catch (e) { setBanner("Your microphone is unavailable: " + errorText(e)); }
    try { await next.localParticipant.setCameraEnabled(camOn, camId ? { deviceId: camId } : undefined); }
    catch (e) { setBanner("Your camera is unavailable: " + errorText(e)); }
    setAudioBlocked(!next.canPlaybackAudio);
    refresh();
  }

  function wire(r: Room) {
    const update = () => refresh();
    r.on(RoomEvent.ParticipantConnected, (p: RemoteParticipant) => {
      names.current.set(p.identity, nameOf(p)); system(`${nameOf(p)} joined`); update();
      // The longest-present person brings newcomers up to date: chat so far, raised hands, recordings.
      if (oldest(r) === r.localParticipant.identity) {
        setMessages(list => { const history = list.filter(m => !m.system).slice(-100); if (history.length) void r.localParticipant.sendText(JSON.stringify(history), { topic: HISTORY, destinationIdentities: [p.identity] }).catch(() => {}); return list; });
      }
      setHands(set => { if (set.has(r.localParticipant.identity)) signal(r, { hand: true }, [p.identity]); return set; });
      setRecording(rec => { if (rec) signal(r, { recording: true }, [p.identity]); return rec; });
    });
    r.on(RoomEvent.ParticipantDisconnected, (p: RemoteParticipant) => {
      system(`${nameOf(p)} left`);
      setHands(set => { if (!set.has(p.identity)) return set; const next = new Set(set); next.delete(p.identity); return next; });
      setRecordingBy(map => { if (!map.has(p.identity)) return map; const next = new Map(map); next.delete(p.identity); return next; });
      update();
    });
    for (const event of [RoomEvent.TrackPublished, RoomEvent.TrackUnpublished, RoomEvent.TrackMuted, RoomEvent.TrackUnmuted, RoomEvent.LocalTrackPublished,
      RoomEvent.LocalTrackUnpublished, RoomEvent.ActiveSpeakersChanged, RoomEvent.ParticipantNameChanged, RoomEvent.ConnectionQualityChanged, RoomEvent.TrackUnsubscribed] as const) r.on(event, update);
    r.on(RoomEvent.TrackSubscribed, (track: RemoteTrack) => {
      if (track.kind === Track.Kind.Audio && audio.current) { const element = track.attach(); element.dataset.connect = "1"; audio.current.appendChild(element); }
      update();
    });
    r.on(RoomEvent.TrackUnsubscribed, (track: RemoteTrack) => { if (track.kind === Track.Kind.Audio) track.detach().forEach(el => el.remove()); });
    r.on(RoomEvent.AudioPlaybackStatusChanged, () => setAudioBlocked(!r.canPlaybackAudio));
    r.on(RoomEvent.RoomMetadataChanged, (metadata: string) => {
      const next = settingsOf(metadata); if (!next) return;
      setSettings(previous => {
        if (previous && previous.locked !== next.locked) system(next.locked ? "The host locked the room: no one else can join." : "The host unlocked the room.");
        if (previous && previous.allowEdit !== next.allowEdit) system(next.allowEdit ? "The host lets everyone edit shared code." : "Only the person sharing can edit shared code now.");
        return next;
      });
    });
    r.on(RoomEvent.Reconnecting, () => setBanner("Connection lost. Reconnecting…"));
    r.on(RoomEvent.Reconnected, () => setBanner(""));
    r.on(RoomEvent.Disconnected, (reason?: DisconnectReason) => {
      const why = leaving.current ? "" : reason === DisconnectReason.PARTICIPANT_REMOVED ? "The host removed you from the room."
        : reason === DisconnectReason.ROOM_DELETED ? "The host ended the room." : reason === DisconnectReason.DUPLICATE_IDENTITY ? "You joined this room somewhere else."
        : "You were disconnected from the room.";
      cleanup();
      if (why) setError(why);
    });
    r.registerTextStreamHandler(CHAT, async (reader, from) => {
      const text = await reader.readAll();
      try { const m = JSON.parse(text); if (typeof m.text === "string" && typeof m.id === "string") addMessage({ id: m.id.slice(0, 64), from: from.identity, name: names.current.get(from.identity) || (r.remoteParticipants.get(from.identity)?.name) || from.identity, text: m.text.slice(0, 20_000), at: Date.now() }); } catch { /* not a message */ }
    });
    r.registerTextStreamHandler(HISTORY, async reader => {
      try {
        const list = JSON.parse(await reader.readAll());
        if (!Array.isArray(list)) return;
        setMessages(current => {
          const known = new Set(current.map(m => m.id));
          const earlier = list.filter((m: Message) => typeof m?.text === "string" && typeof m.id === "string" && !known.has(m.id)).slice(-100)
            .map((m: Message) => ({ id: m.id.slice(0, 64), from: String(m.from), name: String(m.name).slice(0, 60), text: m.text.slice(0, 20_000), at: Number(m.at) || Date.now() }));
          return [...earlier, ...current];
        });
      } catch { /* malformed */ }
    });
    r.on(RoomEvent.DataReceived, (payload: Uint8Array, participant?: RemoteParticipant, _kind?: unknown, topic?: string) => {
      if (topic !== SIGNALS || !participant) return;
      let signalData: { hand?: boolean; recording?: boolean };
      try { signalData = JSON.parse(decoder.decode(payload)); } catch { return; }
      if (typeof signalData.hand === "boolean") {
        const up = signalData.hand;
        setHands(set => { const next = new Set(set); if (up) next.add(participant.identity); else next.delete(participant.identity); return next; });
        if (up) system(`${nameOf(participant)} raised their hand ✋`);
      }
      if (typeof signalData.recording === "boolean") {
        const on = signalData.recording;
        setRecordingBy(map => { const next = new Map(map); if (on) next.set(participant.identity, nameOf(participant)); else next.delete(participant.identity); return next; });
        system(on ? `${nameOf(participant)} started recording` : `${nameOf(participant)} stopped recording`);
      }
    });
  }
  const oldest = (r: Room) => [r.localParticipant as Participant, ...r.remoteParticipants.values()]
    .filter(p => p.joinedAt).sort((a, b) => a.joinedAt!.getTime() - b.joinedAt!.getTime() || a.identity.localeCompare(b.identity))[0]?.identity;
  const signal = (r: Room, data: object, to?: string[]) => { void r.localParticipant.publishData(encoder.encode(JSON.stringify(data)), { reliable: true, topic: SIGNALS, destinationIdentities: to }).catch(() => {}); };

  function cleanup() {
    const r = room.current;
    room.current = null;
    sync.current?.destroy(); sync.current = null;
    setRecording(rec => { rec?.stop(); return null; });
    audio.current?.replaceChildren();
    r?.removeAllListeners();
    setShare(null); setInfo(null); setSettings(null); setBanner(""); setAudioBlocked(false);
    setStage("home"); setPending(null);
  }
  async function leave() { leaving.current = true; const r = room.current; cleanup(); await r?.disconnect(); }
  useEffect(() => () => { leaving.current = true; void room.current?.disconnect(); }, []);

  /* ---------- Controls ---------- */
  const local = room.current?.localParticipant;
  const micEnabled = !!local?.isMicrophoneEnabled, camEnabled = !!local?.isCameraEnabled, screenEnabled = !!local?.isScreenShareEnabled;
  async function toggle(kind: "mic" | "cam" | "screen") {
    const lp = room.current?.localParticipant; if (!lp) return;
    try {
      if (kind === "mic") await lp.setMicrophoneEnabled(!lp.isMicrophoneEnabled, micId ? { deviceId: micId } : undefined);
      if (kind === "cam") await lp.setCameraEnabled(!lp.isCameraEnabled, camId ? { deviceId: camId } : undefined);
      // Video only. The computer's sound includes everyone else's voices from its speakers: sharing it sends them
      // back into the room, and they echo round and round, louder each time.
      if (kind === "screen") await lp.setScreenShareEnabled(!lp.isScreenShareEnabled, { audio: false, systemAudio: "exclude", selfBrowserSurface: "include", surfaceSwitching: "include" });
    } catch (e) {
      const text = errorText(e);
      if (!/permission denied by user|NotAllowedError|cancel/i.test(text) || kind !== "screen") setBanner(text);
    }
    refresh();
  }
  function toggleHand() {
    const r = room.current; if (!r) return;
    const up = !hands.has(r.localParticipant.identity);
    setHands(set => { const next = new Set(set); if (up) next.add(r.localParticipant.identity); else next.delete(r.localParticipant.identity); return next; });
    signal(r, { hand: up });
  }
  async function host(action: HostAction, identity?: string) {
    if (!info) return;
    setBusy(action + (identity || ""));
    try { const result = await hostAction(info.code, action, identity); setSettings(result.settings); if (action === "end") await leave(); }
    catch (e) { setBanner(errorText(e)); }
    finally { setBusy(""); }
  }
  async function copyInvite() {
    if (!info) return;
    try { await navigator.clipboard.writeText(`Join my Veyra Connect room “${info.title}”: ${info.invite}\nOr open Veyra Studio → Connect and enter the code ${info.code}`); notify("Invite copied"); setSaved({ message: "Invite link copied. Paste it to anyone with a Veyra account." }); }
    catch { setSaved({ message: `Invite link: ${info.invite}` }); }
  }

  /* ---------- Chat ---------- */
  async function sendChat(text: string) {
    const r = room.current; const body = text.trim(); if (!r || !body) return;
    const message: Message = { id: crypto.randomUUID(), from: r.localParticipant.identity, name: nameOf(r.localParticipant), text: body.slice(0, 20_000), at: Date.now() };
    addMessage(message);
    try { await r.localParticipant.sendText(JSON.stringify({ id: message.id, text: message.text }), { topic: CHAT }); }
    catch (e) { setBanner("Message not sent: " + errorText(e)); }
  }
  function sendSelection() {
    const source = editorSource();
    if (!source) { setBanner("Open a file in the editor first."); return; }
    const text = source.selection || source.model.getValue();
    if (text.length > 15_000) { setBanner("That's a lot of code: select a smaller part, or share the file live instead."); return; }
    void sendChat(`\`${source.path}\`\n\`\`\`${source.language}\n${text.replace(/```/g, "ˋˋˋ")}\n\`\`\``);
    setTab("chat");
  }

  /* ---------- Live code ---------- */
  const shareFile = useCallback(() => {
    const source = editorSource(); const code = sync.current;
    if (!code) return;
    if (!source) { setBanner("Open the file you want to share in the editor first."); return; }
    if (source.model.getValueLength() > MAX_SHARED_FILE) { setBanner("This file is too large to share live (1 MB at most)."); return; }
    try { code.start(source.path, source.language, source.model.getValue()); setTab("code"); }
    catch (e) { setBanner(errorText(e)); }
  }, [editorSource]);
  // Commands from the editor: "share this file", "send the selection to chat".
  useEffect(() => {
    const handler = (event: Event) => {
      const what = (event as CustomEvent<string>).detail;
      if (!room.current) { setBanner("Join or start a room first."); return; }
      if (what === "share-file") shareFile();
      if (what === "send-selection") sendSelection();
    };
    window.addEventListener("veyra-connect", handler);
    return () => window.removeEventListener("veyra-connect", handler);
  });
  // My own share edits the real file in the editor; guests' typing (when allowed) lands in it too.
  useEffect(() => {
    if (!share?.mine) return;
    const source = editorSource();
    if (!source || source.path !== share.path) return;
    const shared = sync.current?.share; if (!shared) return;
    const binding = new MonacoBinding(shared.text, source.model, new Set([source.editor]), shared.awareness);
    return () => binding.destroy();
  }, [share?.id, share?.mine]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------- Recording and screenshots ---------- */
  async function startRecording() {
    const r = room.current; if (!r || recording) return;
    let display: MediaStream;
    // The screen only: the call's voices are mixed in below, straight from the room. The computer's sound would add
    // them a second time, a moment late.
    try { display = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 30 }, audio: false }); }
    catch (e) { if (!/NotAllowed|cancel|denied/i.test(errorText(e))) setBanner("Can't record the screen: " + errorText(e)); return; }
    const context = new AudioContext();
    const mix = context.createMediaStreamDestination();
    const connected = new Set<string>();
    const add = (track?: MediaStreamTrack) => { if (!track || connected.has(track.id)) return; connected.add(track.id); context.createMediaStreamSource(new MediaStream([track])).connect(mix); };
    add(r.localParticipant.getTrackPublication(Track.Source.Microphone)?.track?.mediaStreamTrack);
    for (const p of r.remoteParticipants.values()) for (const pub of p.audioTrackPublications.values()) add(pub.track?.mediaStreamTrack);
    const onTrack = (track: RemoteTrack) => { if (track.kind === Track.Kind.Audio) add(track.mediaStreamTrack); };
    const onLocal = () => add(r.localParticipant.getTrackPublication(Track.Source.Microphone)?.track?.mediaStreamTrack);
    r.on(RoomEvent.TrackSubscribed, onTrack); r.on(RoomEvent.LocalTrackPublished, onLocal);
    const mime = ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm", "video/mp4"].find(type => MediaRecorder.isTypeSupported(type)) || "";
    const extension = mime.includes("mp4") ? "mp4" : "webm";
    let file: { id: number; path: string };
    try { file = await recordStart(`${info?.title || "Veyra Connect"} ${stamp()}`, extension); }
    catch (e) { display.getTracks().forEach(t => t.stop()); void context.close(); r.off(RoomEvent.TrackSubscribed, onTrack); r.off(RoomEvent.LocalTrackPublished, onLocal); setBanner(errorText(e)); return; }
    const recorder = new MediaRecorder(new MediaStream([...display.getVideoTracks(), ...mix.stream.getAudioTracks()]), mime ? { mimeType: mime, videoBitsPerSecond: 4_000_000 } : undefined);
    let writes = Promise.resolve(), failed = "";
    recorder.ondataavailable = event => {
      if (!event.data.size) return;
      writes = writes.then(async () => { if (failed) return; try { await recordAppend(file.id, toBase64(new Uint8Array(await event.data.arrayBuffer()))); } catch (e) { failed = errorText(e); recorder.state !== "inactive" && recorder.stop(); } });
    };
    recorder.onstop = () => {
      display.getTracks().forEach(t => t.stop()); void context.close();
      r.off(RoomEvent.TrackSubscribed, onTrack); r.off(RoomEvent.LocalTrackPublished, onLocal);
      if (room.current === r) signal(r, { recording: false });
      void writes.then(() => recordFinish(file.id)).then(path => setSaved({ message: failed ? `Recording stopped: ${failed}` : "Recording saved", path }), e => setSaved({ message: "Recording failed: " + errorText(e) }));
      setRecording(null);
    };
    display.getVideoTracks()[0]?.addEventListener("ended", () => { if (recorder.state !== "inactive") recorder.stop(); });
    recorder.start(3000);
    setRecording({ id: file.id, path: file.path, recorder, started: Date.now(), stop: () => { if (recorder.state !== "inactive") recorder.stop(); } });
    signal(r, { recording: true });
    system("You started recording. Everyone in the room can see that you are recording.");
  }
  async function screenshot(video: HTMLVideoElement | null, who: string) {
    if (!video || !video.videoWidth) { setBanner("Nothing to capture yet."); return; }
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth; canvas.height = video.videoHeight;
    canvas.getContext("2d")!.drawImage(video, 0, 0);
    const data = canvas.toDataURL("image/png").split(",")[1] || "";
    try { const path = await saveImage(`${who} ${stamp()}`, data); setSaved({ message: "Screenshot saved", path }); }
    catch (e) { setBanner(errorText(e)); }
  }

  /* ---------- Render ---------- */
  const r = room.current;
  const people: Participant[] = r ? [r.localParticipant, ...r.remoteParticipants.values()] : [];
  const screens = people.flatMap(p => { const pub = p.getTrackPublication(Track.Source.ScreenShare); return pub?.track && !pub.isMuted ? [{ p, pub }] : []; });
  const isHost = !!info?.host;
  const header = <div className="cx-head">
    <Radio size={15} className="cx-logo" /><b>{stage === "room" && info ? info.title : "Veyra Connect"}</b>
    {stage === "room" && <span className="cx-count" title="People in the room"><Users size={12} />{people.length}</span>}
    <span className="cx-grow" />
    <button title={wide ? "Narrower" : "Wider"} aria-label={wide ? "Make the panel narrower" : "Make the panel wider"} onClick={() => onWide(!wide)}>{wide ? <Minimize2 size={14} /> : <Maximize2 size={14} />}</button>
    <button title="Hide (you stay in the room)" aria-label="Hide Veyra Connect" onClick={onClose}><X size={15} /></button>
  </div>;

  let body: ReactNode;
  if (account === undefined) body = <div className="cx-center"><LoaderCircle className="spin" size={20} /></div>;
  else if (!account && stage !== "room") body = <SignIn onSignedIn={a => { setAccount(a); accountChanged(); }} />;
  else if (stage === "home") body = <Home account={account!} error={error} onStart={title => { setPending({ kind: "create", title }); setError(""); setStage("prejoin"); }}
    onJoin={code => { setPending({ kind: "join", code }); setError(""); setStage("prejoin"); }} onSignOut={async () => { await invoke("veyra_sign_out").catch(() => {}); setAccount(null); accountChanged(); }} />;
  else if (stage === "prejoin" || stage === "connecting") body = <PreJoin pending={pending!} error={error} connecting={stage === "connecting"} micOn={micOn} camOn={camOn} micId={micId} camId={camId}
    devices={devices} setDevices={setDevices} setMicOn={setMicOn} setCamOn={setCamOn} setMicId={setMicId} setCamId={setCamId} onBack={() => { setStage("home"); setError(""); }} onJoin={() => void enter()} />;
  else if (r && info) body = <>
    {banner && <div className="cx-banner" role="alert"><span>{banner}</span><button aria-label="Dismiss" onClick={() => setBanner("")}><X size={13} /></button></div>}
    {audioBlocked && <button className="cx-banner cx-audio" onClick={() => void r.startAudio().then(() => setAudioBlocked(false))}><VolumeX size={14} />Click to hear the room</button>}
    {recordingBy.size > 0 && <div className="cx-rec-note"><Circle size={9} fill="currentColor" />{[...recordingBy.values()].join(", ")} {recordingBy.size === 1 ? "is" : "are"} recording</div>}
    {saved && <div className="cx-saved" role="status"><Check size={14} /><span>{saved.message}</span>{saved.path && <button onClick={() => void reveal(saved.path!).catch(e => setBanner(errorText(e)))}>Show in folder</button>}<button aria-label="Dismiss" onClick={() => setSaved(null)}><X size={12} /></button></div>}
    <div className="cx-roombar">
      <button className="cx-code" title="Copy the invite link" onClick={() => void copyInvite()}><Link2 size={13} /><code>{info.code}</code><Copy size={12} /></button>
      {settings?.locked && <span className="cx-chip" title="No one else can join"><Lock size={11} />Locked</span>}
      {settings?.allowEdit && <span className="cx-chip" title="Everyone can type in shared code"><Pencil size={11} />Editing on</span>}
      {isHost && <span className="cx-chip host"><Crown size={11} />Host</span>}
    </div>
    <Stage people={people} screens={screens} hands={hands} onCapture={screenshot} isHost={isHost} busy={busy} onHost={(a, id) => void host(a, id)} />
    <div className="cx-tabs" role="tablist">
      <button role="tab" aria-selected={tab === "chat"} className={tab === "chat" ? "on" : ""} onClick={() => setTab("chat")}><MessageSquare size={13} />Chat{unread > 0 && <i>{unread}</i>}</button>
      <button role="tab" aria-selected={tab === "code"} className={tab === "code" ? "on" : ""} onClick={() => setTab("code")}><Code2 size={13} />Live code{share && <i className="dot" />}</button>
      <button role="tab" aria-selected={tab === "people"} className={tab === "people" ? "on" : ""} onClick={() => setTab("people")}><Users size={13} />People<small>{people.length}</small></button>
    </div>
    <div className="cx-tab">
      {tab === "chat" && <Chat messages={messages} me={r.localParticipant.identity} onSend={text => void sendChat(text)} onSendCode={sendSelection} />}
      {tab === "code" && <LiveCode share={share} sync={sync.current} canEdit={!!sync.current?.canEdit()} allowEdit={!!settings?.allowEdit} isHost={isHost}
        onShare={shareFile} onStop={() => sync.current?.end(true)} onToggleEdit={() => void host(settings?.allowEdit ? "deny-edit" : "allow-edit")} />}
      {tab === "people" && <People people={people} me={r.localParticipant} hands={hands} isHost={isHost} busy={busy} settings={settings}
        onHost={(a, id) => void host(a, id)} />}
    </div>
    <div className="cx-controls">
      <Control on={micEnabled} label={micEnabled ? "Mute" : "Unmute"} onClick={() => void toggle("mic")} icon={micEnabled ? <Mic size={17} /> : <MicOff size={17} />} />
      <Control on={camEnabled} label={camEnabled ? "Stop video" : "Start video"} onClick={() => void toggle("cam")} icon={camEnabled ? <Video size={17} /> : <VideoOff size={17} />} />
      <Control on={screenEnabled} accent label={screenEnabled ? "Stop sharing screen" : "Share screen"} onClick={() => void toggle("screen")} icon={<MonitorUp size={17} />} />
      <Control on={hands.has(r.localParticipant.identity)} accent label={hands.has(r.localParticipant.identity) ? "Lower hand" : "Raise hand"} onClick={toggleHand} icon={<Hand size={17} />} />
      <Control on={!!recording} rec label={recording ? "Stop recording" : "Record"} onClick={() => recording ? recording.stop() : void startRecording()} icon={recording ? <Square size={15} fill="currentColor" /> : <Circle size={16} />} />
      <button className="cx-leave" title="Leave the room" aria-label="Leave the room" onClick={() => void leave()}><PhoneOff size={17} /></button>
    </div>
  </>;

  return <div className={"cx-panel" + (visible ? "" : " hidden")} aria-label="Veyra Connect">
    {header}
    <div className="cx-body">{body}</div>
    <div ref={audio} hidden />
  </div>;
}

/* ---------- Sign in ---------- */
function SignIn({ onSignedIn }: { onSignedIn: (account: Account) => void }) {
  const [email, setEmail] = useState(""), [password, setPassword] = useState("");
  const [error, setError] = useState(""), [busy, setBusy] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError("");
    try { onSignedIn(await invoke<Account>("veyra_sign_in", { email, password })); setPassword(""); }
    catch (e) { setError(errorText(e)); }
    finally { setBusy(false); }
  }
  return <form className="cx-card cx-signin" onSubmit={e => void submit(e)}>
    <div className="cx-hero"><Radio size={26} /><h2>Code together, live</h2><p>Video calls, screen sharing, chat and live code with other developers, right inside Veyra.</p></div>
    <label>Email<input type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
    <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} /></label>
    {error && <p className="cx-error" role="alert">{error}</p>}
    <button className="cx-primary" disabled={busy}>{busy ? <LoaderCircle size={15} className="spin" /> : <LogIn size={15} />}Sign in</button>
    <p className="cx-muted">No account? <a href="#" onClick={e => { e.preventDefault(); void openUrl(SITE + "/register").catch(() => {}); }}>Create one free on veyraeditor.com</a></p>
  </form>;
}

/* ---------- Start or join ---------- */
function Home({ account, error, onStart, onJoin, onSignOut }: { account: Account; error: string; onStart: (title: string) => void; onJoin: (code: string) => void; onSignOut: () => void }) {
  const [title, setTitle] = useState(""), [code, setCode] = useState(""), [codeError, setCodeError] = useState("");
  const recent = useMemo(readRecent, []);
  const join = (value: string) => { const parsed = parseRoomCode(value); if (!parsed) { setCodeError("Enter a room code like abc-defg-hjk, or paste an invite link."); return; } setCodeError(""); onJoin(parsed); };
  return <div className="cx-home">
    {error && <p className="cx-error" role="alert">{error}</p>}
    <form className="cx-card" onSubmit={e => { e.preventDefault(); onStart(title); }}>
      <h3><Plus size={15} />Start a room</h3>
      <p className="cx-muted">Pair program, run a meetup or a hackathon team. You'll be the host.</p>
      <input placeholder="Room name (optional), e.g. Hackathon team Falcon" maxLength={80} value={title} onChange={e => setTitle(e.target.value)} />
      <button className="cx-primary"><Video size={15} />Start room</button>
    </form>
    <form className="cx-card" onSubmit={e => { e.preventDefault(); join(code); }}>
      <h3><LogIn size={15} />Join a room</h3>
      <input placeholder="Room code or invite link" value={code} onChange={e => setCode(e.target.value)} aria-label="Room code or invite link" />
      {codeError && <p className="cx-error">{codeError}</p>}
      <button className="cx-secondary">Join</button>
    </form>
    {recent.length > 0 && <div className="cx-card cx-recent"><h3>Recent rooms</h3>{recent.map(item => <button key={item.code} onClick={() => onJoin(item.code)}><span>{item.title}</span><code>{item.code}</code></button>)}</div>}
    <p className="cx-muted cx-account">Signed in as {account.name || account.email} · <a href="#" onClick={e => { e.preventDefault(); onSignOut(); }}>Sign out</a></p>
  </div>;
}

/* ---------- Check your camera and mic before joining ---------- */
type PreJoinProps = {
  pending: { kind: "create"; title: string } | { kind: "join"; code: string }; error: string; connecting: boolean;
  micOn: boolean; camOn: boolean; micId: string; camId: string; devices: { mics: MediaDeviceInfo[]; cams: MediaDeviceInfo[] };
  setDevices: (d: { mics: MediaDeviceInfo[]; cams: MediaDeviceInfo[] }) => void; setMicOn: (v: boolean) => void; setCamOn: (v: boolean) => void;
  setMicId: (v: string) => void; setCamId: (v: string) => void; onBack: () => void; onJoin: () => void;
};
function PreJoin(props: PreJoinProps) {
  const { pending, error, connecting, micOn, camOn, camId, devices } = props;
  const video = useRef<HTMLVideoElement>(null);
  const [previewError, setPreviewError] = useState("");
  useEffect(() => {
    void Promise.all([Room.getLocalDevices("audioinput"), Room.getLocalDevices("videoinput")]).then(([mics, cams]) => props.setDevices({ mics, cams })).catch(() => {});
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!camOn || connecting) return;
    let track: LocalVideoTrack | null = null, stopped = false;
    setPreviewError("");
    createLocalVideoTrack({ deviceId: camId || undefined, resolution: VideoPresets.h360.resolution })
      .then(t => { if (stopped) { t.stop(); return; } track = t; if (video.current) t.attach(video.current); void Room.getLocalDevices("videoinput").then(cams => props.setDevices({ ...devices, cams })).catch(() => {}); })
      .catch(e => setPreviewError("Camera unavailable: " + errorText(e)));
    return () => { stopped = true; track?.stop(); };
  }, [camOn, camId, connecting]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div className="cx-prejoin">
    <h3>{pending.kind === "create" ? `Start ${pending.title ? `“${pending.title}”` : "a room"}` : <>Join <code>{pending.code}</code></>}</h3>
    <div className="cx-preview">{camOn ? <video ref={video} muted playsInline autoPlay /> : <div className="cx-preview-off"><VideoOff size={26} />Camera off</div>}{previewError && <small>{previewError}</small>}</div>
    <div className="cx-toggles">
      <button className={micOn ? "on" : ""} onClick={() => props.setMicOn(!micOn)} aria-pressed={micOn}>{micOn ? <Mic size={15} /> : <MicOff size={15} />}{micOn ? "Mic on" : "Mic off"}</button>
      <button className={camOn ? "on" : ""} onClick={() => props.setCamOn(!camOn)} aria-pressed={camOn}>{camOn ? <Video size={15} /> : <VideoOff size={15} />}{camOn ? "Camera on" : "Camera off"}</button>
    </div>
    {devices.mics.length > 1 && <label className="cx-select">Microphone<select value={props.micId} onChange={e => props.setMicId(e.target.value)}><option value="">Default</option>{devices.mics.map(d => <option key={d.deviceId} value={d.deviceId}>{d.label || "Microphone"}</option>)}</select></label>}
    {devices.cams.length > 1 && <label className="cx-select">Camera<select value={camId} onChange={e => props.setCamId(e.target.value)}><option value="">Default</option>{devices.cams.map(d => <option key={d.deviceId} value={d.deviceId}>{d.label || "Camera"}</option>)}</select></label>}
    {error && <p className="cx-error" role="alert">{error}</p>}
    <div className="cx-row">
      <button className="cx-secondary" onClick={props.onBack} disabled={connecting}>Back</button>
      <button className="cx-primary" onClick={props.onJoin} disabled={connecting}>{connecting ? <><LoaderCircle size={15} className="spin" />Connecting…</> : pending.kind === "create" ? "Start room" : "Join now"}</button>
    </div>
  </div>;
}

/* ---------- Video ---------- */
function Stage({ people, screens, hands, onCapture, isHost, busy, onHost }: {
  people: Participant[]; screens: { p: Participant; pub: TrackPublication }[]; hands: Set<string>;
  onCapture: (video: HTMLVideoElement | null, who: string) => void; isHost: boolean; busy: string; onHost: (action: HostAction, identity: string) => void;
}) {
  return <div className="cx-stage">
    {screens.map(({ p, pub }) => <TrackView key={p.identity + pub.trackSid} className="cx-screen" track={pub.track!} label={`${nameOf(p)}'s screen`} onCapture={onCapture} />)}
    <div className={"cx-grid" + (screens.length ? " strip" : "") + (people.length === 1 ? " solo" : "")}>
      {people.map(p => <Tile key={p.identity} p={p} hand={hands.has(p.identity)} onCapture={onCapture} isHost={isHost} busy={busy} onHost={onHost} />)}
    </div>
  </div>;
}
function TrackView({ track, className, label, onCapture, mirror }: { track: Track; className: string; label: string; onCapture?: (video: HTMLVideoElement | null, who: string) => void; mirror?: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => { const el = video.current; if (!el) return; track.attach(el); return () => { track.detach(el); }; }, [track]);
  return <div className={className}>
    <video ref={video} muted playsInline autoPlay className={mirror ? "mirror" : ""} aria-label={label} />
    {onCapture && <button className="cx-capture" title="Save a screenshot" aria-label={`Screenshot of ${label}`} onClick={() => onCapture(video.current, label)}><Camera size={13} /></button>}
    {className === "cx-screen" && <span className="cx-label">{label}</span>}
    {className === "cx-screen" && <button className="cx-full" title="Full screen" aria-label="Full screen" onClick={e => void (e.currentTarget.parentElement as HTMLElement).requestFullscreen?.().catch(() => {})}><Maximize2 size={13} /></button>}
  </div>;
}
function Tile({ p, hand, onCapture, isHost, busy, onHost }: { p: Participant; hand: boolean; onCapture: (video: HTMLVideoElement | null, who: string) => void; isHost: boolean; busy: string; onHost: (action: HostAction, identity: string) => void }) {
  const cam = p.getTrackPublication(Track.Source.Camera);
  const showVideo = !!cam?.track && !cam.isMuted;
  const micMuted = !p.isMicrophoneEnabled;
  const host = personOf(p.metadata).host;
  const local = p.isLocal;
  return <div className={"cx-tile" + (p.isSpeaking ? " speaking" : "")} style={{ "--who": colorFor(p.identity) } as React.CSSProperties} data-identity={p.identity}>
    {showVideo ? <TrackView track={cam!.track!} className="cx-video" label={nameOf(p)} onCapture={onCapture} mirror={local} /> : <div className="cx-avatar">{initials(nameOf(p))}</div>}
    <span className="cx-name">{micMuted ? <MicOff size={11} /> : <Mic size={11} />}{nameOf(p)}{local && " (you)"}{host && <Crown size={11} className="cx-crown" />}</span>
    {hand && <span className="cx-hand" title="Hand raised">✋</span>}
    {isHost && !local && <span className="cx-tile-actions">
      {!micMuted && <button title={`Mute ${nameOf(p)}`} aria-label={`Mute ${nameOf(p)}`} disabled={busy === "mute" + p.identity} onClick={() => onHost("mute", p.identity)}><MicOff size={12} /></button>}
    </span>}
  </div>;
}

/* ---------- Chat ---------- */
function Chat({ messages, me, onSend, onSendCode }: { messages: Message[]; me: string; onSend: (text: string) => void; onSendCode: () => void }) {
  const [text, setText] = useState("");
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => { const el = list.current; if (el) el.scrollTop = el.scrollHeight; }, [messages.length]);
  // Highlight code blocks with the editor's own colors.
  useEffect(() => {
    list.current?.querySelectorAll<HTMLElement>("pre code:not([data-colored])").forEach(block => {
      block.dataset.colored = "1";
      const language = [...block.classList].find(c => c.startsWith("language-"))?.slice(9) || "plaintext";
      void monaco.editor.colorize(block.textContent || "", language, { tabSize: 2 }).then(html => { block.innerHTML = DOMPurify.sanitize(html); }).catch(() => {});
    });
  }, [messages]);
  const submit = () => { if (!text.trim()) return; onSend(text); setText(""); };
  return <div className="cx-chat">
    <div className="cx-messages" ref={list} onClick={event => {
      const link = (event.target as HTMLElement).closest("a"); if (!link) return;
      event.preventDefault(); const href = link.getAttribute("href") || ""; if (/^https?:\/\//i.test(href)) void openUrl(href).catch(() => {});
    }}>
      {messages.length === 0 && <p className="cx-muted cx-empty">No messages yet. Say hello! Code in ``` fences is highlighted.</p>}
      {messages.map((m, i) => m.system ? <div key={m.id} className="cx-system">{m.text}</div> :
        <div key={m.id} className={"cx-message" + (m.from === me ? " mine" : "")}>
          {(i === 0 || messages[i - 1].from !== m.from || messages[i - 1].system) && <div className="cx-meta"><b style={{ color: colorFor(m.from) }}>{m.from === me ? "You" : m.name}</b><time>{time(m.at)}</time></div>}
          <div className="cx-text" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(marked.parse(m.text, { async: false, gfm: true, breaks: true }) as string) }} />
        </div>)}
    </div>
    <div className="cx-compose">
      <textarea rows={1} placeholder="Message everyone… (Shift+Enter for a new line)" value={text} onChange={e => setText(e.target.value)} aria-label="Chat message"
        onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); submit(); } }} />
      <button title="Send the selected code (or the open file)" aria-label="Send code from the editor" onClick={onSendCode}><Code2 size={15} /></button>
      <button className="cx-send" title="Send" aria-label="Send message" disabled={!text.trim()} onClick={submit}><Send size={15} /></button>
    </div>
  </div>;
}

/* ---------- Live code ---------- */
function LiveCode({ share, sync, canEdit, allowEdit, isHost, onShare, onStop, onToggleEdit }: {
  share: Share | null; sync: CodeSync | null; canEdit: boolean; allowEdit: boolean; isHost: boolean; onShare: () => void; onStop: () => void; onToggleEdit: () => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [follow, setFollow] = useState(true);
  const [styles, setStyles] = useState("");
  const editorRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);
  const current = sync?.share;
  // Other people's cursors: names and colors.
  useEffect(() => {
    if (!current) { setStyles(""); return; }
    const update = () => setStyles(cursorStyles(current));
    update(); current.awareness.on("change", update);
    return () => current.awareness.off("change", update);
  }, [current]);
  // Someone else's file: a read-only (or, when the host allows, editable) editor bound to the shared text.
  useEffect(() => {
    if (!current || current.mine || !host.current) return;
    const model = monaco.editor.createModel(current.text.toString(), current.language, monaco.Uri.parse(`inmemory://connect/${current.id}/${current.path.replace(/[^\w./-]/g, "_")}`));
    const editor = monaco.editor.create(host.current, { model, readOnly: !canEdit, automaticLayout: true, minimap: { enabled: false }, fontSize: 12.5, scrollBeyondLastLine: false, theme: document.querySelector(".app.light") ? "vs" : "veyra", lineNumbersMinChars: 3, renderLineHighlight: "none" });
    editorRef.current = editor;
    const binding = new MonacoBinding(current.text, model, new Set([editor]), current.awareness);
    return () => { binding.destroy(); editor.dispose(); model.dispose(); editorRef.current = null; };
  }, [current?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { editorRef.current?.updateOptions({ readOnly: !canEdit }); }, [canEdit]);
  // Follow the person sharing: keep their cursor in view.
  useEffect(() => {
    if (!current || current.mine || !follow) return;
    const reveal = () => {
      const editor = editorRef.current; const model = editor?.getModel(); if (!editor || !model) return;
      for (const [, state] of current.awareness.getStates()) {
        const s = state as { user?: { identity?: string }; selection?: { head?: unknown } };
        if (s.user?.identity !== current.owner || !s.selection?.head) continue;
        try {
          const offset = headOffset(current, s.selection.head);
          if (offset !== null) { const pos = model.getPositionAt(offset); editor.revealLineInCenterIfOutsideViewport(pos.lineNumber); }
        } catch { /* stale cursor */ }
      }
    };
    current.awareness.on("change", reveal);
    return () => current.awareness.off("change", reveal);
  }, [current, follow]);

  if (!share) return <div className="cx-code-empty">
    <Code2 size={26} />
    <p>Share the file you have open: everyone sees your code change as you type, with your cursor.</p>
    <button className="cx-primary" onClick={onShare}><Eye size={15} />Share the open file</button>
    {isHost && <label className="cx-check"><input type="checkbox" checked={allowEdit} onChange={onToggleEdit} />Let everyone edit shared code</label>}
  </div>;
  return <div className="cx-live">
    <style>{styles}</style>
    <div className="cx-live-bar">
      <span className="cx-live-dot" /><span className="cx-live-title">{share.mine ? "You're sharing" : `${share.ownerName} is sharing`} <code>{share.path}</code></span>
      {!share.mine && <label className="cx-check small" title="Keep the presenter's cursor in view"><input type="checkbox" checked={follow} onChange={e => setFollow(e.target.checked)} />Follow</label>}
      {!share.mine && <button title="Copy the code" aria-label="Copy the shared code" onClick={() => void navigator.clipboard.writeText(share.text.toString())}><Copy size={13} /></button>}
      {share.mine ? <button className="cx-stop" onClick={onStop}>Stop sharing</button> : <button title="Share my open file instead" onClick={onShare}>Share mine</button>}
    </div>
    <div className="cx-live-note">{share.mine ? (allowEdit ? "Everyone can type in this file. Their edits appear in your editor; save as usual." : "Others see your edits live. They can't type unless the host allows editing.")
      : canEdit ? "You can type here: your edits go into their file." : "View only. The host can let everyone edit."}
      {isHost && <label className="cx-check small"><input type="checkbox" checked={allowEdit} onChange={onToggleEdit} />Everyone can edit</label>}</div>
    {share.mine ? <div className="cx-live-mine"><Eye size={22} /><p>Keep working in the editor. Everyone follows <code>{share.path}</code>{share.awareness.getStates().size > 1 ? `, and ${share.awareness.getStates().size - 1} ${share.awareness.getStates().size === 2 ? "person is" : "people are"} watching` : ""}.</p></div>
      : <div className="cx-live-editor" ref={host} />}
  </div>;
}
/** Where the sharer's cursor is, as an offset in the shared text. */
function headOffset(share: Share, head: unknown): number | null {
  const abs = Y.createAbsolutePositionFromRelativePosition(Y.createRelativePositionFromJSON(head), share.doc);
  return abs && abs.type === share.text ? abs.index : null;
}

/* ---------- People ---------- */
function People({ people, me, hands, isHost, busy, settings, onHost }: { people: Participant[]; me: LocalParticipant; hands: Set<string>; isHost: boolean; busy: string; settings: RoomSettings | null; onHost: (action: HostAction, identity?: string) => void }) {
  return <div className="cx-people">
    {isHost && <div className="cx-host-tools">
      <button onClick={() => onHost(settings?.locked ? "unlock" : "lock")} disabled={busy === "lock" || busy === "unlock"}>{settings?.locked ? <><Unlock size={13} />Unlock room</> : <><Lock size={13} />Lock room</>}</button>
      <button onClick={() => onHost(settings?.allowEdit ? "deny-edit" : "allow-edit")}>{settings?.allowEdit ? "Stop guest editing" : <><Pencil size={13} />Let everyone edit</>}</button>
      <button className="danger" onClick={() => { if (window.confirm("End the room for everyone?")) onHost("end"); }}><LogOut size={13} />End for everyone</button>
    </div>}
    {[...people].sort((a, b) => Number(hands.has(b.identity)) - Number(hands.has(a.identity))).map(p => <div key={p.identity} className="cx-person">
      <span className="cx-mini" style={{ background: colorFor(p.identity) }}>{initials(nameOf(p))}</span>
      <span className="cx-person-name">{nameOf(p)}{p === me && " (you)"}{personOf(p.metadata).host && <Crown size={11} className="cx-crown" />}{hands.has(p.identity) && " ✋"}</span>
      {p.isMicrophoneEnabled ? <Mic size={13} /> : <MicOff size={13} className="cx-off" />}
      {p.isCameraEnabled ? <Video size={13} /> : <VideoOff size={13} className="cx-off" />}
      {isHost && p !== me && <>
        <button title="Mute" aria-label={`Mute ${nameOf(p)}`} disabled={!p.isMicrophoneEnabled || busy === "mute" + p.identity} onClick={() => onHost("mute", p.identity)}><MicOff size={13} /></button>
        <button title="Remove from the room" aria-label={`Remove ${nameOf(p)}`} disabled={busy === "remove" + p.identity} onClick={() => { if (window.confirm(`Remove ${nameOf(p)} from the room?`)) onHost("remove", p.identity); }}><UserMinus size={13} /></button>
      </>}
    </div>)}
  </div>;
}

function Control({ on, label, onClick, icon, accent, rec }: { on: boolean; label: string; onClick: () => void; icon: ReactNode; accent?: boolean; rec?: boolean }) {
  return <button className={"cx-control" + (on ? " on" : "") + (accent ? " accent" : "") + (rec ? " rec" : "")} title={label} aria-label={label} aria-pressed={on} onClick={onClick}>{icon}</button>;
}

