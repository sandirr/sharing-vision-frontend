import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { RouterProvider, createMemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { routes } from "./routes";

const ARTICLE = {
  title: "Belajar React dari awal",
  content: "Isi artikel. ".repeat(20),
  category: "React",
  status: "publish",
};

let articles;

/** Backend tiruan di memori, supaya frontend bisa dites tanpa backend dan MySQL. */
function fakeBackend(url, { method = "GET", body } = {}) {
  const [path, query] = url.replace(/^\/api/, "").split("?");
  const numbers = path.split("/").slice(2).filter(Boolean).map(Number);
  const reply = (status, json, total = 0) =>
    new Response(JSON.stringify(json), { status, headers: { "X-Total-Count": String(total) } });

  if (method === "GET" && numbers.length === 1) {
    const article = articles[numbers[0]];
    return article ? reply(200, article) : reply(404, {});
  }
  if (method === "GET") {
    const [limit, offset] = numbers;
    const found = Object.values(articles).filter((a) => a.status === new URLSearchParams(query).get("status"));
    return reply(200, found.slice(offset, offset + limit), found.length);
  }
  const article = JSON.parse(body);
  if (article.title.length < 20) return reply(400, { errors: { title: ["Title terlalu pendek."] } });
  const id = numbers[0] ?? Object.keys(articles).length + 1;
  articles[id] = { ...article, id };
  return reply(200, {});
}

function add(changes = {}) {
  const id = Object.keys(articles).length + 1;
  articles[id] = { id, ...ARTICLE, ...changes };
  return id;
}

function open(url) {
  const router = createMemoryRouter(routes, { initialEntries: [url] });
  render(<RouterProvider router={router} />);
  return router;
}

function fill(article) {
  for (const [label, value] of Object.entries(article)) {
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  }
}

beforeEach(() => {
  articles = {};
  sessionStorage.clear();
  vi.stubGlobal("fetch", vi.fn(async (url, init) => fakeBackend(url, init)));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("dashboard", () => {
  test.each(["publish", "draft", "thrash"])("tab %s only lists its own status", async (status) => {
    for (const s of ["publish", "draft", "thrash"]) add({ status: s, title: `Artikel berstatus ${s}` });
    open(`/?status=${status}`);
    await screen.findByText(`Artikel berstatus ${status}`);
    expect(screen.getAllByText(/^Artikel berstatus/)).toHaveLength(1);
  });

  test("pagination keeps the active tab", async () => {
    for (let i = 0; i < 11; i++) add({ status: "draft" });
    open("/?status=draft");
    const table = await screen.findByRole("table");
    expect(within(table).getAllByRole("row")).toHaveLength(1 + 10); // baris judul + 10 article
    expect(screen.getByRole("link", { name: /Berikutnya/ }).getAttribute("href")).toBe("/?status=draft&page=2");
  });

  test("empty tab", async () => {
    open("/");
    await screen.findByText("Belum ada artikel yang terbit");
  });

  test("add new", async () => {
    const router = open("/posts/new");
    await screen.findByRole("heading", { name: "Add New" });
    fill({ Title: ARTICLE.title, Content: ARTICLE.content, Category: ARTICLE.category });
    fireEvent.click(screen.getByRole("button", { name: "Draft" }));
    await screen.findByText("Artikel disimpan sebagai draft.");
    expect(router.state.location.search).toBe("?status=draft");
    expect(articles[1].status).toBe("draft");
  });

  test("rejected form shows the reason and keeps the text", async () => {
    open("/posts/new");
    await screen.findByRole("heading", { name: "Add New" });
    fill({ Title: "Pendek", Content: ARTICLE.content, Category: ARTICLE.category });
    fireEvent.click(screen.getByRole("button", { name: "Publish" }));
    await screen.findByText("Title terlalu pendek.");
    expect(screen.getByLabelText("Title").value).toBe("Pendek");
    expect(screen.getByLabelText("Content").value).toBe(ARTICLE.content);
  });

  test("edit", async () => {
    const id = add({ status: "draft" });
    open(`/posts/${id}/edit`);
    await screen.findByDisplayValue(ARTICLE.title);
    fill({ Category: "Vite" });
    fireEvent.click(screen.getByRole("button", { name: "Publish" }));
    await screen.findByText("Artikel sudah dipublikasikan.");
    expect(articles[id]).toEqual({ id, ...ARTICLE, category: "Vite" });
  });

  test("missing article", async () => {
    open("/posts/99/edit");
    await screen.findByRole("heading", { name: "Tidak ditemukan" });
  });

  test("thrash moves the article", async () => {
    const id = add();
    const router = open("/");
    fireEvent.click(await screen.findByRole("button", { name: `Pindahkan ${ARTICLE.title} ke Trashed` }));
    await screen.findByText(`“${ARTICLE.title}” dipindahkan ke Trashed.`);
    expect(router.state.location.search).toBe("?status=publish");
    expect(articles[id]).toEqual({ id, ...ARTICLE, status: "thrash" });
  });

  test("thrash explains when the backend refuses", async () => {
    add({ title: "Pendek" });
    open("/");
    fireEvent.click(await screen.findByRole("button", { name: "Pindahkan Pendek ke Trashed" }));
    await screen.findByText(/belum memenuhi validasi/);
  });

  test("preview paginates published articles", async () => {
    add({ status: "draft" });
    for (let i = 0; i < 6; i++) add();
    open("/preview");
    expect(await screen.findAllByRole("article")).toHaveLength(5);
    cleanup();
    open("/preview?page=2");
    expect(await screen.findAllByRole("article")).toHaveLength(1);
  });
});

describe("backend down", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("Failed to fetch"); }));
  });

  test.each(["/", "/preview", "/posts/1/edit"])("%s explains the problem", async (url) => {
    open(url);
    await screen.findByText(/tidak bisa dihubungi/);
  });

  test("form keeps the text", async () => {
    open("/posts/new");
    await screen.findByRole("heading", { name: "Add New" });
    fill({ Title: ARTICLE.title, Content: ARTICLE.content, Category: ARTICLE.category });
    fireEvent.click(screen.getByRole("button", { name: "Publish" }));
    await screen.findByText(/belum tersimpan/);
    expect(screen.getByLabelText("Content").value).toBe(ARTICLE.content);
  });
});
