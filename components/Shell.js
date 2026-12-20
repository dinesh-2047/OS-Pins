"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useState, useEffect, useRef } from "react";
import { Github, Menu, X, LogOut } from "lucide-react";
import { empty, normalize } from "@/lib/pins.mjs";
const Context = createContext(null);
export const useBoard = () => useContext(Context);
export function Shell({ children, user, initial, configured }) {
  const [board, setBoard] = useState(initial || empty),
    [ready, setReady] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [menu, setMenu] = useState(false),
    [guest, setGuest] = useState(null);
  const path = usePathname();
  useEffect(() => {
    queueMicrotask(() => {
      try {
        const local = normalize(
          JSON.parse(localStorage.getItem("os-board") || "null"),
        );
        if (!user) setBoard(local);
        else if (local.ids.length) setGuest(local);
      } catch {}
      setReady(true);
    });
  }, [user]);
  async function update(changes) {
    if (!ready || busy) return false;
    const next = normalize({ ...board, ...changes });
    setBusy(true);
    setError("");
    try {
      if (user) {
        const response = await fetch("/api/board", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(next),
        });
        if (!response.ok) throw Error();
      } else localStorage.setItem("os-board", JSON.stringify(next));
      setBoard(next);
      return true;
    } catch {
      setError(
        user
          ? "Save failed. Check your connection or sign in again."
          : "Save failed. Enable browser storage and retry.",
      );
      return false;
    } finally {
      setBusy(false);
    }
  }
  return (
    <Context.Provider
      value={{
        user,
        configured,
        board,
        guest,
        setGuest,
        update,
        disabled: !ready || busy,
      }}
    >
      <a href="#content" className="skip">
        Skip to content
      </a>
      <header>
        <div className="wrap bar">
          <Link className="logo" href="/" onClick={() => setMenu(false)}>
            OS Pins
          </Link>
          <nav className={menu ? "open" : ""}>
            {[
              ["/", "Explore"],
              ["/profile", "My board"],
              ["/community", "Community"],
              ["/docs", "How it works"],
            ].map(([url, name]) => (
              <Link
                key={url}
                href={url}
                aria-current={path === url ? "page" : undefined}
                onClick={() => setMenu(false)}
              >
                {name}
              </Link>
            ))}
          </nav>
          {user ? (
            <form action="/api/auth/logout" method="post" className="row">
              <Link href="/profile">@{user.login}</Link>
              <button aria-label="Sign out" title="Sign out">
                <LogOut />
              </button>
            </form>
          ) : (
            <a
              className="btn dark"
              href={configured ? "/api/auth/github" : "/signin"}
            >
              <Github size={19} />
              Sign in<span> with GitHub</span>
            </a>
          )}
          <button
            className="menu"
            aria-label="Navigation"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      {error && (
        <div role="alert" className="alert">
          {error}
          <button onClick={() => setError("")} aria-label="Dismiss">
            <X />
          </button>
        </div>
      )}
      <main id="content">{children}</main>
      <footer className="wrap">
        <Link href="/" className="logo">
          OS Pins
        </Link>
        {[
          "Contact",
          "Privacy policy",
          "Cookie policy",
          "Terms of service",
          "Code of conduct",
        ].map((t) => (
          <Link key={t} href={"/" + t.toLowerCase().replaceAll(" ", "-")}>
            {t}
          </Link>
        ))}
        <a href="https://github.com/dinesh-2047/OS-Pins">GitHub ↗</a>
      </footer>
    </Context.Provider>
  );
}
export function Modal({ title, close, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      aria-label={title}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="modal">
        <button className="close" onClick={close} aria-label="Close">
          <X />
        </button>
        <h2>{title}</h2>
        {children}
      </div>
    </dialog>
  );
}
