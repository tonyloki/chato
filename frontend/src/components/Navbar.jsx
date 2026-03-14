import { Link, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const [dark, setDark] = useState(localStorage.getItem("rtc_theme") === "dark");
  const location = useLocation();

  useEffect(() => {
    const root = document.documentElement;
    if (dark) {
      root.classList.add("dark");
      localStorage.setItem("rtc_theme", "dark");
    } else {
      root.classList.remove("dark");
      localStorage.setItem("rtc_theme", "light");
    }
  }, [dark]);

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/60 dark:border-slate-800 backdrop-blur bg-white/80 dark:bg-slate-950/70">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-brand-500 animate-pulse" />
          <h1 className="font-display text-lg tracking-tight text-slate-800 dark:text-slate-100">
            Chato
          </h1>
          <span className="hidden sm:block rounded-full border border-brand-200 dark:border-brand-800 px-2 py-0.5 text-[10px] uppercase tracking-[0.18em] text-brand-700 dark:text-brand-300">
            live
          </span>
        </div>

        <nav className="flex items-center gap-2 text-sm">
          <Link
            to="/chat"
            className={`rounded-lg px-3 py-1.5 ${
              location.pathname === "/chat"
                ? "bg-brand-600 text-white"
                : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            }`}
          >
            Chat
          </Link>
          <Link
            to="/profile"
            className={`rounded-lg px-3 py-1.5 ${
              location.pathname === "/profile"
                ? "bg-brand-600 text-white"
                : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            }`}
          >
            Profile
          </Link>
          {user?.role === "admin" && (
            <Link
              to="/admin"
              className={`rounded-lg px-3 py-1.5 ${
                location.pathname === "/admin"
                  ? "bg-brand-600 text-white"
                  : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              }`}
            >
              Admin
            </Link>
          )}
          <button
            onClick={() => setDark((p) => !p)}
            className="rounded-lg px-3 py-1.5 transition-colors text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {dark ? "Light" : "Dark"}
          </button>
          <button
            onClick={logout}
            className="rounded-lg bg-rose-500 px-3 py-1.5 text-white transition-colors hover:bg-rose-600"
          >
            Logout
          </button>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
