import { data } from "react-router";
import { ErrorPage } from "./components";
import Layout, * as layout from "./Layout";
import AllPosts, * as allPosts from "./pages/AllPosts";
import ArticleForm, * as articleForm from "./pages/ArticleForm";
import Preview, * as preview from "./pages/Preview";

const form = { Component: ArticleForm, loader: articleForm.loader, action: articleForm.action, shouldRevalidate: articleForm.shouldRevalidate };

export const routes = [
  {
    path: "/",
    Component: Layout,
    loader: layout.loader,
    shouldRevalidate: layout.shouldRevalidate,
    HydrateFallback: () => null,
    children: [
      {
        // Di dalam Layout, supaya menu tetap tampil saat ada error.
        ErrorBoundary: ErrorPage,
        children: [
          { index: true, Component: AllPosts, loader: allPosts.loader },
          { path: "posts/new", ...form },
          { path: "posts/:id/edit", ...form },
          { path: "posts/:id/thrash", action: allPosts.thrashAction },
          { path: "preview", Component: Preview, loader: preview.loader },
          { path: "*", loader: () => { throw data(null, { status: 404 }); } },
        ],
      },
    ],
  },
];
