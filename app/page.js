"use client";
import { useState } from "react";
import Link from "next/link";
import {
  Search,
  ArrowRight,
  Plus,
  Check,
  LayoutGrid,
  Github,
  Code2,
  Users,
  PenLine,
  Palette,
  ArrowDownWideNarrow,
  ChevronDown,
  Upload,
} from "lucide-react";
import { categories, pins } from "@/lib/pins.mjs";
import { HeroArt, Pin } from "@/components/Art";
import { Modal, useBoard } from "@/components/Shell";
import Import from "@/components/Import";
const filters = [LayoutGrid, Github, Code2, Users, PenLine, Palette];
export default function Home() {
  const { board, update, disabled } = useBoard();
  const [query, search] = useState(""),
    [category, filter] = useState(0),
    [sort, order] = useState("Featured"),
    [selected, select] = useState(null),
    [importing, toggle] = useState(false);
  const visible = pins.filter(
    (p) =>
      (!category || p.category === categories[category]) &&
      [p.name, p.description, p.category]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  if (sort === "A to Z") visible.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "Newest") visible.reverse();
  const has = (id) => board.ids.includes(id);
  function save(id) {
    return update({
      ids: has(id) ? board.ids.filter((n) => n !== id) : [...board.ids, id],
    });
  }
  return (
    <>
      <section className="hero">
        <div className="wrap intro">
          <div>
            <h1>
              Your open source
              <br />
              <em>pinboard.</em>
            </h1>
            <p>
              Collect pins for your developer milestones, build your board, and
              share your open source journey.
            </p>
            <div className="row">
              <Link className="btn primary" href="/profile">
                {board.ids.length ? "View my board" : "Build my board"}{" "}
                <ArrowRight size={19} />
              </Link>
              <button className="btn" onClick={() => toggle(true)}>
                <Upload size={18} /> Import pins
              </button>
            </div>
          </div>
          <HeroArt />
        </div>
      </section>
      <section className="wrap gallery" id="pins">
        <div className="between">
          <h2>
            Explore pins <small aria-live="polite">{visible.length}</small>
          </h2>
          <div className="row tools">
            <label className="field">
              <Search size={19} />
              <input
                type="search"
                aria-label="Search pins"
                value={query}
                onChange={(e) => search(e.target.value)}
                placeholder="Search pins…"
              />
            </label>
            <label className="field sort">
              <ArrowDownWideNarrow size={18} />
              <select
                aria-label="Sort pins"
                value={sort}
                onChange={(e) => order(e.target.value)}
              >
                {["Featured", "Newest", "A to Z"].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
              <ChevronDown size={16} />
            </label>
          </div>
        </div>
        <div className="filters">
          {categories.map((name, i) => {
            const Icon = filters[i];
            return (
              <button
                key={name}
                aria-pressed={category === i}
                onClick={() => filter(i)}
              >
                <Icon size={17} />
                {name}
              </button>
            );
          })}
        </div>
        <div className="grid">
          {visible.map((p) => (
            <article key={p.id} style={{ "--tint": p.color }}>
              <button className="card" onClick={() => select(p)}>
                <Pin id={p.id} />
                <strong>{p.name}</strong>
                <span>{p.category}</span>
              </button>
              <button
                className="add"
                disabled={disabled}
                aria-label={(has(p.id) ? "Remove " : "Add ") + p.name}
                aria-pressed={has(p.id)}
                onClick={() => save(p.id)}
              >
                {has(p.id) ? <Check /> : <Plus />}
              </button>
            </article>
          ))}
        </div>
        {!visible.length && (
          <div className="center">
            <p>No pins match these filters.</p>
            <button
              className="btn"
              onClick={() => {
                search("");
                filter(0);
              }}
            >
              Clear filters
            </button>
          </div>
        )}
      </section>
      {selected && (
        <Modal title={selected.name} close={() => select(null)}>
          <Pin id={selected.id} />
          <strong>{selected.category}</strong>
          <p>{selected.description}</p>
          <button
            className="btn primary"
            disabled={disabled}
            onClick={async () => {
              if (await save(selected.id)) select(null);
            }}
          >
            {has(selected.id) ? "Remove from board" : "Add to board"}
          </button>
          <Link href="/profile">View board →</Link>
        </Modal>
      )}
      {importing && <Import close={() => toggle(false)} />}
    </>
  );
}
