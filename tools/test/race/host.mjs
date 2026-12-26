// 把正式的伺服器程式（src/worker.js 的 Hall）放在 Node 裡跑
import fs from "node:fs"; import path from "node:path"; import { pathToFileURL } from "node:url";
export async function loadHall(root) {
  const dir = "/tmp/mgw"; fs.mkdirSync(dir + "/src", { recursive: true }); fs.mkdirSync(dir + "/public", { recursive: true });
  let s = fs.readFileSync(root + "/src/worker.js", "utf8").replace('import { DurableObject } from "cloudflare:workers";', "class DurableObject{constructor(ctx,env){this.ctx=ctx;this.env=env}}").replace('import NPCN from "../public/npc-names.json";', "const NPCN=" + fs.readFileSync(root + "/public/npc-names.json", "utf8") + ";");
  fs.copyFileSync(root + "/public/paper-gen.js", dir + "/public/paper-gen.js"); const f = dir + "/src/worker-" + Date.now() + ".mjs"; fs.writeFileSync(f, s); return (await import(pathToFileURL(f))).Hall;
}
const RealResponse = globalThis.Response;
globalThis.Response = class extends RealResponse { constructor(b, i) { if (i && i.status === 101) { super(null, { status: 200 }); this.webSocket = i.webSocket; } else super(b, i); } };
export class Sock { constructor() { this.readyState = 1; this.att = null; } serializeAttachment(a) { this.att = JSON.parse(JSON.stringify(a)); } deserializeAttachment() { return this.att == null ? null : JSON.parse(JSON.stringify(this.att)); }
  send(m) { if (this.readyState !== 1) throw new Error("closed"); if (this.peer.onmsg) this.peer.onmsg(m); else (this.peer.buf = this.peer.buf || []).push(m); } close(c, r) { if (this.readyState === 3) return; this.readyState = 3; this.peer.onclosed && this.peer.onclosed(c, r); } }
globalThis.WebSocketPair = class { constructor() { const client = {}, server = new Sock(); server.peer = client; client.srv = server; this[0] = client; this[1] = server; } };
export function mkCtx() { const st = new Map(), socks = []; let maxR = 0; return { stat: () => ({ maxR, puts: st.puts }), st, socks,
  storage: { async get(k) { const v = st.get(k); return v === undefined ? undefined : JSON.parse(v); }, async put(k, v) { const j = JSON.stringify(v); if (k === "R") { maxR = Math.max(maxR, j.length); st.nR = (st.nR | 0) + 1; } st.set(k, j); }, async delete(k) { for (const x of [].concat(k)) st.delete(x); }, async list({ prefix }) { const m = new Map(); for (const [k, v] of st) if (k.startsWith(prefix)) m.set(k, JSON.parse(v)); return m; } },
  acceptWebSocket(ws, tags) { ws.tags = tags || []; socks.push(ws); }, getWebSockets(tag) { return socks.filter(w => w.readyState === 1 && (!tag || w.tags.includes(tag))); } }; }
export async function connect(hall, id) { const r = await hall.fetch({ url: "https://x/rws?id=" + id, method: "GET", headers: new Map() }); return r.webSocket; }
