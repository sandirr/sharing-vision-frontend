import { useState } from "react";
import { Form, redirect, useActionData, useLoaderData, useNavigation, useParams } from "react-router";
import * as api from "../api";
import { Title } from "../components";
import { flash } from "../Layout";

const SAVED_MESSAGES = {
  publish: "Artikel sudah dipublikasikan.",
  draft: "Artikel disimpan sebagai draft.",
};

export function loader({ params }) {
  return params.id ? api.getArticle(params.id) : {};
}

export async function action({ request, params }) {
  const article = Object.fromEntries(await request.formData());
  try {
    await (params.id ? api.updateArticle(params.id, article) : api.createArticle(article));
  } catch (error) {
    if (error instanceof api.InvalidArticle) return { errors: error.errors };
    if (error instanceof api.ApiUnavailable) {
      return { errors: { form: ["Artikel belum tersimpan karena layanan article tidak bisa dihubungi. Coba lagi sebentar lagi."] } };
    }
    throw error;
  }
  flash(SAVED_MESSAGES[article.status] ?? "Artikel disimpan.");
  return redirect(`/?status=${article.status}`);
}

// Article tidak dimuat ulang setelah form ditolak: kalau backend mati, tulisan pengguna tetap ada.
export const shouldRevalidate = ({ formMethod, defaultShouldRevalidate }) => !formMethod && defaultShouldRevalidate;

/** Halaman Add New (tanpa id) dan Edit (dengan id). */
export default function ArticleForm() {
  const { id } = useParams();
  // key: isi form dimulai dari awal saat pindah dari Edit ke Add New.
  return <Editor key={id ?? "new"} heading={id ? "Edit Article" : "Add New"} />;
}

function Editor({ heading }) {
  const article = useLoaderData();
  const errors = useActionData()?.errors ?? {};
  const saving = useNavigation().state === "submitting";
  const alerts = [...(errors.form ?? []), ...(errors.status ?? []).map((error) => `Status: ${error}`)];

  return (
    <div className="mx-auto max-w-3xl">
      <Title text={heading} />
      <h1 className="mb-6 text-4xl sm:text-5xl">{heading}</h1>

      {alerts.map((error) => (
        <p key={error} role="alert" className="mb-6 rounded-2xl border-2 border-ink bg-thrash px-4 py-3 font-bold">{error}</p>
      ))}

      <Form method="post" className="space-y-7 rounded-3xl border-2 border-ink bg-white p-5 shadow-[0_6px_0_var(--color-ink)] sm:p-8">
        <Field name="title" label="Title" min={20} max={200} value={article.title} errors={errors.title} />
        <Field name="content" label="Content" min={200} multiline value={article.content} errors={errors.content} />
        <Field name="category" label="Category" min={3} max={100} value={article.category} errors={errors.category} />

        {/* Draft ditaruh lebih dulu: menekan Enter memakai tombol pertama, jadi artikel tidak terbit tanpa sengaja. */}
        <div className="grid grid-cols-2 gap-3 pt-1 sm:flex sm:justify-end">
          <button name="status" value="draft" disabled={saving} className="btn bg-draft sm:px-8">Draft</button>
          <button name="status" value="publish" disabled={saving} className="btn bg-publish sm:px-8">Publish</button>
        </div>
      </Form>
    </div>
  );
}

/** Validasi ditegakkan di backend. Penghitung karakter ini hanya membantu pengguna lebih awal. */
function Field({ name, label, min, max, multiline, value = "", errors }) {
  const [text, setText] = useState(value);
  const length = [...text.trim()].length;
  const missing = min - length;
  const hint = length === 0 ? `Minimal ${min} karakter` : missing > 0 ? `${missing} karakter lagi` : `Cukup! ${length} karakter`;
  const props = {
    id: name,
    name,
    value: text,
    onChange: (event) => setText(event.target.value),
    required: true,
    minLength: min,
    "aria-describedby": `${name}-help`,
    "aria-invalid": errors?.length ? true : undefined,
  };

  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block font-display text-xl font-medium">{label}</label>
      {multiline ? <textarea {...props} rows={12} className="input block" /> : <input {...props} maxLength={max} className="input" />}
      <div id={`${name}-help`} className="mt-2">
        <div className="flex items-center gap-3">
          <div aria-hidden="true" className="h-3 flex-1 overflow-hidden rounded-full border-2 border-ink bg-white">
            <div
              className={`h-full transition-[width] motion-reduce:transition-none ${missing > 0 ? "bg-draft" : "bg-publish"}`}
              style={{ width: `${Math.min(100, (length / min) * 100)}%` }}
            />
          </div>
          <span className="text-sm font-bold tabular-nums">{hint}</span>
        </div>
        {errors?.map((error) => <p key={error} className="mt-2 font-bold text-[#b3261e]">{error}</p>)}
      </div>
    </div>
  );
}
