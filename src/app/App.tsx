import { useState, useEffect, useCallback, useRef } from "react";
import { BookMarked, Lock, Eye, EyeOff, Plus, X, Wifi, WifiOff } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./components/ui/dialog";
import { Input } from "./components/ui/input";
import { Textarea } from "./components/ui/textarea";
import { HomePage } from "./components/HomePage";
import { ArchivePage } from "./components/ArchivePage";
import { AboutPage } from "./components/AboutPage";
import { PlaylistPage } from "./components/PlaylistPage";
import { TranscriptionPage } from "./components/TranscriptionPage";
import { BookDetailPage } from "./components/BookDetailPage";
import { StarRating } from "./components/StarRating";
import * as api from "./api";
import type { Book, Track, Transcription } from "./types";
import hanjiBg from "../imports/image-1.png";

type Page = "home" | "archive" | "about" | "playlist" | "transcription";

const CATEGORIES_LIST = ["문학", "인문·철학", "예술·대중문화", "사회과학·미디어", "융합·교양"];
const EDITOR_PASSWORD = "seohyang";
const POLL_INTERVAL = 8000; // 8초마다 최신 데이터 폴링

// likedByMe 상태는 각 브라우저에 로컬 저장 (like 수는 서버 공유)
function getLikedIds(): Set<string> {
  try { return new Set(JSON.parse(localStorage.getItem("shg-liked") ?? "[]")); }
  catch { return new Set(); }
}
function saveLikedIds(ids: Set<string>) {
  localStorage.setItem("shg-liked", JSON.stringify([...ids]));
}

function applyLiked(books: Book[]): Book[] {
  const liked = getLikedIds();
  return books.map(b => ({ ...b, likedByMe: liked.has(b.id) }));
}

// ─── Editor Login ─────────────────────────────────────────────────────────────
function EditorLoginModal({ open, onClose, onLogin }: { open: boolean; onClose: () => void; onLogin: () => void }) {
  const [pw, setPw] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState(false);

  const handle = () => {
    if (pw === EDITOR_PASSWORD) { onLogin(); setPw(""); setError(false); onClose(); }
    else setError(true);
  };

  return (
    <Dialog open={open} onOpenChange={o => { if (!o) { onClose(); setPw(""); setError(false); } }}>
      <DialogContent className="max-w-sm border" style={{ background: "var(--card)", borderColor: "var(--border)" }}>
        <DialogHeader>
          <DialogTitle style={{ fontFamily: "var(--font-display)", color: "var(--foreground)", fontWeight: 400 }}>편집자 로그인</DialogTitle>
        </DialogHeader>
        <div className="pt-2 space-y-3">
          <p className="text-sm" style={{ color: "var(--muted-foreground)", fontWeight: 300 }}>편집자만 도서와 음악을 추가할 수 있습니다.</p>
          <div className="relative">
            <Input type={showPw ? "text" : "password"} placeholder="비밀번호" value={pw}
              onChange={e => { setPw(e.target.value); setError(false); }}
              onKeyDown={e => e.key === "Enter" && handle()}
              className="pr-10 border"
              style={{ background: "var(--input-background)", borderColor: error ? "var(--destructive)" : "var(--border)", color: "var(--foreground)" }}
            />
            <button onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: "var(--muted-foreground)" }}>
              {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
          </div>
          {error && <p className="text-xs" style={{ color: "var(--destructive)" }}>비밀번호가 올바르지 않습니다.</p>}
          <button onClick={handle} className="w-full py-2.5 text-sm hover:opacity-85 transition-opacity" style={{ background: "var(--primary)", color: "var(--primary-foreground)", fontFamily: "var(--font-body)" }}>
            로그인
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Book Form Modal ──────────────────────────────────────────────────────────
function BookFormModal({ open, onClose, onSave, initial }: {
  open: boolean; onClose: () => void;
  onSave: (data: Omit<Book, "id" | "likes" | "likedByMe" | "comments" | "addedAt">) => void;
  initial?: Book;
}) {
  const blank = { title: "", author: "", category: "문학", description: "", coverUrl: "", curator: "", curatorNote: "", rating: 0, keywords: [] as string[], moodImages: [] as string[] };
  const [form, setForm] = useState(initial ? {
    title: initial.title, author: initial.author, category: initial.category,
    description: initial.description, coverUrl: initial.coverUrl,
    curator: initial.curator, curatorNote: initial.curatorNote,
    rating: initial.rating, keywords: [...initial.keywords], moodImages: [...initial.moodImages],
  } : blank);
  const [kwInput, setKwInput] = useState("");

  const addKw = () => {
    const k = kwInput.trim();
    if (!k || form.keywords.includes(k)) return;
    setForm({ ...form, keywords: [...form.keywords, k] });
    setKwInput("");
  };

  const fs = { background: "var(--input-background)", borderColor: "var(--border)", color: "var(--foreground)" };

  return (
    <Dialog open={open} onOpenChange={o => { if (!o) onClose(); }}>
      <DialogContent className="max-w-lg border overflow-y-auto" style={{ background: "var(--card)", borderColor: "var(--border)", maxHeight: "90vh" }}>
        <DialogHeader>
          <DialogTitle style={{ fontFamily: "var(--font-display)", color: "var(--foreground)", fontWeight: 400 }}>
            {initial ? "도서 수정" : "도서 추가"}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-3 pt-1">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-xs mb-1 block" style={{ color: "var(--muted-foreground)" }}>제목 *</label>
              <Input placeholder="책 제목" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="border" style={fs} /></div>
            <div><label className="text-xs mb-1 block" style={{ color: "var(--muted-foreground)" }}>저자 *</label>
              <Input placeholder="저자명" value={form.author} onChange={e => setForm({ ...form, author: e.target.value })} className="border" style={fs} /></div>
          </div>
          <div>
            <label className="text-xs mb-1 block" style={{ color: "var(--muted-foreground)" }}>카테고리</label>
            <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="w-full h-10 px-3 text-sm border focus:outline-none" style={fs}>
              {CATEGORIES_LIST.map(c => <option key={c} value={c} style={{ background: "var(--card)" }}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs mb-1 block" style={{ color: "var(--muted-foreground)" }}>책 소개</label>
            <Textarea placeholder="책 내용을 간략하게 설명해주세요" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="resize-none h-20 text-sm border" style={fs} />
          </div>
          <div>
            <label className="text-xs mb-1 block" style={{ color: "var(--muted-foreground)" }}>표지 이미지 URL</label>
            <Input placeholder="https://..." value={form.coverUrl} onChange={e => setForm({ ...form, coverUrl: e.target.value })} className="border text-sm" style={fs} />
          </div>
          <div>
            <label className="text-xs mb-1 block" style={{ color: "var(--muted-foreground)" }}>키워드</label>
            <div className="flex gap-2">
              <Input placeholder="예: 가족, 상실, 치유 (Enter로 추가)" value={kwInput} onChange={e => setKwInput(e.target.value)} onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addKw())} className="border text-sm flex-1" style={fs} />
              <button onClick={addKw} className="px-3 text-sm border" style={{ background: "var(--secondary)", color: "var(--foreground)", borderColor: "var(--border)" }}>추가</button>
            </div>
            {form.keywords.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {form.keywords.map(kw => (
                  <span key={kw} className="flex items-center gap-1 px-2 py-0.5 text-xs border" style={{ background: "var(--muted)", color: "var(--foreground)", borderColor: "var(--border)" }}>
                    {kw}<button onClick={() => setForm({ ...form, keywords: form.keywords.filter(k => k !== kw) })}><X size={10} /></button>
                  </span>
                ))}
              </div>
            )}
          </div>
          <div className="h-px" style={{ background: "var(--border)" }} />
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-xs mb-1 block" style={{ color: "var(--muted-foreground)" }}>편집자 이름</label>
              <Input placeholder="편집자 이름" value={form.curator} onChange={e => setForm({ ...form, curator: e.target.value })} className="border" style={fs} /></div>
            <div>
              <label className="text-xs mb-1 block" style={{ color: "var(--muted-foreground)" }}>편집자 별점</label>
              <div className="flex items-center h-10"><StarRating value={form.rating} onChange={v => setForm({ ...form, rating: v })} size={18} /></div>
            </div>
          </div>
          <div>
            <label className="text-xs mb-1 block" style={{ color: "var(--muted-foreground)" }}>편집자 한마디</label>
            <Textarea placeholder="이 책을 선택한 이유를 적어주세요" value={form.curatorNote} onChange={e => setForm({ ...form, curatorNote: e.target.value })} className="resize-none h-16 text-sm border" style={fs} />
          </div>
          <button
            onClick={() => {
              if (!form.title.trim() || !form.author.trim()) return;
              onSave({ ...form, coverUrl: form.coverUrl || "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=300&h=420&fit=crop&auto=format" });
              onClose();
            }}
            disabled={!form.title.trim() || !form.author.trim()}
            className="w-full py-2.5 text-sm disabled:opacity-40 hover:opacity-85 transition-opacity"
            style={{ background: "var(--primary)", color: "var(--primary-foreground)", fontFamily: "var(--font-body)" }}
          >
            {initial ? "수정하기" : "도서 추가하기"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState<Page>("home");
  const [books, setBooks] = useState<Book[]>([]);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [transcriptions, setTranscriptions] = useState<Transcription[]>([]);
  const [loading, setLoading] = useState(true);
  const [online, setOnline] = useState(true);
  const [isEditor, setIsEditor] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showAddBook, setShowAddBook] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [detailBook, setDetailBook] = useState<Book | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const today = () => {
    const d = new Date();
    return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
  };

  // ─── Data loading ────────────────────────────────────────────────────────
  const loadAll = useCallback(async (silent = false) => {
    try {
      const [rawBooks, rawTracks, rawTranscriptions] = await Promise.all([
        api.fetchBooks(),
        api.fetchTracks(),
        api.fetchTranscriptions(),
      ]);
      setBooks(applyLiked(rawBooks));
      setTracks(rawTracks);
      setTranscriptions(rawTranscriptions);
      setOnline(true);
    } catch (e) {
      console.log("loadAll error:", e);
      if (!silent) setOnline(false);
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  // Initial load + polling for real-time sync
  useEffect(() => {
    loadAll();
    pollRef.current = setInterval(() => loadAll(true), POLL_INTERVAL);
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [loadAll]);

  // Keep detailBook in sync with latest server data
  useEffect(() => {
    if (detailBook) {
      const latest = books.find(b => b.id === detailBook.id);
      if (latest) setDetailBook(latest);
    }
  }, [books]);

  // ─── Book handlers ────────────────────────────────────────────────────────
  const handleAddBook = async (data: Omit<Book, "id" | "likes" | "likedByMe" | "comments" | "addedAt">) => {
    const newBook: Book = { ...data, id: `b${Date.now()}`, likes: 0, likedByMe: false, comments: [], addedAt: today() };
    try {
      const updated = await api.createBook(newBook);
      setBooks(applyLiked(updated));
    } catch (e) { console.log("addBook error:", e); }
  };

  const handleUpdateBook = async (data: Omit<Book, "id" | "likes" | "likedByMe" | "comments" | "addedAt">) => {
    if (!editingBook) return;
    try {
      const updated = await api.updateBook(editingBook.id, data);
      setBooks(applyLiked(updated));
      if (detailBook?.id === editingBook.id) setDetailBook(prev => prev ? { ...prev, ...data } : null);
    } catch (e) { console.log("updateBook error:", e); }
  };

  const handleDeleteBook = async (id: string) => {
    try {
      const updated = await api.deleteBook(id);
      setBooks(applyLiked(updated));
      if (detailBook?.id === id) setDetailBook(null);
    } catch (e) { console.log("deleteBook error:", e); }
  };

  const handleLike = async (id: string) => {
    const liked = getLikedIds();
    const isLiked = liked.has(id);
    const delta = isLiked ? -1 : 1;
    // Optimistic update
    if (isLiked) liked.delete(id); else liked.add(id);
    saveLikedIds(liked);
    setBooks(prev => prev.map(b => b.id === id ? { ...b, likedByMe: !isLiked, likes: b.likes + delta } : b));
    setDetailBook(prev => prev?.id === id ? { ...prev, likedByMe: !isLiked, likes: prev.likes + delta } : prev);
    try {
      const updated = await api.likeBook(id, delta as 1 | -1);
      setBooks(applyLiked(updated));
    } catch (e) { console.log("like error:", e); }
  };

  const handleAddComment = async (bookId: string, text: string, author: string, rating: number) => {
    const comment = { id: `c${Date.now()}`, author, text, rating, date: today() };
    try {
      const updated = await api.addComment(bookId, comment);
      setBooks(applyLiked(updated));
      const latest = updated.find(b => b.id === bookId);
      if (latest && detailBook?.id === bookId) setDetailBook({ ...latest, likedByMe: getLikedIds().has(bookId) });
    } catch (e) { console.log("addComment error:", e); }
  };

  const handleDeleteComment = async (bookId: string, commentId: string) => {
    try {
      const updated = await api.deleteComment(bookId, commentId);
      setBooks(applyLiked(updated));
      const latest = updated.find(b => b.id === bookId);
      if (latest && detailBook?.id === bookId) setDetailBook({ ...latest, likedByMe: getLikedIds().has(bookId) });
    } catch (e) { console.log("deleteComment error:", e); }
  };

  const handleEditComment = async (bookId: string, commentId: string, newText: string) => {
    try {
      const updated = await api.editComment(bookId, commentId, newText);
      setBooks(applyLiked(updated));
      const latest = updated.find(b => b.id === bookId);
      if (latest && detailBook?.id === bookId) setDetailBook({ ...latest, likedByMe: getLikedIds().has(bookId) });
    } catch (e) { console.log("editComment error:", e); }
  };

  const handleUpdateMoodImages = async (bookId: string, moodImages: string[]) => {
    try {
      const updated = await api.updateMoodImages(bookId, moodImages);
      setBooks(applyLiked(updated));
      if (detailBook?.id === bookId) setDetailBook(prev => prev ? { ...prev, moodImages } : null);
    } catch (e) { console.log("moodImages error:", e); }
  };

  const handleClickBook = (book: Book) => {
    const latest = books.find(b => b.id === book.id) ?? book;
    setDetailBook(latest);
  };

  // ─── Track handlers ────────────────────────────────────────────────────────
  const handleAddTrack = async (data: Omit<Track, "id" | "addedAt">) => {
    const track: Track = { ...data, id: `t${Date.now()}`, addedAt: today() };
    try {
      const updated = await api.createTrack(track);
      setTracks(updated);
    } catch (e) { console.log("addTrack error:", e); }
  };

  const handleDeleteTrack = async (id: string) => {
    try {
      const updated = await api.deleteTrack(id);
      setTracks(updated);
    } catch (e) { console.log("deleteTrack error:", e); }
  };

  // ─── Transcription handlers ────────────────────────────────────────────────
  const handleAddTranscription = async (data: Omit<Transcription, "id" | "addedAt">) => {
    const item: Transcription = { ...data, id: `tr${Date.now()}`, addedAt: today() };
    try {
      const updated = await api.createTranscription(item);
      setTranscriptions(updated);
    } catch (e) { console.log("addTranscription error:", e); }
  };

  const handleDeleteTranscription = async (id: string) => {
    try {
      const updated = await api.deleteTranscription(id);
      setTranscriptions(updated);
    } catch (e) { console.log("deleteTranscription error:", e); }
  };

  const navItems: { label: string; page: Page }[] = [
    { label: "홈", page: "home" },
    { label: "아카이브", page: "archive" },
    { label: "플레이리스트", page: "playlist" },
    { label: "필사", page: "transcription" },
    { label: "소개", page: "about" },
  ];

  return (
    <div className="min-h-screen" style={{
      background: "var(--background)", color: "var(--foreground)",
      backgroundImage: `url(${hanjiBg})`, backgroundSize: "500px",
      backgroundRepeat: "repeat", backgroundAttachment: "fixed",
    }}>
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b" style={{ background: "rgba(240,232,213,0.93)", borderColor: "var(--border)", backdropFilter: "blur(14px)" }}>
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <button onClick={() => setPage("home")} className="flex items-center gap-2.5">
            <BookMarked size={17} style={{ color: "var(--primary)" }} />
            <div className="text-left">
              <span className="block leading-none" style={{ fontFamily: "var(--font-display)", fontSize: "0.9rem", fontWeight: 500, color: "var(--foreground)" }}>서향각</span>
              <span className="block leading-none mt-0.5" style={{ fontFamily: "var(--font-latin)", fontSize: "0.55rem", color: "var(--muted-foreground)", letterSpacing: "0.08em", fontStyle: "italic" }}>Seohyanggak</span>
            </div>
          </button>

          <div className="hidden md:flex items-center gap-6">
            {navItems.map(item => (
              <button key={item.page} onClick={() => setPage(item.page)} className="text-sm transition-colors"
                style={{ color: page === item.page ? "var(--primary)" : "var(--muted-foreground)", fontFamily: "var(--font-body)", fontWeight: page === item.page ? 400 : 300, borderBottom: page === item.page ? "1px solid var(--primary)" : "1px solid transparent", paddingBottom: "2px" }}>
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            {/* Connection status */}
            <div title={online ? "서버 연결됨" : "서버 연결 끊김"}>
              {online
                ? <Wifi size={12} style={{ color: "var(--accent)" }} />
                : <WifiOff size={12} style={{ color: "var(--destructive)" }} />}
            </div>

            {isEditor ? (
              <div className="flex items-center gap-3">
                <span className="text-xs px-2 py-0.5" style={{ background: "var(--primary)", color: "var(--primary-foreground)", fontFamily: "var(--font-body)" }}>편집자</span>
                <button onClick={() => setIsEditor(false)} className="text-xs" style={{ color: "var(--muted-foreground)", fontFamily: "var(--font-body)", fontWeight: 300 }}>로그아웃</button>
              </div>
            ) : (
              <button onClick={() => setShowLoginModal(true)} className="flex items-center gap-1.5 text-xs" style={{ color: "var(--muted-foreground)", fontFamily: "var(--font-body)", fontWeight: 300 }}>
                <Lock size={11} />편집자
              </button>
            )}
          </div>
        </div>

        <div className="md:hidden flex overflow-x-auto gap-4 px-6 pb-2 border-t" style={{ borderColor: "var(--border)" }}>
          {navItems.map(item => (
            <button key={item.page} onClick={() => setPage(item.page)} className="text-xs whitespace-nowrap py-1.5"
              style={{ color: page === item.page ? "var(--primary)" : "var(--muted-foreground)", fontFamily: "var(--font-body)", fontWeight: page === item.page ? 400 : 300, borderBottom: page === item.page ? "1px solid var(--primary)" : "1px solid transparent" }}>
              {item.label}
            </button>
          ))}
        </div>
      </nav>

      {/* Loading screen */}
      {loading && (
        <div className="fixed inset-0 z-40 flex items-center justify-center" style={{ background: "var(--background)" }}>
          <div className="text-center">
            <BookMarked size={32} className="mx-auto mb-3 opacity-40" style={{ color: "var(--primary)" }} />
            <p style={{ fontFamily: "var(--font-display)", fontSize: "0.9rem", color: "var(--muted-foreground)", fontWeight: 300 }}>서향각 불러오는 중…</p>
          </div>
        </div>
      )}

      {/* Content */}
      <div className="pt-14">
        {page === "home" && <HomePage books={books} onLike={handleLike} onClickBook={handleClickBook} onNavigate={p => setPage(p as Page)} isEditor={isEditor} onEditBook={setEditingBook} onDeleteBook={handleDeleteBook} />}
        {page === "archive" && <ArchivePage books={books} onLike={handleLike} onClickBook={handleClickBook} isEditor={isEditor} onOpenAddBook={() => setShowAddBook(true)} onEditBook={setEditingBook} onDeleteBook={handleDeleteBook} />}
        {page === "playlist" && <PlaylistPage tracks={tracks} isEditor={isEditor} onAddTrack={handleAddTrack} onDeleteTrack={handleDeleteTrack} />}
        {page === "transcription" && <TranscriptionPage transcriptions={transcriptions} onAdd={handleAddTranscription} onDelete={handleDeleteTranscription} />}
        {page === "about" && <AboutPage />}
      </div>

      {/* Footer */}
      <footer className="border-t py-8 mt-8" style={{ borderColor: "var(--border)" }}>
        <div className="max-w-5xl mx-auto px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div>
            <p style={{ fontFamily: "var(--font-display)", fontSize: "0.85rem", color: "var(--foreground)", fontWeight: 300 }}>서향각 · 書香閣</p>
            <p style={{ fontFamily: "var(--font-latin)", fontSize: "0.7rem", color: "var(--muted-foreground)", fontStyle: "italic" }}>The Pavilion of Book Fragrance</p>
          </div>
          <p className="text-xs" style={{ color: "var(--muted-foreground)", fontWeight: 300 }}>책의 향기가 머무는 공간 · 창덕궁 후원 서향각에서 착안하다</p>
        </div>
      </footer>

      {/* Modals */}
      <EditorLoginModal open={showLoginModal} onClose={() => setShowLoginModal(false)} onLogin={() => setIsEditor(true)} />
      <BookFormModal open={showAddBook} onClose={() => setShowAddBook(false)} onSave={handleAddBook} />
      {editingBook && <BookFormModal open={!!editingBook} onClose={() => setEditingBook(null)} onSave={handleUpdateBook} initial={editingBook} />}

      {detailBook && (
        <BookDetailPage
          book={detailBook}
          onClose={() => setDetailBook(null)}
          onLike={handleLike}
          onAddComment={handleAddComment}
          onDeleteComment={handleDeleteComment}
          onEditComment={handleEditComment}
          isEditor={isEditor}
          onUpdateMoodImages={handleUpdateMoodImages}
        />
      )}
    </div>
  );
}
