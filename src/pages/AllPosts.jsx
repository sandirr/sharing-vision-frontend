import { Form, Link, redirect, useLoaderData } from "react-router";
import * as api from "../api";
import { Empty, Pagination, Title, categoryColor } from "../components";
import { flash } from "../Layout";

const TABS = { publish: "Published", draft: "Drafts", thrash: "Trashed" };
const EMPTY = {
  publish: { title: "Belum ada artikel yang terbit", text: "Artikel yang kamu publish akan muncul di sini dan di Preview.", button: true },
  draft: { title: "Belum ada draft", text: "Belum yakin dengan tulisanmu? Simpan dulu sebagai draft.", button: true },
  thrash: { title: "Bersih, tidak ada sampah", text: "Artikel yang dibuang akan menunggu di sini." },
};

export async function loader({ request }) {
  const params = new URL(request.url).searchParams;
  const status = Object.hasOwn(TABS, params.get("status")) ? params.get("status") : "publish";
  const statuses = Object.keys(TABS);
  const totals = await Promise.all(statuses.map(api.count));
  const counts = Object.fromEntries(statuses.map((s, i) => [s, totals[i]]));
  return { status, counts, page: await api.listPage(status, 10, params.get("page"), counts[status]) };
}

/** Ikon thrash hanya memindahkan article ke Trashed. */
export async function thrashAction({ params }) {
  const article = await api.getArticle(params.id);
  try {
    await api.updateArticle(params.id, { ...article, status: "thrash" });
    flash(`“${article.title}” dipindahkan ke Trashed.`);
  } catch (error) {
    if (!(error instanceof api.InvalidArticle)) throw error;
    // Bisa terjadi pada data yang dimasukkan langsung ke database.
    flash(`“${article.title}” belum memenuhi validasi. Perbaiki dulu lewat Edit.`, "error");
  }
  return redirect(`/?status=${article.status}`);
}

export default function AllPosts() {
  const { status: active, counts, page } = useLoaderData();
  return (
    <>
      <Title text="All Posts" />
      <h1 className="mb-6 text-4xl sm:text-5xl">All Posts</h1>

      {/* Tab dan isinya dibuat seperti map arsip: tab aktif menyatu dengan map di bawahnya. */}
      <div className="flex items-end gap-1.5 px-3 sm:gap-2 sm:px-6">
        {Object.entries(TABS).map(([status, label]) => (
          <Link
            key={status}
            to={`?status=${status}`}
            aria-current={status === active ? "page" : undefined}
            className={`flex items-center justify-center gap-1 rounded-t-2xl border-2 border-b-0 border-ink px-1.5 font-display text-[15px] font-medium max-sm:grow sm:gap-2 sm:px-6 sm:text-lg bg-${status} ${
              status === active ? "relative -mb-0.5 pt-3 pb-3.5" : "py-2 transition-[padding] hover:pb-3 motion-reduce:transition-none"
            }`}
          >
            {label}
            <span className="min-w-6 rounded-full bg-white px-1.5 text-center text-sm leading-6">{counts[status]}</span>
          </Link>
        ))}
      </div>

      <div className={`rounded-3xl border-2 border-ink p-2.5 shadow-[0_6px_0_var(--color-ink)] sm:p-4 bg-${active}`}>
        <div className="rounded-2xl border-2 border-ink bg-white">
          {page.articles.length ? <PostTable posts={page.articles} /> : <Empty color={active} {...EMPTY[active]} />}
        </div>
      </div>
      <Pagination {...page} />
    </>
  );
}

function PostTable({ posts }) {
  return (
    // Di ponsel tiap baris menjadi kartu. Atribut role menjaga maknanya tetap tabel bagi pembaca layar.
    <table role="table" className="w-full text-left max-sm:block">
      <thead role="rowgroup" className="font-display max-sm:sr-only">
        <tr role="row" className="border-b-2 border-ink">
          <th role="columnheader" className="px-6 py-3 font-medium">Title</th>
          <th role="columnheader" className="px-3 py-3 font-medium">Category</th>
          <th role="columnheader" className="px-6 py-3 font-medium">Action</th>
        </tr>
      </thead>
      <tbody role="rowgroup" className="divide-y-2 divide-ink/10 max-sm:block">
        {posts.map((post) => (
          <tr key={post.id} role="row" className="max-sm:grid max-sm:grid-cols-[1fr_auto] max-sm:gap-x-3 max-sm:gap-y-2 max-sm:p-4">
            <td role="cell" className="text-lg leading-snug font-bold wrap-anywhere sm:px-6 sm:py-4">{post.title}</td>
            <td role="cell" className="max-sm:col-start-1 sm:max-w-56 sm:min-w-32 sm:px-3 sm:py-4">
              <span className={`chip ${categoryColor(post.category)}`}>{post.category}</span>
            </td>
            <td role="cell" className="whitespace-nowrap max-sm:col-start-2 max-sm:row-span-2 max-sm:row-start-1 max-sm:self-center sm:px-6 sm:py-4">
              <Link className="icon-btn hover:bg-draft motion-safe:hover:[&_svg]:animate-wiggle" to={`/posts/${post.id}/edit`} title="Edit" aria-label={`Edit ${post.title}`}>
                <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4zM13 7l4 4" /></svg>
              </Link>
              <Form method="post" action={`/posts/${post.id}/thrash`} className="ml-1 inline-block">
                {post.status === "thrash" ? (
                  <button className="icon-btn" disabled title="Sudah ada di Trashed" aria-label={`${post.title} sudah ada di Trashed`}>
                    <ThrashIcon />
                  </button>
                ) : (
                  <button className="icon-btn hover:bg-thrash" title="Pindahkan ke Trashed" aria-label={`Pindahkan ${post.title} ke Trashed`}>
                    <ThrashIcon />
                  </button>
                )}
              </Form>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function ThrashIcon() {
  return <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5" /></svg>;
}
