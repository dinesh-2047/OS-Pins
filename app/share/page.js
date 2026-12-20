"use client";
import { useEffect, useState } from "react";
import { normalize } from "@/lib/pins.mjs";
import { Board } from "@/components/Board";
export default function Share() {
  const [board, set] = useState(null);
  useEffect(() => {
    function load() {
      try {
        const value = normalize(
          JSON.parse(decodeURIComponent(location.hash.slice(1))),
        );
        set(value.ids.every(Number.isInteger) ? value : false);
      } catch {
        set(false);
      }
    }
    load();
    window.addEventListener("hashchange", load);
    return () => window.removeEventListener("hashchange", load);
  }, []);
  return (
    <section className="wrap page">
      {board ? (
        <Board board={board} />
      ) : board === null ? (
        "Loading…"
      ) : (
        "Invalid board link."
      )}
    </section>
  );
}
