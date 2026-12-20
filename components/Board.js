"use client";
import { Pin } from "./Art";
import { pins } from "@/lib/pins.mjs";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import Link from "next/link";
export function Board({ board, login, edit, disabled }) {
  const { ids, name, bio, theme } = board;
  function move(index, delta) {
    const next = [...ids];
    next.splice(index + delta, 0, ...next.splice(index, 1));
    edit({ ids: next });
  }
  return (
    <div className={"board theme" + theme} id="board">
      <h2>{name || login || "My pinboard"}</h2>
      {login && <a href={"https://github.com/" + login}>@{login}</a>}
      {bio && <p>{bio}</p>}
      <div className="collection">
        {ids.map((id, i) => (
          <div key={id}>
            <Pin id={id} />
            <strong>{pins[id].name}</strong>
            {edit && (
              <div className="controls">
                <button
                  aria-label={"Move " + pins[id].name + " earlier"}
                  disabled={disabled || !i}
                  onClick={() => move(i, -1)}
                >
                  <ArrowLeft />
                </button>
                <button
                  aria-label={"Remove " + pins[id].name}
                  disabled={disabled}
                  onClick={() => edit({ ids: ids.filter((n) => n !== id) })}
                >
                  <X />
                </button>
                <button
                  aria-label={"Move " + pins[id].name + " later"}
                  disabled={disabled || i === ids.length - 1}
                  onClick={() => move(i, 1)}
                >
                  <ArrowRight />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
      {!ids.length && (
        <>
          <Pin id={0} />
          <p>Choose your first pin to start your collection.</p>
          <Link className="btn primary" href="/#pins">
            Explore pins
          </Link>
        </>
      )}
    </div>
  );
}
