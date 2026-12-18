import { useLoaderData } from "react-router";
import * as api from "../api";
import { Empty, Pagination, Title, categoryColor } from "../components";

const ROTATIONS = ["rotate-0", "rotate-90", "-rotate-45"];

export async function loader({ request }) {
  const page = new URL(request.url).searchParams.get("page");
  return api.listPage("publish", 5, page, await api.count("publish"));
}

/** Tampilan blog untuk article yang sudah terbit. */
export default function Preview() {
  const page = useLoaderData();
  return (
    <>
      <Title text="Preview" />
      <h1 className="mb-6 text-4xl sm:text-5xl">Preview</h1>

      <div className="space-y-8">
        {page.articles.map((post, i) => (
          <article key={post.id} className="overflow-hidden rounded-3xl border-2 border-ink bg-white shadow-[0_6px_0_var(--color-ink)] md:grid md:grid-cols-[2fr_3fr]">
            <header className={`relative isolate overflow-hidden border-ink p-6 pb-10 max-md:border-b-2 sm:p-8 md:border-r-2 md:pb-28 ${categoryColor(post.category)}`}>
              <svg viewBox="0 0 100 100" aria-hidden="true" className={`absolute -right-8 -bottom-10 -z-10 size-40 opacity-60 md:size-52 ${ROTATIONS[i % ROTATIONS.length]}`}>
                <circle cx="58" cy="58" r="34" className="fill-white" />
                <path d="M8 34l10-10 10 10 10-10 10 10 10-10" className="fill-none stroke-ink max-md:hidden" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <p className="chip bg-white">{post.category}</p>
              <h2 className="mt-4 text-2xl leading-tight wrap-anywhere sm:text-3xl">{post.title}</h2>
            </header>
            <div className="space-y-4 p-6 text-lg leading-relaxed wrap-anywhere sm:p-8">
              {/* Baris kosong memisahkan paragraf, baris baru biasa tetap menjadi baris baru. */}
              {post.content.split(/(?:\r?\n){2,}/).map((paragraph, j) => (
                <p key={j} className="whitespace-pre-line">{paragraph}</p>
              ))}
            </div>
          </article>
        ))}
        {page.articles.length === 0 && (
          <div className="rounded-3xl border-2 border-ink bg-white shadow-[0_6px_0_var(--color-ink)]">
            <Empty color="publish" title="Belum ada yang bisa dibaca" text="Terbitkan artikel pertamamu, lalu lihat hasilnya di sini." button />
          </div>
        )}
      </div>
      <Pagination {...page} />
    </>
  );
}
