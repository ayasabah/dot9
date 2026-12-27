import { useEffect, useState } from "react";
import axios from "axios";
import { MdDateRange } from "react-icons/md";
import { IoBookSharp } from "react-icons/io5";
import { RiPagesLine } from "react-icons/ri";
import { IoArrowBack } from "react-icons/io5";

export type Book = {
  id: string;
  title: string;
  subtitle?: string;
  authors?: string;
  image: string;
  url?: string;
};

type BookData = Book & {
  status?: string;
  description?: string;
  publisher?: string;
  pages?: string;
  year?: string;
  download?: string;
  isbn?: string;
  genre?: string;
  published?: string;
};

export default function BookDetails({ book, onBack }: { book: Book; onBack: () => void }) {
  const [details, setDetails] = useState<BookData | null>(null);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    let cancelled = false;

    axios.get<BookData>(`https://www.dbooks.org/api/book/${encodeURIComponent(book.id)}`)
      .then((response) => {
        if (!cancelled) setDetails(response.data);
      })
      .catch(() => {
        if (!cancelled) setDetails(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [book.id]);

  const current = details || book;
  const description = details?.description || "No description available.";
  const shownDescription = expanded || description.length <= 280 ? description : `${description.slice(0, 280).trim()}...`;

  return (
    <div className="min-h-screen bg-white text-gray-900">
      <header className="bg-[#101a38] text-white">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-4 px-4">
          <button onClick={onBack} aria-label="Back" className="text-2xl leading-none"><IoArrowBack />
</button>
          <h1 className="text-base font-medium">Book Details</h1>
          <span className="ml-auto">⋮</span>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-4">
        <section className="flex gap-4 sm:gap-5">
          <img src={current.image} alt={current.title} className="h-44 w-28 shrink-0 rounded-md bg-gray-100 object-cover sm:h-52 sm:w-36" />
          <div className="min-w-0 pt-2">
            <h2 className="text-lg font-semibold leading-6">{current.title}</h2>
            {current.subtitle && <p className="mt-1 text-sm text-gray-600">{current.subtitle}</p>}
            <p className="mt-3 text-sm text-blue-800">{current.authors || "Unknown author"}</p>
            <div className="mt-3 flex flex-wrap gap-2 text-xs text-gray-600">{details?.year && <span> <MdDateRange />
 {details.year}</span>}{details?.pages && <span> <RiPagesLine />
 {details.pages} pages</span>}</div>
            {details?.genre && <span className="mt-3 inline-block rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-700">Genre: {details.genre}</span>}
          </div>
        </section>
        <section className="mt-5">
          <h3 className="text-sm font-semibold">Description</h3>
          <p className="mt-2 text-[13px] leading-6 text-gray-800">{loading ? "Loading description..." : shownDescription}</p>
          {!loading && description.length > 280 && <button onClick={() => setExpanded(!expanded)} className="mt-1 text-xs text-blue-800">{expanded ? "Read less" : "Read more"}</button>}
        </section>
        <dl className="mt-5 space-y-0 border-t border-gray-200 pt-2 text-[13px]">
          {details?.publisher && <div className="flex gap-4 py-3"><dt className="w-1/2">Publisher</dt><dd>{details.publisher}</dd></div>}
          {details?.published && <div className="flex gap-4 py-3"><dt className="w-1/2">Published Date</dt><dd>{details.published}</dd></div>}
          {details?.year && !details?.published && <div className="flex gap-4 py-3"><dt className="w-1/2">Published Year</dt><dd>{details.year}</dd></div>}
          {details?.isbn && <div className="flex gap-4 py-3"><dt className="w-1/2">ISBN</dt><dd>{details.isbn}</dd></div>}
        </dl>
        <a href={details?.download || current.url || `https://www.dbooks.org/book/${book.id}`} target="_blank" rel="noreferrer" className="mt-5 flex h-11 items-center justify-center gap-2 rounded-md bg-[#172448] text-sm font-medium text-white hover:bg-[#263963]"> <IoBookSharp />
 View Book</a>
      </main>
    </div>
  );
}
