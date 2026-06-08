import { useState, useMemo } from "react";
import { Search, X, Plus } from "lucide-react";
import { Input } from "./ui/input";
import { BookCard } from "./BookCard";
import { getPopularityScore } from "../types";
import type { Book } from "../types";
import chaekgadoImg from "../../imports/image-3.png";

const CATEGORIES = ["전체", "문학", "인문·철학", "예술·대중문화", "사회과학·미디어", "융합·교양"];

// SVG butterfly that flaps wings
function Butterfly({ style, flip = false }: { style: React.CSSProperties; flip?: boolean }) {
  return (
    <div style={{ position: "absolute", pointerEvents: "none", ...style }}>
      <svg
        width="32" height="22" viewBox="0 0 32 22" fill="none"
        style={{ transform: flip ? "scaleX(-1)" : undefined }}
      >
        {/* Left wing */}
        <ellipse cx="9" cy="11" rx="9" ry="7" fill="rgba(184,115,51,0.75)" style={{ transformOrigin: "16px 11px", animation: "wing-flap 0.6s ease-in-out infinite alternate" }} />
        {/* Right wing */}
        <ellipse cx="23" cy="11" rx="9" ry="7" fill="rgba(184,115,51,0.75)" style={{ transformOrigin: "16px 11px", animation: "wing-flap 0.6s ease-in-out infinite alternate-reverse" }} />
        {/* Lower wings */}
        <ellipse cx="10" cy="15" rx="6" ry="4" fill="rgba(122,66,32,0.6)" style={{ transformOrigin: "16px 11px", animation: "wing-flap 0.6s ease-in-out infinite alternate" }} />
        <ellipse cx="22" cy="15" rx="6" ry="4" fill="rgba(122,66,32,0.6)" style={{ transformOrigin: "16px 11px", animation: "wing-flap 0.6s ease-in-out infinite alternate-reverse" }} />
        {/* Body */}
        <ellipse cx="16" cy="11" rx="1.5" ry="6" fill="#2A1A08" />
        {/* Antennae */}
        <line x1="15" y1="5" x2="11" y2="1" stroke="#2A1A08" strokeWidth="0.8" strokeLinecap="round" />
        <line x1="17" y1="5" x2="21" y2="1" stroke="#2A1A08" strokeWidth="0.8" strokeLinecap="round" />
        <circle cx="11" cy="1" r="1" fill="#2A1A08" />
        <circle cx="21" cy="1" r="1" fill="#2A1A08" />
      </svg>
    </div>
  );
}

// A single drifting page/leaf shape
function DriftingPage({ style }: { style: React.CSSProperties }) {
  return (
    <div style={{ position: "absolute", pointerEvents: "none", ...style }}>
      <svg width="18" height="22" viewBox="0 0 18 22" fill="none">
        <rect x="1" y="1" width="16" height="20" rx="1" fill="rgba(248,242,228,0.85)" stroke="rgba(122,66,32,0.3)" strokeWidth="0.8" />
        <line x1="4" y1="6" x2="14" y2="6" stroke="rgba(122,66,32,0.25)" strokeWidth="0.7" />
        <line x1="4" y1="9" x2="14" y2="9" stroke="rgba(122,66,32,0.25)" strokeWidth="0.7" />
        <line x1="4" y1="12" x2="11" y2="12" stroke="rgba(122,66,32,0.25)" strokeWidth="0.7" />
      </svg>
    </div>
  );
}

function AnimatedChaekgado() {
  return (
    <div className="relative overflow-hidden select-none" style={{ height: 220 }}>
      <img
        src={chaekgadoImg}
        alt="책가도 — 전통 책가 그림"
        className="w-full h-full object-cover object-center"
        style={{ filter: "sepia(15%) brightness(0.92)" }}
      />
      {/* Gradient overlay — bottom fade to page */}
      <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, rgba(240,232,213,0) 50%, rgba(240,232,213,1) 100%)" }} />
      {/* Left fade */}
      <div className="absolute inset-0" style={{ background: "linear-gradient(to right, rgba(240,232,213,0.6) 0%, transparent 15%, transparent 85%, rgba(240,232,213,0.6) 100%)" }} />

      {/* Butterflies */}
      <Butterfly style={{ top: "18%", left: "8%", animation: "butterfly-1 9s ease-in-out infinite" }} />
      <Butterfly style={{ top: "35%", left: "55%", animation: "butterfly-2 12s ease-in-out infinite 2s" }} flip />
      <Butterfly style={{ top: "12%", left: "72%", animation: "butterfly-3 10s ease-in-out infinite 4s" }} />
      <Butterfly style={{ top: "55%", left: "28%", animation: "butterfly-4 11s ease-in-out infinite 1s" }} flip />
      <Butterfly style={{ top: "25%", left: "42%", animation: "butterfly-1 8s ease-in-out infinite 3s" }} />

      {/* Drifting pages */}
      <DriftingPage style={{ top: "10%", left: "15%", animation: "drift-1 7s ease-in-out infinite" }} />
      <DriftingPage style={{ top: "30%", left: "80%", animation: "drift-2 9s ease-in-out infinite 1.5s" }} />
      <DriftingPage style={{ top: "50%", left: "60%", animation: "drift-3 8s ease-in-out infinite 3s" }} />

      <style>{`
        @keyframes wing-flap {
          from { transform: scaleX(1) rotateY(0deg); }
          to { transform: scaleX(0.15) rotateY(70deg); }
        }
        @keyframes butterfly-1 {
          0%   { transform: translate(0px, 0px) rotate(-5deg); opacity: 0; }
          8%   { opacity: 1; }
          30%  { transform: translate(40px, -25px) rotate(8deg); }
          55%  { transform: translate(80px, -5px) rotate(-6deg); }
          75%  { transform: translate(120px, -30px) rotate(10deg); }
          92%  { opacity: 1; }
          100% { transform: translate(160px, -15px) rotate(-5deg); opacity: 0; }
        }
        @keyframes butterfly-2 {
          0%   { transform: translate(0px, 0px); opacity: 0; }
          8%   { opacity: 1; }
          40%  { transform: translate(-50px, -20px) rotate(-8deg); }
          70%  { transform: translate(-100px, -40px) rotate(5deg); }
          92%  { opacity: 1; }
          100% { transform: translate(-140px, -10px); opacity: 0; }
        }
        @keyframes butterfly-3 {
          0%   { transform: translate(0px, 0px); opacity: 0; }
          10%  { opacity: 1; }
          50%  { transform: translate(30px, 20px) rotate(-5deg); }
          90%  { opacity: 1; }
          100% { transform: translate(55px, -10px) rotate(10deg); opacity: 0; }
        }
        @keyframes butterfly-4 {
          0%   { transform: translate(0, 0); opacity: 0; }
          8%   { opacity: 1; }
          35%  { transform: translate(-30px, -18px); }
          65%  { transform: translate(20px, -30px); }
          92%  { opacity: 1; }
          100% { transform: translate(-20px, -5px); opacity: 0; }
        }
        @keyframes drift-1 {
          0%   { transform: translate(0,0) rotate(-3deg); opacity: 0; }
          10%  { opacity: 0.8; }
          50%  { transform: translate(25px, -30px) rotate(8deg); opacity: 0.7; }
          90%  { opacity: 0.4; }
          100% { transform: translate(40px, -60px) rotate(-5deg); opacity: 0; }
        }
        @keyframes drift-2 {
          0%   { transform: translate(0,0) rotate(5deg); opacity: 0; }
          10%  { opacity: 0.7; }
          60%  { transform: translate(-30px, -40px) rotate(-10deg); opacity: 0.6; }
          100% { transform: translate(-45px, -70px) rotate(3deg); opacity: 0; }
        }
        @keyframes drift-3 {
          0%   { transform: translate(0,0) rotate(-8deg); opacity: 0; }
          12%  { opacity: 0.75; }
          55%  { transform: translate(20px, -35px) rotate(12deg); opacity: 0.65; }
          100% { transform: translate(35px, -65px) rotate(-5deg); opacity: 0; }
        }
      `}</style>
    </div>
  );
}

interface ArchivePageProps {
  books: Book[];
  onLike: (id: string) => void;
  onClickBook: (book: Book) => void;
  isEditor: boolean;
  onOpenAddBook: () => void;
  onEditBook: (book: Book) => void;
  onDeleteBook: (id: string) => void;
}

export function ArchivePage({ books, onLike, onClickBook, isEditor, onOpenAddBook, onEditBook, onDeleteBook }: ArchivePageProps) {
  const [activeCategory, setActiveCategory] = useState("전체");
  const [searchQuery, setSearchQuery] = useState("");

  // Top books by popularity score
  const popularBooks = useMemo(() => {
    return [...books]
      .filter(b => b.likes > 0 || b.comments.length > 0 || b.rating > 0)
      .sort((a, b) => getPopularityScore(b) - getPopularityScore(a))
      .slice(0, 5);
  }, [books]);

  const filtered = useMemo(() => {
    return books.filter(b => {
      const matchCat = activeCategory === "전체" || b.category === activeCategory;
      const q = searchQuery.toLowerCase();
      const matchSearch = !q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q) || b.category.toLowerCase().includes(q) || b.keywords.some(k => k.toLowerCase().includes(q));
      return matchCat && matchSearch;
    });
  }, [books, activeCategory, searchQuery]);

  const getRank = (bookId: string) => {
    const idx = popularBooks.findIndex(b => b.id === bookId);
    return idx >= 0 ? idx + 1 : undefined;
  };

  return (
    <div>
      {/* Animated 책가도 header */}
      <AnimatedChaekgado />

      <div className="max-w-5xl mx-auto px-8 pb-14">
        {/* Page title + add button */}
        <div className="flex items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs tracking-[0.3em] uppercase mb-1" style={{ color: "var(--primary)", fontFamily: "var(--font-latin)" }}>Archive</p>
            <h2 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(1.4rem, 3vw, 1.9rem)", fontWeight: 300, color: "var(--foreground)" }}>
              아카이브
            </h2>
          </div>
          {isEditor && (
            <button
              onClick={onOpenAddBook}
              className="flex items-center gap-2 px-4 py-2 text-sm transition-opacity hover:opacity-80"
              style={{ background: "var(--primary)", color: "var(--primary-foreground)", fontFamily: "var(--font-body)" }}
            >
              <Plus size={13} />도서 추가
            </button>
          )}
        </div>

        {/* Popular books section */}
        {popularBooks.length > 0 && (
          <section className="mb-10">
            <div className="flex items-center gap-4 mb-5">
              <div className="h-px flex-1" style={{ background: "var(--border)" }} />
              <span className="text-xs tracking-[0.2em] uppercase" style={{ color: "var(--primary)", fontFamily: "var(--font-latin)" }}>Popular</span>
              <div className="h-px flex-1" style={{ background: "var(--border)" }} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {popularBooks.map((book, i) => (
                <BookCard
                  key={book.id}
                  book={book}
                  onLike={onLike}
                  onClick={onClickBook}
                  isEditor={isEditor}
                  onEdit={onEditBook}
                  onDelete={onDeleteBook}
                  rank={i + 1}
                />
              ))}
            </div>
            <div className="h-px mt-10" style={{ background: "var(--border)" }} />
          </section>
        )}

        {/* Search */}
        <div className="relative mb-4">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--muted-foreground)" }} />
          <Input
            placeholder="제목, 저자, 키워드로 검색"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-10 text-sm border"
            style={{ background: "var(--card)", borderColor: "var(--border)", color: "var(--foreground)" }}
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: "var(--muted-foreground)" }}>
              <X size={13} />
            </button>
          )}
        </div>

        {/* Category filter */}
        <div className="flex gap-2 flex-wrap mb-5">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className="px-3 py-1.5 text-sm border transition-all"
              style={{
                background: activeCategory === cat ? "var(--primary)" : "transparent",
                color: activeCategory === cat ? "var(--primary-foreground)" : "var(--muted-foreground)",
                borderColor: activeCategory === cat ? "var(--primary)" : "var(--border)",
                fontFamily: "var(--font-body)",
                fontWeight: 300,
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        <p className="text-xs mb-5" style={{ color: "var(--muted-foreground)" }}>
          {activeCategory !== "전체" && <span style={{ color: "var(--primary)" }}>{activeCategory} · </span>}
          총 <span style={{ color: "var(--foreground)" }}>{filtered.length}</span>권
        </p>

        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map(book => (
              <BookCard
                key={book.id}
                book={book}
                onLike={onLike}
                onClick={onClickBook}
                isEditor={isEditor}
                onEdit={onEditBook}
                onDelete={onDeleteBook}
                rank={getRank(book.id)}
              />
            ))}
          </div>
        ) : (
          <div className="py-20 text-center">
            <p className="text-sm" style={{ color: "var(--muted-foreground)" }}>
              {books.length === 0 ? "아직 등록된 도서가 없습니다" : "검색 결과가 없습니다"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
