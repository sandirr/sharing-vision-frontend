// Semua komunikasi dengan backend ada di file ini. Vite meneruskan /api ke backend.
import { data } from "react-router";

/** Backend mati, terlalu lama menjawab, atau jawabannya tidak bisa dibaca. */
export class ApiUnavailable extends Error {}

/** Backend menolak isi article. `errors` berisi daftar pesan per kolom. */
export class InvalidArticle extends Error {
  constructor(errors) {
    super("Article ditolak backend.");
    this.errors = errors;
  }
}

async function call(method, path, body) {
  let response, json;
  try {
    response = await fetch("/api" + path, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(5000),
    });
    if (response.status === 404) throw data("Article tidak ditemukan.", { status: 404 });
    json = await response.json();
  } catch (error) {
    if (error instanceof Error) throw new ApiUnavailable({ cause: error });
    throw error; // 404 di atas
  }
  if (response.status === 400) throw new InvalidArticle(json.errors ?? {});
  if (!response.ok) throw new ApiUnavailable();
  return { json, total: Number(response.headers.get("X-Total-Count")) };
}

export const getArticle = async (id) => (await call("GET", `/article/${id}`)).json;
export const createArticle = (article) => call("POST", "/article/", article);
export const updateArticle = (id, article) => call("PUT", `/article/${id}`, article);
export const count = async (status) => (await call("GET", `/article/0/0?status=${status}`)).total;

/** Satu halaman article dengan status tertentu. Nomor halaman yang tidak masuk akal dibetulkan. */
export async function listPage(status, perPage, pageParam, total) {
  const numPages = Math.max(1, Math.ceil(total / perPage));
  const number = Math.min(Math.max(Number.parseInt(pageParam) || 1, 1), numPages);
  const { json } = await call("GET", `/article/${perPage}/${(number - 1) * perPage}?status=${status}`);
  return { articles: json, number, numPages };
}
