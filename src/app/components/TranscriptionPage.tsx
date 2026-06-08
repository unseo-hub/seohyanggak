import { useState } from "react";
import { X } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import type { Transcription } from "../types";

// Brush pen SVG icon
function BrushPenIcon({ size = 24, color = "currentColor" }: { size?: number; color?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
    >
      {/* Brush body */}
      <rect x="13" y="2" width="6" height="14" rx="2" fill={color} opacity="0.9" />
      {/* Ferrule */}
      <rect x="12" y="14" width="8" height="4" rx="1" fill={color} opacity="0.7" />
      {/* Handle grip lines */}
      <line x1="14" y1="5" x2="18" y2="5" stroke="rgba(248,242,228,0.4)" strokeWidth="0.8" />
      <line x1="14" y1="8" x2="18" y2="8" stroke="rgba(248,242,228,0.4)" strokeWidth="0.8" />
      <line x1="14" y1="11" x2="18" y2="11" stroke="rgba(248,242,228,0.4)" strokeWidth="0.8" />
      {/* Bristles */}
      <path
        d="M13 18 Q11 22 14 28 Q16 30 16 30 Q16 30 18 28 Q21 22 19 18 Z"
        fill={color}
        opacity="0.8"
      />
      {/* Ink drip */}
      <ellipse cx="16" cy="29.5" rx="1.5" ry="1" fill={color} opacity="0.5" />
    </svg>
  );
}

// Decorative horizontal rule that looks like a brushstroke
function BrushRule() {
  return (
    <svg
      viewBox="0 0 400 8"
      className="w-full"
      style={{ maxWidth: 280, opacity: 0.25 }}
      aria-hidden="true"
    >
      <path
        d="M0,4 Q100,1 200,4 Q300,7 400,4"
        stroke="var(--foreground)"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

function TranscriptionCard({ item, onDelete }: { item: Transcription; onDelete?: () => void }) {
  return (
    <div
      className="relative p-6 group"
      style={{
        background: "var(--card)",
        border: "1px solid var(--border)",
        borderTop: "3px solid transparent",
        borderImage: "linear-gradient(to right, var(--primary), transparent) 1",
      }}
    >
      {onDelete && (
        <button
          onClick={onDelete}
          className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity"
          style={{ color: "var(--muted-foreground)" }}
        >
          <X size={13} />
        </button>
      )}

      {/* Book title */}
      <div className="flex items-center gap-2 mb-3">
        <div className="w-0.5 h-4" style={{ background: "var(--primary)" }} />
        <p
          className="text-xs tracking-wide"
          style={{ color: "var(--primary)", fontFamily: "var(--font-display)", fontWeight: 400 }}
        >
          {item.bookTitle}
        </p>
      </div>

      {/* Transcribed text */}
      <p
        className="leading-[2.2] mb-4"
        style={{
          fontFamily: "var(--font-display)",
          fontSize: "0.95rem",
          color: "var(--foreground)",
          fontWeight: 300,
          whiteSpace: "pre-wrap",
          wordBreak: "keep-all",
        }}
      >
        {item.text}
      </p>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BrushRule />
        </div>
        <div className="text-right">
          <p
            className="text-xs"
            style={{ color: "var(--foreground)", fontFamily: "var(--font-display)", fontWeight: 400, opacity: 0.7 }}
          >
            {item.author}
          </p>
          <p className="text-xs" style={{ color: "var(--muted-foreground)" }}>{item.addedAt}</p>
        </div>
      </div>
    </div>
  );
}

interface TranscriptionPageProps {
  transcriptions: Transcription[];
  onAdd: (t: Omit<Transcription, "id" | "addedAt">) => void;
  onDelete: (id: string) => void;
}

export function TranscriptionPage({ transcriptions, onAdd, onDelete }: TranscriptionPageProps) {
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ author: "", bookTitle: "", text: "" });

  const handleSubmit = () => {
    if (!form.author.trim() || !form.bookTitle.trim() || !form.text.trim()) return;
    onAdd(form);
    setForm({ author: "", bookTitle: "", text: "" });
    setShowModal(false);
  };

  const fieldStyle = { background: "var(--input-background)", borderColor: "var(--border)", color: "var(--foreground)" };

  return (
    <div className="max-w-3xl mx-auto px-8 py-14">
      {/* Header */}
      <div className="text-center mb-12">
        <p
          className="text-xs tracking-[0.3em] uppercase mb-3"
          style={{ color: "var(--primary)", fontFamily: "var(--font-latin)" }}
        >
          Transcription
        </p>
        <h2
          className="mb-2"
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(1.6rem, 3vw, 2.2rem)",
            fontWeight: 300,
            color: "var(--foreground)",
          }}
        >
          필사
        </h2>
        <p
          className="text-sm leading-relaxed"
          style={{ color: "var(--muted-foreground)", fontFamily: "var(--font-body)", fontWeight: 300 }}
        >
          마음에 닿은 문장을 직접 손으로 옮겨쓰듯, 여기에 새겨두세요.
        </p>

        {/* Brush pen add button */}
        <div className="mt-8 flex justify-center">
          <button
            onClick={() => setShowModal(true)}
            className="group flex flex-col items-center gap-2 transition-all"
            style={{ background: "none", border: "none", cursor: "pointer" }}
          >
            <div
              className="w-14 h-14 flex items-center justify-center rounded-full transition-all group-hover:scale-110"
              style={{
                background: "var(--primary)",
                boxShadow: "0 4px 20px rgba(122,66,32,0.3)",
              }}
            >
              <BrushPenIcon size={28} color="#F8F2E4" />
            </div>
            <span
              className="text-xs tracking-widest"
              style={{
                color: "var(--primary)",
                fontFamily: "var(--font-display)",
                fontWeight: 400,
                letterSpacing: "0.15em",
              }}
            >
              필사 올리기
            </span>
          </button>
        </div>
      </div>

      <div className="h-px mb-10" style={{ background: "var(--border)" }} />

      {/* Cards */}
      {transcriptions.length === 0 ? (
        <div className="py-16 text-center">
          <p
            className="mb-2"
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "1.1rem",
              color: "var(--muted-foreground)",
              fontWeight: 300,
            }}
          >
            아직 필사된 글이 없습니다
          </p>
          <p className="text-sm" style={{ color: "var(--muted-foreground)", fontWeight: 300 }}>
            마음에 닿은 문장을 첫 번째로 남겨보세요
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {transcriptions.map((item) => (
            <TranscriptionCard
              key={item.id}
              item={item}
              onDelete={() => onDelete(item.id)}
            />
          ))}
        </div>
      )}

      {/* Add modal */}
      <Dialog open={showModal} onOpenChange={(o) => { if (!o) setShowModal(false); }}>
        <DialogContent className="max-w-lg border" style={{ background: "var(--card)", borderColor: "var(--border)" }}>
          <DialogHeader>
            <DialogTitle style={{ fontFamily: "var(--font-display)", color: "var(--foreground)", fontWeight: 400 }}>
              필사 올리기
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 pt-1">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs mb-1 block" style={{ color: "var(--muted-foreground)" }}>이름 *</label>
                <Input
                  placeholder="이름"
                  value={form.author}
                  onChange={(e) => setForm({ ...form, author: e.target.value })}
                  className="border"
                  style={fieldStyle}
                />
              </div>
              <div>
                <label className="text-xs mb-1 block" style={{ color: "var(--muted-foreground)" }}>책 제목 *</label>
                <Input
                  placeholder="필사한 책의 제목"
                  value={form.bookTitle}
                  onChange={(e) => setForm({ ...form, bookTitle: e.target.value })}
                  className="border"
                  style={fieldStyle}
                />
              </div>
            </div>
            <div>
              <label className="text-xs mb-1 block" style={{ color: "var(--muted-foreground)" }}>필사 내용 *</label>
              <Textarea
                placeholder="마음에 닿은 문장을 그대로 옮겨 적어주세요..."
                value={form.text}
                onChange={(e) => setForm({ ...form, text: e.target.value })}
                className="resize-none border"
                style={{ ...fieldStyle, height: "160px", fontFamily: "var(--font-display)", lineHeight: "2", fontSize: "0.9rem" }}
              />
            </div>
            <button
              onClick={handleSubmit}
              disabled={!form.author.trim() || !form.bookTitle.trim() || !form.text.trim()}
              className="w-full py-3 text-sm flex items-center justify-center gap-2 transition-opacity disabled:opacity-40 hover:opacity-85"
              style={{ background: "var(--primary)", color: "var(--primary-foreground)", fontFamily: "var(--font-body)" }}
            >
              <BrushPenIcon size={16} color="#F8F2E4" />
              새기기
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
