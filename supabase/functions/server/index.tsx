import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";

const app = new Hono();
app.use("*", logger(console.log));
app.use("/*", cors({
  origin: "*",
  allowHeaders: ["Content-Type", "Authorization"],
  allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  exposeHeaders: ["Content-Length"],
  maxAge: 600,
}));

const P = "/make-server-135d95a5";
const getBooks = () => kv.get("shg:books").then(v => v ?? []);
const getTracks = () => kv.get("shg:tracks").then(v => v ?? []);
const getTranscriptions = () => kv.get("shg:transcriptions").then(v => v ?? []);

app.get(`${P}/health`, (c) => c.json({ ok: true }));

// ── Books ──────────────────────────────────────────────────────────────────────
app.get(`${P}/books`, async (c) => {
  try { return c.json(await getBooks()); }
  catch (e) { console.log("GET /books error:", e); return c.json({ error: String(e) }, 500); }
});

app.post(`${P}/books`, async (c) => {
  try {
    const book = await c.req.json();
    const updated = [book, ...await getBooks()];
    await kv.set("shg:books", updated);
    return c.json(updated);
  } catch (e) { console.log("POST /books error:", e); return c.json({ error: String(e) }, 500); }
});

app.put(`${P}/books/:id`, async (c) => {
  try {
    const id = c.req.param("id");
    const patch = await c.req.json();
    const updated = (await getBooks()).map((b: any) => b.id === id ? { ...b, ...patch } : b);
    await kv.set("shg:books", updated);
    return c.json(updated);
  } catch (e) { console.log("PUT /books/:id error:", e); return c.json({ error: String(e) }, 500); }
});

app.delete(`${P}/books/:id`, async (c) => {
  try {
    const id = c.req.param("id");
    const updated = (await getBooks()).filter((b: any) => b.id !== id);
    await kv.set("shg:books", updated);
    return c.json(updated);
  } catch (e) { console.log("DELETE /books/:id error:", e); return c.json({ error: String(e) }, 500); }
});

app.post(`${P}/books/:id/like`, async (c) => {
  try {
    const id = c.req.param("id");
    const { delta } = await c.req.json();
    const updated = (await getBooks()).map((b: any) =>
      b.id === id ? { ...b, likes: Math.max(0, (b.likes ?? 0) + delta) } : b
    );
    await kv.set("shg:books", updated);
    return c.json(updated);
  } catch (e) { console.log("like error:", e); return c.json({ error: String(e) }, 500); }
});

app.post(`${P}/books/:id/comments`, async (c) => {
  try {
    const id = c.req.param("id");
    const comment = await c.req.json();
    const updated = (await getBooks()).map((b: any) =>
      b.id === id ? { ...b, comments: [...(b.comments ?? []), comment] } : b
    );
    await kv.set("shg:books", updated);
    return c.json(updated);
  } catch (e) { console.log("add comment error:", e); return c.json({ error: String(e) }, 500); }
});

app.put(`${P}/books/:id/comments/:cid`, async (c) => {
  try {
    const { id, cid } = c.req.param();
    const { text } = await c.req.json();
    const updated = (await getBooks()).map((b: any) =>
      b.id === id
        ? { ...b, comments: b.comments.map((cm: any) => cm.id === cid ? { ...cm, text } : cm) }
        : b
    );
    await kv.set("shg:books", updated);
    return c.json(updated);
  } catch (e) { console.log("edit comment error:", e); return c.json({ error: String(e) }, 500); }
});

app.delete(`${P}/books/:id/comments/:cid`, async (c) => {
  try {
    const { id, cid } = c.req.param();
    const updated = (await getBooks()).map((b: any) =>
      b.id === id
        ? { ...b, comments: b.comments.filter((cm: any) => cm.id !== cid) }
        : b
    );
    await kv.set("shg:books", updated);
    return c.json(updated);
  } catch (e) { console.log("delete comment error:", e); return c.json({ error: String(e) }, 500); }
});

app.put(`${P}/books/:id/moodImages`, async (c) => {
  try {
    const id = c.req.param("id");
    const { moodImages } = await c.req.json();
    const updated = (await getBooks()).map((b: any) => b.id === id ? { ...b, moodImages } : b);
    await kv.set("shg:books", updated);
    return c.json(updated);
  } catch (e) { console.log("moodImages error:", e); return c.json({ error: String(e) }, 500); }
});

// ── Tracks ─────────────────────────────────────────────────────────────────────
app.get(`${P}/tracks`, async (c) => {
  try { return c.json(await getTracks()); }
  catch (e) { console.log("GET /tracks error:", e); return c.json({ error: String(e) }, 500); }
});

app.post(`${P}/tracks`, async (c) => {
  try {
    const track = await c.req.json();
    const updated = [track, ...await getTracks()];
    await kv.set("shg:tracks", updated);
    return c.json(updated);
  } catch (e) { console.log("POST /tracks error:", e); return c.json({ error: String(e) }, 500); }
});

app.delete(`${P}/tracks/:id`, async (c) => {
  try {
    const id = c.req.param("id");
    const updated = (await getTracks()).filter((t: any) => t.id !== id);
    await kv.set("shg:tracks", updated);
    return c.json(updated);
  } catch (e) { console.log("DELETE /tracks/:id error:", e); return c.json({ error: String(e) }, 500); }
});

// ── Transcriptions ─────────────────────────────────────────────────────────────
app.get(`${P}/transcriptions`, async (c) => {
  try { return c.json(await getTranscriptions()); }
  catch (e) { console.log("GET /transcriptions error:", e); return c.json({ error: String(e) }, 500); }
});

app.post(`${P}/transcriptions`, async (c) => {
  try {
    const item = await c.req.json();
    const updated = [item, ...await getTranscriptions()];
    await kv.set("shg:transcriptions", updated);
    return c.json(updated);
  } catch (e) { console.log("POST /transcriptions error:", e); return c.json({ error: String(e) }, 500); }
});

app.delete(`${P}/transcriptions/:id`, async (c) => {
  try {
    const id = c.req.param("id");
    const updated = (await getTranscriptions()).filter((t: any) => t.id !== id);
    await kv.set("shg:transcriptions", updated);
    return c.json(updated);
  } catch (e) { console.log("DELETE /transcriptions/:id error:", e); return c.json({ error: String(e) }, 500); }
});

Deno.serve(app.fetch);
