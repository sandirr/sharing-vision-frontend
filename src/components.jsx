import { Link, isRouteErrorResponse, useRouteError, useSearchParams } from "react-router";
import { ApiUnavailable } from "./api";

export function Title({ text }) {
  return <title>{`${text} · Article`}</title>;
}

const CATEGORY_COLORS = ["bg-sun", "bg-mint", "bg-coral", "bg-sky", "bg-lilac", "bg-lime"];

/** Kategori yang sama selalu mendapat warna yang sama. */
export function categoryColor(category) {
  const hash = [...category.toLowerCase()].reduce((h, char) => (h * 31 + char.codePointAt(0)) >>> 0, 0);
  return CATEGORY_COLORS[hash % CATEGORY_COLORS.length];
}

export function Empty({ color, title, text, button }) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center sm:py-16">
      <svg viewBox="0 0 48 48" className={`mb-5 size-28 fill-${color}`} aria-hidden="true">
        <path d="M5 12a4 4 0 0 1 4-4h10l5 6h15a4 4 0 0 1 4 4v19a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z" className="stroke-ink" strokeWidth="2" strokeLinejoin="round" />
        <path d="M17 24v2M31 24v2M19 32q5 4 10 0" className="fill-none stroke-ink" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <h2 className="text-2xl sm:text-3xl">{title}</h2>
      <p className="mt-2 max-w-sm text-lg text-pretty">{text}</p>
      {button && <Link to="/posts/new" className="btn mt-6 bg-draft">Tulis artikel</Link>}
    </div>
  );
}

export function Pagination({ number, numPages }) {
  const [params] = useSearchParams();
  if (numPages < 2) return null;
  const pageUrl = (page) => {
    const next = new URLSearchParams(params);
    next.set("page", page);
    return `?${next}`;
  };
  return (
    <nav aria-label="Halaman" className="mt-10 flex flex-wrap items-center justify-center gap-x-5 gap-y-4">
      {number > 1 && <Link className="btn bg-white" to={pageUrl(number - 1)} rel="prev">← Sebelumnya</Link>}
      <span className="font-bold max-sm:order-first max-sm:w-full max-sm:text-center">Halaman {number} dari {numPages}</span>
      {number < numPages && <Link className="btn bg-white" to={pageUrl(number + 1)} rel="next">Berikutnya →</Link>}
    </nav>
  );
}

/** Halaman yang jelas, bukan layar error, saat article tidak ada atau backend tidak bisa dihubungi. */
export function ErrorPage() {
  const error = useRouteError();
  if (isRouteErrorResponse(error) && error.status === 404) {
    return <Notice title="Tidak ditemukan" text="Halaman atau artikel yang kamu cari tidak ada." />;
  }
  if (error instanceof ApiUnavailable) {
    return <Notice title="Artikel belum bisa dimuat" text="Layanan article sedang tidak bisa dihubungi. Coba muat ulang halaman ini sebentar lagi." />;
  }
  throw error;
}

function Notice({ title, text }) {
  return (
    <div className="mx-auto max-w-xl rounded-3xl border-2 border-ink bg-white p-8 text-center shadow-[0_6px_0_var(--color-ink)]">
      <Title text={title} />
      <h1 className="text-3xl sm:text-4xl">{title}</h1>
      <p className="mt-3 text-lg">{text}</p>
    </div>
  );
}
