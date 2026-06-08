import heroImg from "../../imports/pexels-nui-malama-169330637-35756371.jpg";
import hanjiBg from "../../imports/image-2.png";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { BookCard } from "./BookCard";
import type { Book } from "../types";

interface HomePageProps {
  books: Book[];
  onLike: (id: string) => void;
  onClickBook: (book: Book) => void;
  onNavigate: (page: string) => void;
  isEditor: boolean;
  onEditBook: (book: Book) => void;
  onDeleteBook: (id: string) => void;
}

export function HomePage({ books, onLike, onClickBook, onNavigate, isEditor, onEditBook, onDeleteBook }: HomePageProps) {
  const featured = books.slice(0, 4);

  return (
    <div>
      {/* Hero */}
      <section className="relative h-[82vh] min-h-[520px] flex items-end overflow-hidden">
        <div className="absolute inset-0">
          <ImageWithFallback
            src={heroImg}
            alt="서향각"
            className="w-full h-full object-cover"
            style={{ objectPosition: "center 30%" }}
          />
          <div
            className="absolute inset-0"
            style={{
              background: "linear-gradient(to bottom, rgba(240,232,213,0.05) 0%, rgba(240,232,213,0.3) 50%, rgba(240,232,213,0.97) 100%)",
            }}
          />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-8 pb-16 w-full">
          <p
            className="mb-2 tracking-[0.3em] uppercase text-xs"
            style={{ color: "var(--primary)", fontFamily: "var(--font-latin)" }}
          >
            Seohyanggak
          </p>
          <h1
            className="mb-3 leading-tight"
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(2rem, 5vw, 3.2rem)",
              fontWeight: 300,
              color: "var(--foreground)",
              letterSpacing: "-0.01em",
            }}
          >
            서향각
          </h1>
          <p
            className="mb-6 leading-relaxed max-w-md"
            style={{ color: "var(--foreground)", opacity: 0.65, fontSize: "0.9rem", fontFamily: "var(--font-body)", fontWeight: 300 }}
          >
            책의 향기가 머무는 공간.
            <br />편집자들이 엄선한 도서와 독자들의 생각이 모이는 큐레이션 아카이브입니다.
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => onNavigate("archive")}
              className="px-6 py-2.5 text-sm tracking-wider transition-all hover:opacity-85"
              style={{ background: "var(--primary)", color: "var(--primary-foreground)", fontFamily: "var(--font-body)", fontWeight: 300 }}
            >
              아카이브 보기
            </button>
            <button
              onClick={() => onNavigate("about")}
              className="px-6 py-2.5 text-sm tracking-wider border transition-all hover:border-primary/60"
              style={{ background: "transparent", color: "var(--foreground)", borderColor: "var(--border)", fontFamily: "var(--font-body)", fontWeight: 300 }}
            >
              소개
            </button>
          </div>
        </div>
      </section>

      {/* Featured books section with hanji texture */}
      <div
        className="py-14"
        style={{
          backgroundImage: `url(${hanjiBg})`,
          backgroundSize: "500px",
          backgroundRepeat: "repeat",
        }}
      >
        <div className="max-w-5xl mx-auto px-8">
          <div className="flex items-center gap-6 mb-10">
            <div className="h-px flex-1" style={{ background: "var(--border)" }} />
            <span
              className="text-xs tracking-[0.25em] uppercase"
              style={{ color: "var(--primary)", fontFamily: "var(--font-latin)" }}
            >
              Recent Curation
            </span>
            <div className="h-px flex-1" style={{ background: "var(--border)" }} />
          </div>

          {books.length === 0 ? (
            <div className="py-16 text-center">
              <p
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "1rem",
                  color: "var(--muted-foreground)",
                  fontWeight: 300,
                }}
              >
                아직 등록된 도서가 없습니다
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
                {featured.map((book) => (
                  <BookCard
                    key={book.id}
                    book={book}
                    onLike={onLike}
                    onClick={onClickBook}
                    isEditor={isEditor}
                    onEdit={onEditBook}
                    onDelete={onDeleteBook}
                  />
                ))}
              </div>
              {books.length > 4 && (
                <div className="text-center">
                  <button
                    onClick={() => onNavigate("archive")}
                    className="px-8 py-2.5 text-sm border transition-all hover:border-primary hover:text-primary"
                    style={{
                      borderColor: "var(--border)",
                      color: "var(--muted-foreground)",
                      fontFamily: "var(--font-body)",
                      fontWeight: 300,
                      letterSpacing: "0.08em",
                    }}
                  >
                    전체 아카이브 →
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
