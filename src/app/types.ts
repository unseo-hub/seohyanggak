export interface Comment {
  id: string;
  author: string;
  text: string;
  rating: number; // 0 = no rating
  date: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  category: string;
  description: string;
  coverUrl: string;
  curator: string;
  curatorNote: string;
  rating: number; // editor's 1–5 stars
  keywords: string[];
  moodImages: string[];
  likes: number;
  likedByMe: boolean;
  comments: Comment[];
  addedAt: string;
}

export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  year: string;
  category: string;
  coverUrl: string;
  youtubeUrl: string;
  curator: string;
  curatorNote: string;
  addedAt: string;
}

export interface Transcription {
  id: string;
  author: string;
  bookTitle: string;
  text: string;
  addedAt: string;
}

// Derived helpers
export function getAverageRating(book: Book): number {
  const all: number[] = [];
  if (book.rating > 0) all.push(book.rating);
  book.comments.forEach(c => { if (c.rating > 0) all.push(c.rating); });
  if (all.length === 0) return 0;
  return all.reduce((s, r) => s + r, 0) / all.length;
}

export function getPopularityScore(book: Book): number {
  return book.likes * 2 + book.comments.length * 1.5 + getAverageRating(book) * 4;
}
