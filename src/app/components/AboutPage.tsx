import eavesImg from "../../imports/sub07_01.jpg";
import hanjiLight from "../../imports/image.png";
import { ImageWithFallback } from "./figma/ImageWithFallback";

export function AboutPage() {
  return (
    <div>
      <div className="relative h-56 overflow-hidden">
        <ImageWithFallback src={eavesImg} alt="창덕궁 후원의 전통 건축 처마" className="w-full h-full object-cover" style={{ objectPosition: "center 60%" }} />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, rgba(240,232,213,0) 0%, rgba(240,232,213,0.97) 100%)" }} />
        <div className="absolute bottom-0 left-0 right-0 max-w-5xl mx-auto px-8 pb-6">
          <p className="text-xs tracking-[0.3em] uppercase mb-1" style={{ color:"var(--primary)", fontFamily:"var(--font-latin)" }}>About</p>
          <h2 style={{ fontFamily:"var(--font-display)", fontSize:"clamp(1.5rem,3vw,2rem)", fontWeight:300, color:"var(--foreground)" }}>서향각에 대하여</h2>
        </div>
      </div>

      <div className="py-14" style={{ backgroundImage:`url(${hanjiLight})`, backgroundSize:"500px", backgroundRepeat:"repeat" }}>
        <div className="max-w-3xl mx-auto px-8">

          {/* 역사적 배경 — 실제 서향각 */}
          <section className="mb-12">
            <div className="flex items-center gap-4 mb-7">
              <div className="h-px flex-1" style={{ background:"var(--border)" }} />
              <span className="text-xs tracking-[0.25em] uppercase" style={{ color:"var(--primary)", fontFamily:"var(--font-latin)" }}>Historical Origin</span>
              <div className="h-px flex-1" style={{ background:"var(--border)" }} />
            </div>

            <div className="px-5 py-5 mb-6 border-l-4" style={{ borderColor:"var(--primary)", background:"rgba(122,66,32,0.05)" }}>
              <p className="text-xs mb-2 uppercase tracking-wider" style={{ color:"var(--primary)", fontFamily:"var(--font-latin)" }}>書香閣 · Seohyanggak</p>
              <p className="leading-[2] text-sm" style={{ fontFamily:"var(--font-display)", color:"var(--foreground)", fontWeight:300 }}>
                서향각(書香閣)은 실제 창덕궁 후원 주합루(宙合樓) 영역에 위치한 전각입니다. 정조 시기에 건립되었으며, 조선 왕실의 도서관이자 학문 연구 기관이었던 규장각(주합루) 바로 옆에서 왕실의 책과 글을 보관하고 관리하던 실무적인 공간이었습니다.
              </p>
            </div>

            <p className="leading-[2] text-sm mb-4" style={{ color:"var(--foreground)", opacity:0.7, fontWeight:300 }}>
              이 아카이브는 바로 그 이름에서 아이디어를 따왔습니다. 책을 보관하고 관리하던 조선 왕실의 공간처럼, 서향각 아카이브는 편집자들이 엄선한 책과 음악, 그리고 독자들의 필사와 감상이 차곡차곡 쌓이는 디지털 전각입니다.
            </p>
            <p className="leading-[2] text-sm" style={{ color:"var(--foreground)", opacity:0.7, fontWeight:300 }}>
              책의 향기가 오래도록 머무는 공간이 되길 바랍니다.
            </p>
          </section>

          <div className="h-px mb-12" style={{ background:"var(--border)" }} />

          {/* 큐레이션 분야 */}
          <section className="mb-12">
            <h3 className="mb-6" style={{ fontFamily:"var(--font-display)", fontSize:"0.95rem", fontWeight:500, color:"var(--foreground)" }}>큐레이션 분야</h3>
            <div className="space-y-4">
              {[
                { name:"문학", desc:"소설, 시, 희곡, 에세이. 언어와 상상력이 만나는 지점." },
                { name:"인문·철학", desc:"인간과 세계에 대한 오래된 질문들. 역사, 철학, 심리, 언어학." },
                { name:"예술·대중문화", desc:"시각예술, 음악, 영화, 건축, 디자인. 감각을 확장하는 책들." },
                { name:"사회과학·미디어", desc:"사회 구조, 정치경제, 미디어 비평. 현실을 읽는 방법." },
                { name:"융합·교양", desc:"경계를 넘나드는 책들. 과학, 기술, 자연, 생태, 교양." },
              ].map(cat => (
                <div key={cat.name} className="flex gap-4 py-4 border-b" style={{ borderColor:"var(--border)" }}>
                  <div className="w-1 shrink-0 mt-1" style={{ background:"var(--primary)" }} />
                  <div>
                    <p className="mb-0.5" style={{ fontFamily:"var(--font-display)", fontSize:"0.9rem", fontWeight:500, color:"var(--foreground)" }}>{cat.name}</p>
                    <p className="text-sm" style={{ color:"var(--muted-foreground)", fontWeight:300 }}>{cat.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <div className="h-px mb-12" style={{ background:"var(--border)" }} />

          {/* 이용 안내 */}
          <section>
            <h3 className="mb-5" style={{ fontFamily:"var(--font-display)", fontSize:"0.95rem", fontWeight:500, color:"var(--foreground)" }}>이용 안내</h3>
            <div className="space-y-2.5 text-sm" style={{ color:"var(--foreground)", opacity:0.65, fontWeight:300, lineHeight:"1.9" }}>
              <p>도서와 음악은 서향각 편집자가 직접 선별하여 등록합니다.</p>
              <p>독자 여러분은 좋아요, 별점, 독서 노트를 통해 생각을 나눌 수 있습니다.</p>
              <p>편집자와 독자의 별점은 자동으로 평균 내어 통합 평점으로 표시됩니다.</p>
              <p>필사 탭에서는 누구나 책의 구절을 직접 옮겨 적어 공유할 수 있습니다.</p>
              <p>모든 기록은 서향각 서버에 저장되어 방문자 모두가 확인할 수 있습니다.</p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
