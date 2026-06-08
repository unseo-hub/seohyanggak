import { Heart, MessageCircle, Edit2, Trash2 } from "lucide-react";
import { StarRating } from "./StarRating";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { getAverageRating } from "../types";
import type { Book } from "../types";

interface BookCardProps {
  book: Book;
  onLike: (id: string) => void;
  onClick: (book: Book) => void;
  isEditor: boolean;
  onEdit: (book: Book) => void;
  onDelete: (id: string) => void;
  rank?: number;
}

export function BookCard({ book, onLike, onClick, isEditor, onEdit, onDelete, rank }: BookCardProps) {
  const avg = getAverageRating(book);

  return (
    <article
      className="border group transition-all duration-300 cursor-pointer relative"
      style={{ background: "var(--card)", borderColor: "var(--border)" }}
      onClick={() => onClick(book)}
    >
      {/* Rank badge */}
      {rank && rank <= 3 && (
        <div
          className="absolute top-3 left-3 z-10 w-6 h-6 flex items-center justify-center text-xs"
          style={{
            background: rank === 1 ? "#B87333" : rank === 2 ? "#A0A0A0" : "#8B6914",
            color: "#F8F2E4",
            fontFamily: "var(--font-latin)",
            fontWeight: 500,
          }}
        >
          {rank}
        </div>
      )}

      <div className="flex gap-5 p-5">
        <div className="shrink-0 w-[76px] h-[112px] overflow-hidden" style={{ background: "var(--muted)" }}>
          <ImageWithFallback
            src={book.coverUrl}
            alt={book.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between mb-1.5">
            <span className="text-xs tracking-widest" style={{ color: "var(--primary)", fontFamily: "var(--font-body)", fontWeight: 300, letterSpacing: "0.1em" }}>
              {book.category}
            </span>
            <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>{book.addedAt}</span>
          </div>

          <h3 className="mb-0.5 leading-snug" style={{ fontFamily: "var(--font-display)", fontSize: "0.95rem", fontWeight: 500, color: "var(--foreground)" }}>
            {book.title}
          </h3>
          <p className="text-sm mb-2" style={{ color: "var(--muted-foreground)" }}>{book.author}</p>

          {/* Combined rating */}
          {avg > 0 ? (
            <div className="flex items-center gap-1.5 mb-2">
              <StarRating value={Math.round(avg)} readOnly size={11} />
              <span className="text-xs" style={{ color: "var(--primary)", fontWeight: 500 }}>{avg.toFixed(1)}</span>
            </div>
          ) : book.rating > 0 ? (
            <div className="mb-2">
              <StarRating value={book.rating} readOnly size={11} />
            </div>
          ) : null}

          <p className="text-sm leading-relaxed line-clamp-2" style={{ color: "var(--foreground)", opacity: 0.7 }}>{book.description}</p>

          {book.keywords.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {book.keywords.slice(0, 3).map(kw => (
                <span key={kw} className="text-xs px-1.5 py-0.5" style={{ background: "var(--muted)", color: "var(--muted-foreground)", borderRadius: "2px" }}>
                  {kw}
                </span>
              ))}
              {book.keywords.length > 3 && <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>+{book.keywords.length - 3}</span>}
            </div>
          )}
        </div>
      </div>

      {book.curatorNote && (
        <div className="mx-5 mb-4 px-3 py-2 border-l-2" style={{ borderColor: "var(--primary)", background: "rgba(122,66,32,0.05)" }}>
          <p className="text-xs mb-0.5" style={{ color: "var(--muted-foreground)" }}>편집자 {book.curator}</p>
          <p className="text-sm leading-relaxed italic" style={{ color: "var(--foreground)", opacity: 0.8 }}>"{book.curatorNote}"</p>
        </div>
      )}

      <div
        className="px-5 pb-4 flex items-center justify-between border-t pt-3"
        style={{ borderColor: "var(--border)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-4">
          <button onClick={(e) => { e.stopPropagation(); onLike(book.id); }} className="flex items-center gap-1.5 text-sm transition-colors" style={{ color: book.likedByMe ? "var(--primary)" : "var(--muted-foreground)" }}>
            <Heart size={14} fill={book.likedByMe ? "currentColor" : "none"} />
            <span>{book.likes}</span>
          </button>
          <span className="flex items-center gap-1.5 text-sm" style={{ color: "var(--muted-foreground)" }}>
            <MessageCircle size={14} />
            <span>{book.comments.length}</span>
          </span>
        </div>
        {isEditor && (
          <div className="flex items-center gap-3">
            <button onClick={(e) => { e.stopPropagation(); onEdit(book); }} style={{ color: "var(--muted-foreground)" }}><Edit2 size={13} /></button>
            <button onClick={(e) => { e.stopPropagation(); onDelete(book.id); }} style={{ color: "var(--destructive)" }}><Trash2 size={13} /></button>
          </div>
        )}
      </div>
    </article>
  );
}
