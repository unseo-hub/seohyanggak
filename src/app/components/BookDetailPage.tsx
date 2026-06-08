import { useState } from "react";
import { X, ArrowLeft, Heart, Send, Edit2, Trash2, Image as ImageIcon } from "lucide-react";
import { StarRating } from "./StarRating";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { getAverageRating } from "../types";
import type { Book } from "../types";

interface BookDetailProps {
  book: Book;
  onClose: () => void;
  onLike: (id: string) => void;
  onAddComment: (id: string, text: string, author: string, rating: number) => void;
  onDeleteComment: (bookId: string, commentId: string) => void;
  onEditComment: (bookId: string, commentId: string, newText: string) => void;
  isEditor: boolean;
  onUpdateMoodImages: (id: string, images: string[]) => void;
}

export function BookDetailPage({
  book, onClose, onLike, onAddComment, onDeleteComment, onEditComment, isEditor, onUpdateMoodImages,
}: BookDetailProps) {
  const [commentText, setCommentText] = useState("");
  const [commentAuthor, setCommentAuthor] = useState("");
  const [commentRating, setCommentRating] = useState(0);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [newImageUrl, setNewImageUrl] = useState("");
  const [showImageInput, setShowImageInput] = useState(false);

  const avgRating = getAverageRating(book);
  const ratedCount = book.comments.filter(c => c.rating > 0).length + (book.rating > 0 ? 1 : 0);

  const handleSubmitComment = () => {
    if (!commentText.trim() || !commentAuthor.trim()) return;
    onAddComment(book.id, commentText.trim(), commentAuthor.trim(), commentRating);
    setCommentText(""); setCommentAuthor(""); setCommentRating(0);
  };

  const handleSaveEdit = (commentId: string) => {
    if (editText.trim()) onEditComment(book.id, commentId, editText.trim());
    setEditingId(null); setEditText("");
  };

  const handleAddMoodImage = () => {
    if (!newImageUrl.trim()) return;
    onUpdateMoodImages(book.id, [...book.moodImages, newImageUrl.trim()]);
    setNewImageUrl(""); setShowImageInput(false);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" style={{ background: "var(--background)" }}>
      {/* Top bar */}
      <div
        className="sticky top-0 z-10 px-8 h-14 flex items-center justify-between border-b"
        style={{ background: "rgba(240,232,213,0.92)", backdropFilter: "blur(10px)", borderColor: "var(--border)" }}
      >
        <button
          onClick={onClose}
          className="flex items-center gap-2 text-sm transition-colors hover:opacity-60"
          style={{ color: "var(--muted-foreground)", fontFamily: "var(--font-body)" }}
        >
          <ArrowLeft size={15} />
          돌아가기
        </button>
        <span className="text-xs tracking-widest uppercase" style={{ color: "var(--primary)", fontFamily: "var(--font-latin)" }}>
          {book.category}
        </span>
      </div>

      <div className="max-w-3xl mx-auto px-8 py-12">
        {/* Book header */}
        <div className="flex gap-8 mb-10">
          <div className="shrink-0 w-[130px] h-[188px] overflow-hidden shadow-lg" style={{ background: "var(--muted)" }}>
            <ImageWithFallback src={book.coverUrl} alt={book.title} className="w-full h-full object-cover" />
          </div>
          <div className="flex-1">
            <h1
              className="mb-1 leading-tight"
              style={{ fontFamily: "var(--font-display)", fontSize: "clamp(1.4rem, 3vw, 1.9rem)", fontWeight: 400, color: "var(--foreground)" }}
            >
              {book.title}
            </h1>
            <p className="text-base mb-4" style={{ color: "var(--muted-foreground)", fontWeight: 300 }}>{book.author}</p>

            {/* Combined rating display */}
            {avgRating > 0 && (
              <div className="mb-3 p-3 inline-flex flex-col gap-1" style={{ background: "rgba(122,66,32,0.07)", border: "1px solid var(--border)" }}>
                <div className="flex items-center gap-2">
                  <StarRating value={Math.round(avgRating)} readOnly size={15} />
                  <span style={{ color: "var(--primary)", fontFamily: "var(--font-display)", fontSize: "1.1rem", fontWeight: 500 }}>
                    {avgRating.toFixed(1)}
                  </span>
                </div>
                <p className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                  편집자 + 독자 통합 평점 ({ratedCount}명)
                </p>
              </div>
            )}

            {/* Editor rating */}
            {book.rating > 0 && (
              <div className="flex items-center gap-2 mb-2">
                <StarRating value={book.rating} readOnly size={13} />
                <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>편집자 평점</span>
              </div>
            )}

            {/* Keywords */}
            {book.keywords.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-3">
                {book.keywords.map(kw => (
                  <span key={kw} className="px-2.5 py-1 text-xs" style={{ background: "var(--secondary)", color: "var(--foreground)", border: "1px solid var(--border)", borderRadius: "2px", fontWeight: 300 }}>
                    {kw}
                  </span>
                ))}
              </div>
            )}

            <button
              onClick={() => onLike(book.id)}
              className="flex items-center gap-1.5 text-sm transition-colors"
              style={{ color: book.likedByMe ? "var(--primary)" : "var(--muted-foreground)" }}
            >
              <Heart size={14} fill={book.likedByMe ? "currentColor" : "none"} />
              <span>{book.likes}명이 좋아합니다</span>
            </button>
          </div>
        </div>

        <div className="h-px mb-8" style={{ background: "var(--border)" }} />

        {/* Description */}
        <section className="mb-10">
          <h2 className="mb-3" style={{ fontFamily: "var(--font-display)", fontSize: "0.85rem", fontWeight: 500, color: "var(--foreground)", letterSpacing: "0.06em" }}>
            책 소개
          </h2>
          <p className="text-sm leading-[2]" style={{ color: "var(--foreground)", opacity: 0.8, fontWeight: 300 }}>{book.description}</p>
        </section>

        {/* Curator note */}
        {book.curatorNote && (
          <section className="mb-10">
            <div className="px-5 py-4 border-l-4" style={{ borderColor: "var(--primary)", background: "rgba(122,66,32,0.05)" }}>
              <p className="text-xs mb-2" style={{ color: "var(--muted-foreground)" }}>
                편집자 <span style={{ color: "var(--primary)" }}>{book.curator}</span>의 추천사
              </p>
              <p className="leading-relaxed italic" style={{ fontFamily: "var(--font-display)", fontSize: "0.95rem", color: "var(--foreground)", fontWeight: 300 }}>
                "{book.curatorNote}"
              </p>
            </div>
          </section>
        )}

        {/* Mood board */}
        {(book.moodImages.length > 0 || isEditor) && (
          <section className="mb-10">
            <div className="flex items-center justify-between mb-4">
              <h2 style={{ fontFamily: "var(--font-display)", fontSize: "0.85rem", fontWeight: 500, color: "var(--foreground)", letterSpacing: "0.06em" }}>무드보드</h2>
              {isEditor && (
                <button onClick={() => setShowImageInput(!showImageInput)} className="flex items-center gap-1 text-xs" style={{ color: "var(--primary)" }}>
                  <ImageIcon size={12} /> 이미지 추가
                </button>
              )}
            </div>
            {showImageInput && (
              <div className="flex gap-2 mb-3">
                <Input
                  placeholder="이미지 URL"
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAddMoodImage()}
                  className="text-sm border flex-1"
                  style={{ background: "var(--input-background)", borderColor: "var(--border)", color: "var(--foreground)" }}
                />
                <button onClick={handleAddMoodImage} className="px-4 text-sm" style={{ background: "var(--primary)", color: "var(--primary-foreground)" }}>추가</button>
              </div>
            )}
            {book.moodImages.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {book.moodImages.map((url, i) => (
                  <div key={i} className="relative group aspect-square overflow-hidden">
                    <ImageWithFallback src={url} alt={`무드 ${i + 1}`} className="w-full h-full object-cover" />
                    {isEditor && (
                      <button onClick={() => onUpdateMoodImages(book.id, book.moodImages.filter((_, j) => j !== i))} className="absolute top-1 right-1 w-5 h-5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity" style={{ background: "rgba(0,0,0,0.6)", borderRadius: "50%" }}>
                        <X size={10} color="white" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        <div className="h-px mb-10" style={{ background: "var(--border)" }} />

        {/* Comments */}
        <section>
          <h2 className="mb-6" style={{ fontFamily: "var(--font-display)", fontSize: "0.85rem", fontWeight: 500, color: "var(--foreground)", letterSpacing: "0.06em" }}>
            독서 노트 ({book.comments.length})
          </h2>

          {book.comments.length > 0 && (
            <div className="space-y-5 mb-8">
              {book.comments.map(c => (
                <div key={c.id} className="group flex gap-3">
                  <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs mt-0.5" style={{ background: "var(--muted)", color: "var(--muted-foreground)" }}>
                    {c.author[0]}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-0.5">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium" style={{ color: "var(--foreground)" }}>{c.author}</span>
                        {c.rating > 0 && <StarRating value={c.rating} readOnly size={11} />}
                        <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>{c.date}</span>
                      </div>
                      <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => { setEditingId(c.id); setEditText(c.text); }}
                          className="text-xs"
                          style={{ color: "var(--muted-foreground)" }}
                        >
                          <Edit2 size={11} />
                        </button>
                        <button onClick={() => onDeleteComment(book.id, c.id)} className="text-xs" style={{ color: "var(--destructive)" }}>
                          <Trash2 size={11} />
                        </button>
                      </div>
                    </div>

                    {editingId === c.id ? (
                      <div className="flex gap-2 mt-1">
                        <Input
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && handleSaveEdit(c.id)}
                          className="text-sm border flex-1 h-8"
                          style={{ background: "var(--input-background)", borderColor: "var(--border)", color: "var(--foreground)" }}
                        />
                        <button onClick={() => handleSaveEdit(c.id)} className="text-xs px-3" style={{ background: "var(--primary)", color: "var(--primary-foreground)" }}>저장</button>
                        <button onClick={() => setEditingId(null)} className="text-xs px-2" style={{ color: "var(--muted-foreground)" }}>취소</button>
                      </div>
                    ) : (
                      <p className="text-sm leading-relaxed" style={{ color: "var(--foreground)", opacity: 0.8 }}>{c.text}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* New comment form */}
          <div className="p-5 border" style={{ background: "var(--secondary)", borderColor: "var(--border)" }}>
            <p className="text-xs mb-3" style={{ color: "var(--muted-foreground)" }}>독서 노트 남기기</p>
            <div className="flex flex-col gap-2">
              <div className="flex gap-3 items-center">
                <Input
                  placeholder="이름"
                  value={commentAuthor}
                  onChange={(e) => setCommentAuthor(e.target.value)}
                  className="h-9 text-sm border flex-1"
                  style={{ background: "var(--card)", borderColor: "var(--border)", color: "var(--foreground)" }}
                />
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>별점</span>
                  <StarRating value={commentRating} onChange={setCommentRating} size={15} />
                </div>
              </div>
              <div className="flex gap-2">
                <Input
                  placeholder="이 책에 대한 생각을 나눠주세요"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSubmitComment()}
                  className="h-9 text-sm flex-1 border"
                  style={{ background: "var(--card)", borderColor: "var(--border)", color: "var(--foreground)" }}
                />
                <button onClick={handleSubmitComment} className="h-9 px-4 flex items-center" style={{ background: "var(--primary)", color: "var(--primary-foreground)" }}>
                  <Send size={12} />
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
