import { useState, useEffect, useRef } from "react";
import { Plus, Music, X, ExternalLink } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import type { Track } from "../types";

const CATEGORIES = ["전체", "문학", "인문·철학", "예술·대중문화", "사회과학·미디어", "융합·교양"];

function MinhwaPattern({ offset }: { offset: number }) {
  return (
    <svg
      aria-hidden="true"
      style={{
        position: "absolute", inset: 0, width: "100%", height: "130%",
        transform: `translateY(${offset * 0.35}px)`,
        transition: "transform 0.1s linear",
        opacity: 0.06, pointerEvents: "none",
      }}
      viewBox="0 0 800 900" preserveAspectRatio="xMidYMid slice"
    >
      {[[100,120],[300,80],[550,150],[720,60],[200,320],[450,280],[680,340],[80,500],[350,480],[600,520],[150,700],[420,660],[700,720],[250,850],[580,800]].map(([cx,cy],i) => (
        <g key={i} transform={`translate(${cx},${cy})`}>
          {Array.from({length:12}).map((_,p) => <ellipse key={p} rx="18" ry="6" transform={`rotate(${p*30})`} fill="#7A4220" />)}
          <circle r="8" fill="#3D5C35" /><circle r="3" fill="#7A4220" />
        </g>
      ))}
      {[[180,200],[500,160],[350,390],[650,250]].map(([cx,cy],i) => (
        <g key={`c${i}`} transform={`translate(${cx},${cy})`}>
          <path d="M0,0 Q20,-30 40,0 Q60,-25 80,0 Q60,25 40,0 Q20,30 0,0Z" fill="none" stroke="#7A4220" strokeWidth="2"/>
        </g>
      ))}
    </svg>
  );
}

function VinylRecord({ isPlaying, coverUrl }: { isPlaying: boolean; coverUrl?: string }) {
  return (
    <div className="relative select-none" style={{ width: 220, height: 220 }}>
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background: "radial-gradient(circle at 50% 50%, #1a1006 60%, #2a1e10 80%, #1a1006 100%)",
          boxShadow: "0 8px 32px rgba(42,26,8,0.35), inset 0 0 0 1px rgba(255,240,200,0.04)",
          animation: isPlaying ? "vinyl-spin 4s linear infinite" : "none",
        }}
      >
        {[30,50,70,90,110].map(r => (
          <div key={r} className="absolute rounded-full" style={{ width:r*2, height:r*2, top:"50%", left:"50%", transform:"translate(-50%,-50%)", border:"1px solid rgba(255,240,200,0.04)" }} />
        ))}
        <div
          className="absolute rounded-full overflow-hidden flex items-center justify-center"
          style={{ width:72, height:72, top:"50%", left:"50%", transform:"translate(-50%,-50%)", background: coverUrl ? "transparent" : "radial-gradient(circle, #8B4513 0%, #5C2E0A 100%)" }}
        >
          {coverUrl ? <img src={coverUrl} alt="cover" className="w-full h-full object-cover" /> : <Music size={20} color="rgba(240,232,213,0.5)" />}
        </div>
        <div className="absolute rounded-full" style={{ width:8, height:8, top:"50%", left:"50%", transform:"translate(-50%,-50%)", background:"#F0E8D5" }} />
      </div>
      {/* Tonearm */}
      <div className="absolute" style={{ width:3, height:95, right:-18, top:-8, transformOrigin:"top center", transform: isPlaying ? "rotate(22deg)" : "rotate(5deg)", transition:"transform 0.8s ease" }}>
        <div style={{ width:"100%", height:"100%", background:"linear-gradient(to bottom, #C4A86A, #8B7240)", borderRadius:"2px" }} />
        <div className="absolute" style={{ width:8, height:8, bottom:0, left:"50%", transform:"translateX(-50%)", background:"#C4A86A", borderRadius:"50%" }} />
      </div>
    </div>
  );
}

function AddTrackModal({ open, onClose, onAdd }: {
  open: boolean; onClose: () => void;
  onAdd: (t: Omit<Track, "id" | "addedAt">) => void;
}) {
  const [form, setForm] = useState({ title:"", artist:"", album:"", year:"", category:"문학", coverUrl:"", youtubeUrl:"", curator:"", curatorNote:"" });
  const handleSubmit = () => {
    if (!form.title.trim() || !form.artist.trim()) return;
    onAdd(form);
    setForm({ title:"", artist:"", album:"", year:"", category:"문학", coverUrl:"", youtubeUrl:"", curator:"", curatorNote:"" });
    onClose();
  };
  const fs = { background:"var(--input-background)", borderColor:"var(--border)", color:"var(--foreground)" };
  return (
    <Dialog open={open} onOpenChange={o => { if (!o) onClose(); }}>
      <DialogContent className="max-w-md border" style={{ background:"var(--card)", borderColor:"var(--border)" }}>
        <DialogHeader>
          <DialogTitle style={{ fontFamily:"var(--font-display)", color:"var(--foreground)", fontWeight:400 }}>음악 추가</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 pt-1">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-xs mb-1 block" style={{ color:"var(--muted-foreground)" }}>곡명 *</label><Input placeholder="곡명" value={form.title} onChange={e => setForm({...form,title:e.target.value})} className="border" style={fs}/></div>
            <div><label className="text-xs mb-1 block" style={{ color:"var(--muted-foreground)" }}>아티스트 *</label><Input placeholder="아티스트" value={form.artist} onChange={e => setForm({...form,artist:e.target.value})} className="border" style={fs}/></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-xs mb-1 block" style={{ color:"var(--muted-foreground)" }}>앨범</label><Input placeholder="앨범명" value={form.album} onChange={e => setForm({...form,album:e.target.value})} className="border" style={fs}/></div>
            <div><label className="text-xs mb-1 block" style={{ color:"var(--muted-foreground)" }}>연도</label><Input placeholder="2024" value={form.year} onChange={e => setForm({...form,year:e.target.value})} className="border" style={fs}/></div>
          </div>
          <div>
            <label className="text-xs mb-1 block" style={{ color:"var(--muted-foreground)" }}>카테고리</label>
            <select value={form.category} onChange={e => setForm({...form,category:e.target.value})} className="w-full h-10 px-3 text-sm border focus:outline-none" style={fs}>
              {CATEGORIES.filter(c=>c!=="전체").map(c => <option key={c} value={c} style={{background:"var(--card)"}}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs mb-1 block" style={{ color:"var(--muted-foreground)" }}>
              YouTube 링크 <span style={{ color:"var(--primary)" }}>(LP와 함께 연결됩니다)</span>
            </label>
            <Input placeholder="https://youtube.com/watch?v=..." value={form.youtubeUrl} onChange={e => setForm({...form,youtubeUrl:e.target.value})} className="border text-sm" style={fs}/>
          </div>
          <div><label className="text-xs mb-1 block" style={{ color:"var(--muted-foreground)" }}>앨범 커버 URL (선택)</label><Input placeholder="https://..." value={form.coverUrl} onChange={e => setForm({...form,coverUrl:e.target.value})} className="border" style={fs}/></div>
          <div className="h-px" style={{ background:"var(--border)" }} />
          <div><label className="text-xs mb-1 block" style={{ color:"var(--muted-foreground)" }}>편집자 이름</label><Input placeholder="편집자 이름" value={form.curator} onChange={e => setForm({...form,curator:e.target.value})} className="border" style={fs}/></div>
          <div><label className="text-xs mb-1 block" style={{ color:"var(--muted-foreground)" }}>추천사</label><Textarea placeholder="이 음악을 선택한 이유를 적어주세요" value={form.curatorNote} onChange={e => setForm({...form,curatorNote:e.target.value})} className="resize-none h-14 text-sm border" style={fs}/></div>
          <button onClick={handleSubmit} disabled={!form.title.trim()||!form.artist.trim()} className="w-full py-2.5 text-sm disabled:opacity-40 hover:opacity-85 transition-opacity" style={{ background:"var(--primary)", color:"var(--primary-foreground)", fontFamily:"var(--font-body)" }}>
            음악 추가하기
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

interface PlaylistPageProps {
  tracks: Track[];
  isEditor: boolean;
  onAddTrack: (t: Omit<Track, "id" | "addedAt">) => void;
  onDeleteTrack: (id: string) => void;
}

export function PlaylistPage({ tracks, isEditor, onAddTrack, onDeleteTrack }: PlaylistPageProps) {
  const [activeCategory, setActiveCategory] = useState("전체");
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const handler = () => setScrollY(el.scrollTop);
    el.addEventListener("scroll", handler, { passive: true });
    return () => el.removeEventListener("scroll", handler);
  }, []);

  const filtered = tracks.filter(t => activeCategory === "전체" || t.category === activeCategory);
  const playingTrack = tracks.find(t => t.id === playingId) ?? filtered[0] ?? null;

  const progress = Math.min(scrollY / 600, 1);
  const bgColor = `hsl(${33 + progress * 8}, ${30 + progress * 10}%, ${88 - progress * 6}%)`;

  const handleOpenYoutube = (url: string) => {
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div ref={containerRef} className="overflow-y-auto" style={{ height: "calc(100vh - 56px)" }}>
      {/* Hero LP section */}
      <section
        className="relative overflow-hidden"
        style={{ background: bgColor, transition: "background 0.3s ease", minHeight: "60vh", display: "flex", alignItems: "center" }}
      >
        <MinhwaPattern offset={scrollY} />
        <div className="relative z-10 max-w-5xl mx-auto px-8 py-16 w-full">
          <div className="flex flex-col md:flex-row items-center gap-12">
            <div className="shrink-0 relative">
              <VinylRecord isPlaying={!!playingId} coverUrl={playingTrack?.coverUrl} />
            </div>

            <div className="flex-1 text-center md:text-left">
              <p className="text-xs tracking-[0.3em] uppercase mb-3" style={{ color:"var(--primary)", fontFamily:"var(--font-latin)" }}>
                {playingId ? "Now Playing" : "Playlist"}
              </p>
              {playingTrack ? (
                <>
                  <h2 className="mb-1 leading-tight" style={{ fontFamily:"var(--font-display)", fontSize:"clamp(1.4rem,3vw,2rem)", fontWeight:400, color:"var(--foreground)" }}>
                    {playingTrack.title}
                  </h2>
                  <p className="text-base mb-0.5" style={{ color:"var(--muted-foreground)", fontWeight:300 }}>{playingTrack.artist}</p>
                  {playingTrack.album && <p className="text-sm mb-3" style={{ color:"var(--muted-foreground)", fontWeight:300 }}>{playingTrack.album}{playingTrack.year ? ` · ${playingTrack.year}` : ""}</p>}
                  {playingTrack.curatorNote && (
                    <p className="text-sm italic leading-relaxed max-w-sm mb-5" style={{ color:"var(--foreground)", opacity:0.6, fontFamily:"var(--font-display)" }}>
                      "{playingTrack.curatorNote}"
                    </p>
                  )}
                  <div className="flex gap-3 flex-wrap justify-center md:justify-start">
                    <button
                      onClick={() => setPlayingId(playingId ? null : (playingTrack?.id ?? null))}
                      className="px-6 py-2 text-sm border transition-all"
                      style={{
                        background: playingId ? "var(--primary)" : "transparent",
                        color: playingId ? "var(--primary-foreground)" : "var(--foreground)",
                        borderColor: "var(--primary)",
                        fontFamily: "var(--font-body)", fontWeight: 300,
                      }}
                    >
                      {playingId ? "■  정지" : "▶  재생"}
                    </button>
                    {playingTrack.youtubeUrl && (
                      <button
                        onClick={() => handleOpenYoutube(playingTrack.youtubeUrl)}
                        className="flex items-center gap-2 px-5 py-2 text-sm border transition-all hover:opacity-80"
                        style={{
                          background: "#FF0000",
                          color: "#fff",
                          borderColor: "#FF0000",
                          fontFamily: "var(--font-body)", fontWeight: 300,
                        }}
                      >
                        <svg width="14" height="10" viewBox="0 0 24 17" fill="white"><path d="M23.5 2.7a3 3 0 0 0-2.1-2.1C19.5 0 12 0 12 0S4.5 0 2.6.6A3 3 0 0 0 .5 2.7C0 4.6 0 8.5 0 8.5s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1C4.5 17 12 17 12 17s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8z"/><polygon points="9.6,12.1 15.8,8.5 9.6,4.9" fill="#FF0000"/></svg>
                        YouTube에서 듣기
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <p style={{ color:"var(--muted-foreground)", fontWeight:300 }}>트랙을 선택하면 LP가 돌아갑니다</p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Track list */}
      <div className="max-w-5xl mx-auto px-8 py-12">
        <div className="flex items-end justify-between mb-7">
          <div>
            <p className="text-xs tracking-[0.3em] uppercase mb-1" style={{ color:"var(--primary)", fontFamily:"var(--font-latin)" }}>Tracks</p>
            <h2 style={{ fontFamily:"var(--font-display)", fontSize:"1.4rem", fontWeight:300, color:"var(--foreground)" }}>플레이리스트</h2>
          </div>
          {isEditor && (
            <button onClick={() => setShowAddModal(true)} className="flex items-center gap-2 px-4 py-2 text-sm hover:opacity-80 transition-opacity" style={{ background:"var(--primary)", color:"var(--primary-foreground)", fontFamily:"var(--font-body)" }}>
              <Plus size={13} />음악 추가
            </button>
          )}
        </div>

        <div className="flex gap-2 flex-wrap mb-6">
          {CATEGORIES.map(cat => (
            <button key={cat} onClick={() => setActiveCategory(cat)} className="px-3 py-1.5 text-sm border transition-all"
              style={{ background: activeCategory===cat ? "var(--primary)" : "transparent", color: activeCategory===cat ? "var(--primary-foreground)" : "var(--muted-foreground)", borderColor: activeCategory===cat ? "var(--primary)" : "var(--border)", fontFamily:"var(--font-body)", fontWeight:300 }}>
              {cat}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="py-20 text-center">
            <Music size={30} className="mx-auto mb-3 opacity-20" style={{ color:"var(--foreground)" }} />
            <p className="text-sm" style={{ color:"var(--muted-foreground)" }}>{isEditor ? "첫 번째 음악을 추가해보세요" : "아직 추가된 음악이 없습니다"}</p>
          </div>
        ) : (
          <div className="space-y-0">
            {filtered.map((track, idx) => (
              <div
                key={track.id}
                className="group flex items-center gap-4 py-4 border-b cursor-pointer transition-all"
                style={{ borderColor:"var(--border)", background: playingId===track.id ? "rgba(122,66,32,0.06)" : "transparent" }}
                onClick={() => setPlayingId(playingId===track.id ? null : track.id)}
              >
                <div className="w-6 text-center shrink-0 text-sm" style={{ color: playingId===track.id ? "var(--primary)" : "var(--muted-foreground)", fontFamily:"var(--font-latin)" }}>
                  {playingId===track.id ? <span style={{ animation:"pulse 1s ease-in-out infinite" }}>♪</span> : String(idx+1).padStart(2,"0")}
                </div>
                {track.coverUrl ? (
                  <div className="w-10 h-10 shrink-0 overflow-hidden"><img src={track.coverUrl} alt={track.title} className="w-full h-full object-cover" /></div>
                ) : (
                  <div className="w-10 h-10 shrink-0 flex items-center justify-center" style={{ background:"var(--muted)" }}><Music size={14} style={{ color:"var(--muted-foreground)" }} /></div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="truncate" style={{ fontSize:"0.9rem", fontWeight:400, color: playingId===track.id ? "var(--primary)" : "var(--foreground)", fontFamily:"var(--font-body)" }}>{track.title}</p>
                  <p className="text-xs truncate" style={{ color:"var(--muted-foreground)" }}>{track.artist}{track.album ? ` · ${track.album}` : ""}</p>
                </div>
                <span className="hidden sm:block text-xs shrink-0" style={{ color:"var(--muted-foreground)", fontWeight:300 }}>{track.category}</span>
                {track.youtubeUrl && (
                  <button
                    onClick={e => { e.stopPropagation(); handleOpenYoutube(track.youtubeUrl); }}
                    className="shrink-0 flex items-center gap-1 text-xs opacity-0 group-hover:opacity-100 transition-opacity px-2 py-1"
                    style={{ color:"#FF4444", border:"1px solid rgba(255,68,68,0.3)" }}
                  >
                    <ExternalLink size={10} />YT
                  </button>
                )}
                {track.year && <span className="hidden sm:block text-xs shrink-0 w-10 text-right" style={{ color:"var(--muted-foreground)" }}>{track.year}</span>}
                {isEditor && (
                  <button onClick={e => { e.stopPropagation(); onDeleteTrack(track.id); }} className="opacity-0 group-hover:opacity-100 transition-opacity ml-1" style={{ color:"var(--destructive)" }}>
                    <X size={13} />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <AddTrackModal open={showAddModal} onClose={() => setShowAddModal(false)} onAdd={onAddTrack} />

      <style>{`
        @keyframes vinyl-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.2; } }
      `}</style>
    </div>
  );
}
