import { Link, NavLink, Outlet, useLoaderData } from "react-router";

const FLASH_KEY = "flash";

/** Pesan yang tampil sekali di halaman berikutnya, misalnya setelah menyimpan. */
export function flash(text, type = "success") {
  sessionStorage.setItem(FLASH_KEY, JSON.stringify({ text, type }));
}

export function loader() {
  const message = sessionStorage.getItem(FLASH_KEY);
  sessionStorage.removeItem(FLASH_KEY);
  return message && JSON.parse(message);
}

// Dijalankan di setiap perpindahan halaman, supaya pesan lama tidak tertinggal.
export const shouldRevalidate = () => true;

const navClass = ({ isActive }) => `rounded-full px-3 py-2 sm:px-5 ${isActive ? "bg-ink text-white" : "hover:bg-paper"}`;

export default function Layout() {
  const message = useLoaderData();
  return (
    <>
      <header className="mx-auto flex max-w-5xl flex-col gap-4 px-4 pt-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <Link to="/" className="flex items-center gap-2 self-start font-display text-2xl font-semibold">
          <img src="/favicon.svg" alt="" className="size-10" /> Article
        </Link>
        <nav aria-label="Menu utama" className="grid grid-cols-3 gap-1 rounded-full border-2 border-ink bg-white p-1 text-center font-display font-medium sm:flex">
          <NavLink to="/" end className={navClass}>All Posts</NavLink>
          <NavLink to="/posts/new" className={navClass}>Add New</NavLink>
          <NavLink to="/preview" className={navClass}>Preview</NavLink>
        </nav>
      </header>
      <main className="mx-auto max-w-5xl px-4 pt-8 pb-20 sm:px-6 sm:pt-12">
        {message && (
          <p role="status" className={`mb-6 rounded-2xl border-2 border-ink px-4 py-3 font-bold wrap-anywhere ${message.type === "error" ? "bg-thrash" : "bg-publish"}`}>
            {message.text}
          </p>
        )}
        <Outlet />
      </main>
    </>
  );
}
