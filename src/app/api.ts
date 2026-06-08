import { projectId, publicAnonKey } from "/utils/supabase/info";
import type { Book, Track, Transcription } from "./types";

const BASE = `https://${projectId}.supabase.co/rest/v1`;
const TABLE = "kv_store_135d95a5";

const hdrs = {
  "Content-Type": "application/json",
  "apikey": publicAnonKey,
  "Authorization": `Bearer ${publicAnonKey}`,
  "Prefer": "resolution=merge-duplicates,return=representation",
};

// ── KV helpers (direct Supabase REST — no Edge Function needed) ────────────────
async function kvGet(key: string): Promise<any> {
  const res = await fetch(
    `${BASE}/${TABLE}?key=eq.${encodeURIComponent(key)}&select=value`,
    { headers: hdrs }
  );
  if (!res.ok) throw new Error(`kvGet(${key}) failed ${res.status}: ${await res.text()}`);
  const rows = await res.json() as { value: any }[];
  return rows[0]?.value ?? null;
}

async function kvSet(key: string, value: any): Promise<void> {
  const res = await fetch(`${BASE}/${TABLE}`, {
    method: "POST",
    headers: hdrs,
    body: JSON.stringify({ key, value }),
  });
  if (!res.ok) throw new Error(`kvSet(${key}) failed ${res.status}: ${await res.text()}`);
}

const BOOKS_KEY = "shg:books";
const TRACKS_KEY = "shg:tracks";
const TRANS_KEY  = "shg:transcriptions";

const getBooks         = async (): Promise<Book[]>          => (await kvGet(BOOKS_KEY)) ?? [];
const getTracks        = async (): Promise<Track[]>         => (await kvGet(TRACKS_KEY)) ?? [];
const getTranscriptions= async (): Promise<Transcription[]> => (await kvGet(TRANS_KEY))  ?? [];

// ── Books ──────────────────────────────────────────────────────────────────────
export const fetchBooks = getBooks;
export const fetchTracks = getTracks;
export const fetchTranscriptions = getTranscriptions;

export const createBook = async (book: Book): Promise<Book[]> => {
  const updated = [book, ...await getBooks()];
  await kvSet(BOOKS_KEY, updated);
  return updated;
};

export const updateBook = async (id: string, patch: Partial<Book>): Promise<Book[]> => {
  const updated = (await getBooks()).map(b => b.id === id ? { ...b, ...patch } : b);
  await kvSet(BOOKS_KEY, updated);
  return updated;
};

export const deleteBook = async (id: string): Promise<Book[]> => {
  const updated = (await getBooks()).filter(b => b.id !== id);
  await kvSet(BOOKS_KEY, updated);
  return updated;
};

export const likeBook = async (id: string, delta: 1 | -1): Promise<Book[]> => {
  const updated = (await getBooks()).map(b =>
    b.id === id ? { ...b, likes: Math.max(0, (b.likes ?? 0) + delta) } : b
  );
  await kvSet(BOOKS_KEY, updated);
  return updated;
};

export const addComment = async (bookId: string, comment: object): Promise<Book[]> => {
  const updated = (await getBooks()).map(b =>
    b.id === bookId ? { ...b, comments: [...(b.comments ?? []), comment] } : b
  );
  await kvSet(BOOKS_KEY, updated);
  return updated;
};

export const editComment = async (bookId: string, commentId: string, text: string): Promise<Book[]> => {
  const updated = (await getBooks()).map(b =>
    b.id === bookId
      ? { ...b, comments: b.comments.map((c: any) => c.id === commentId ? { ...c, text } : c) }
      : b
  );
  await kvSet(BOOKS_KEY, updated);
  return updated;
};

export const deleteComment = async (bookId: string, commentId: string): Promise<Book[]> => {
  const updated = (await getBooks()).map(b =>
    b.id === bookId
      ? { ...b, comments: b.comments.filter((c: any) => c.id !== commentId) }
      : b
  );
  await kvSet(BOOKS_KEY, updated);
  return updated;
};

export const updateMoodImages = async (bookId: string, moodImages: string[]): Promise<Book[]> => {
  const updated = (await getBooks()).map(b => b.id === bookId ? { ...b, moodImages } : b);
  await kvSet(BOOKS_KEY, updated);
  return updated;
};

// ── Tracks ─────────────────────────────────────────────────────────────────────
export const createTrack = async (track: Track): Promise<Track[]> => {
  const updated = [track, ...await getTracks()];
  await kvSet(TRACKS_KEY, updated);
  return updated;
};

export const deleteTrack = async (id: string): Promise<Track[]> => {
  const updated = (await getTracks()).filter(t => t.id !== id);
  await kvSet(TRACKS_KEY, updated);
  return updated;
};

// ── Transcriptions ─────────────────────────────────────────────────────────────
export const createTranscription = async (item: Transcription): Promise<Transcription[]> => {
  const updated = [item, ...await getTranscriptions()];
  await kvSet(TRANS_KEY, updated);
  return updated;
};

export const deleteTranscription = async (id: string): Promise<Transcription[]> => {
  const updated = (await getTranscriptions()).filter(t => t.id !== id);
  await kvSet(TRANS_KEY, updated);
  return updated;
};
