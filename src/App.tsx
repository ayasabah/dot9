import {  useEffect, useRef, useState } from "react";
import type { FormEvent} from "react";

import BookDetails from "./bookDetails";
import type { Book } from "./bookDetails";
import "./App.css";import axios from "axios";

const API = "https://www.dbooks.org/api";
type ApiResponse = { status?: string; books?: Book[] };

function SearchIcon() {
  return <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" strokeLinecap="round" /></svg>;
}

function BookCard({ book, onSelect }: { book: Book; onSelect: (book: Book) => void }) {
  return (
    <button onClick={() => onSelect(book)} className="min-w-0 overflow-hidden rounded-md border border-gray-200 bg-white text-left shadow-sm hover:shadow-md">
      <img src={book.image} alt={book.title} loading="lazy" className="aspect-[3/4] w-full bg-gray-100 object-cover" onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} />
      <div className="p-2">
        <h2 className="line-clamp-2 text-[13px] font-medium leading-5 text-gray-900">{book.title}</h2>
        <p className="mt-1 truncate text-[11px] text-gray-500">{book.authors || "Unknown author"}</p>
      </div>
    </button>
  );
}

export default function App() {
  const [books, setBooks] = useState<Book[]>([]);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [query, setQuery] = useState("");
  const [activeQuery, setActiveQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const requestId = useRef(0);

  const loadBooks = async (term = "") => {
    const request = ++requestId.current;
    setLoading(true);
    setError("");
    try {
      const path = term ? `/search/${encodeURIComponent(term)}` : "/recent";
      const response = await axios.get<ApiResponse>(`${API}${path}`);
      const data = response.data;
      if (data.status === "error") throw new Error("No results available right now.");
      if (request === requestId.current) setBooks(data.books || []);
    } catch (e) {
      if (request === requestId.current) {
        setError(e instanceof Error ? e.message : "Something went wrong.");
        setBooks([]);
      }
    } finally {
      if (request === requestId.current) setLoading(false);
    }
  };

  useEffect(() => {
    loadBooks();
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, []);

  const updateSearch = (value: string) => {
    setQuery(value);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const term = value.trim();
      setActiveQuery(term);
      loadBooks(term);
    }, 350);
  };

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    if (timer.current) clearTimeout(timer.current);
    const term = query.trim();
    setActiveQuery(term);
    loadBooks(term);
  };



  if (selectedBook) return <BookDetails book={selectedBook} onBack={() => setSelectedBook(null)} />;

  return (
    <div className="min-h-screen bg-white text-gray-900">
      <header className="sticky top-0 z-10 bg-[#101a38] text-white">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-4 px-4">
          <h1 className="text-base font-medium">Recent Books</h1>
          <button onClick={() => setSearchOpen(!searchOpen)} aria-label="Open search" className="ml-auto p-2"><SearchIcon /></button>
        </div>
        {searchOpen && (
          <form onSubmit={submitSearch} className="mx-auto flex max-w-5xl items-center gap-2 px-4 pb-3">
            <input autoFocus value={query} onChange={(e) => updateSearch(e.target.value)} placeholder="Search books..." className="h-9 min-w-0 flex-1 rounded bg-white px-3 text-sm text-gray-900 outline-none" />
            <button type="submit" className="text-sm font-medium text-white">Search</button>
          </form>
        )}
      </header>
      <main className="mx-auto max-w-5xl px-4 py-4">
        {activeQuery && <h2 className="mb-3 text-sm font-semibold">Search results: {activeQuery}</h2>}
        {loading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">{Array.from({ length: 8 }).map((_, i) => <div key={i} className="overflow-hidden rounded-md border border-gray-100 p-2"><div className="aspect-[3/4] animate-pulse bg-gray-100" /><div className="mt-2 h-3 animate-pulse bg-gray-100" /><div className="mt-2 h-3 w-2/3 animate-pulse bg-gray-100" /></div>)}</div>
        ) : error ? (
          <div className="py-12 text-center text-sm text-gray-600">{error}<div><button onClick={() => loadBooks(activeQuery)} className="mt-3 text-blue-700">Try again</button></div></div>
        ) : books.length ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">{books.map((book) => <BookCard key={book.id} book={book} onSelect={setSelectedBook} />)}</div>
        ) : (
          <div className="py-12 text-center text-sm text-gray-500">No books found. Try another search.</div>
        )}
      </main>
    </div>
  );
}
