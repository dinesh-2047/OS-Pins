"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { Shuffle, Trash2, Layers, RotateCcw } from "lucide-react";
import { pins, layout, position, backgrounds } from "@/lib/pins.mjs";
import { Sticker } from "./Sticker";
import { Modal } from "./Shell";

export function Board({
  board,
  login,
  edit,
  disabled,
  awards = board.awards || [],
}) {
  const { ids, name, bio, theme } = board;
  const [selected, select] = useState(null),
    [preview, show] = useState(null);
  const drag = useRef(null);
  const current = ids.includes(selected) ? selected : ids[0];
  const find = (id) => awards.find((a) => a.id === id);
  const item = (id) => pins[id] || find(id);
  const positions = layout(board);
  const active =
    preview && preview.id === current ? preview.point : positions[current];
  function save(id, point) {
    show(null);
    edit({ positions: { ...positions, [id]: point } });
  }
  function start(e, id) {
    if (!edit || disabled || !e.isPrimary || e.button !== 0) return;
    select(id);
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {
      id,
      x: e.clientX,
      y: e.clientY,
      scale: 1200 / e.currentTarget.parentElement.clientWidth,
      point: positions[id],
    };
  }
  function move(e) {
    const d = drag.current;
    if (!d || !e.isPrimary) return;
    const point = position({
      ...d.point,
      x: d.point.x + (e.clientX - d.x) * d.scale,
      y: d.point.y + (e.clientY - d.y) * d.scale,
    });
    d.next = point;
    show({ id: d.id, point });
  }
  function finish() {
    const d = drag.current;
    drag.current = null;
    if (d?.next) save(d.id, d.next);
  }
  function nudge(e, id) {
    if (!edit) return;
    const delta = {
      ArrowRight: [1, 0],
      ArrowLeft: [-1, 0],
      ArrowDown: [0, 1],
      ArrowUp: [0, -1],
    }[e.key];
    if (!delta) return;
    e.preventDefault();
    const p = positions[id],
      step = e.shiftKey ? 25 : 5;
    save(
      id,
      position({ ...p, x: p.x + delta[0] * step, y: p.y + delta[1] * step }),
    );
  }
  const title = name || login || "My pinboard";
  return (
    <>
      {!edit && (
        <div className="identity">
          <h1>{title}</h1>
          {login && <a href={"https://github.com/" + login}>@{login}</a>}
          {bio && <p>{bio}</p>}
        </div>
      )}
      <div
        className={"canvas " + (edit ? "editable" : "")}
        id="board"
        style={{ backgroundColor: backgrounds[theme] }}
        aria-label={title}
      >
        {ids.map((id) => {
          const point = preview?.id === id ? preview.point : positions[id];
          const props = item(id);
          if (!props) return null;
          return (
            <button
              className="sticker"
              key={id}
              title={props.name}
              aria-label={props.name}
              aria-pressed={edit ? current === id : undefined}
              style={{
                left: point.x / 12 + "%",
                top: point.y / 4 + "%",
                width: point.size / 12 + "%",
                transform:
                  "translate(-50%,-50%) rotate(" + point.rotation + "deg)",
              }}
              onPointerDown={(e) => start(e, id)}
              onPointerMove={move}
              onPointerUp={finish}
              onPointerCancel={() => {
                drag.current = null;
                show(null);
              }}
              onClick={() => select(id)}
              onKeyDown={(e) => nudge(e, id)}
            >
              <Sticker id={id} award={find(id)} />
            </button>
          );
        })}
        {!ids.length && (
          <div className="blank">
            <h2>Your board is ready</h2>
            <span>Start with a pin or claim a badge from an issuer.</span>
            <Link className="btn primary" href="/#pins">
              Explore pins
            </Link>
          </div>
        )}
      </div>
      {edit && ids.length > 0 && (
        <>
          <div className="inspector">
            <label>
              Sticker
              <select
                value={ids.indexOf(current)}
                onChange={(e) => select(ids[e.target.value])}
              >
                {ids.map((id, i) => (
                  <option key={id} value={i}>
                    {item(id)?.name || "Unavailable"}
                  </option>
                ))}
              </select>
            </label>
            {[
              ["size", "Size", 55, 260],
              ["rotation", "Rotation", -180, 180],
            ].map(([key, label, min, max]) => (
              <label key={key}>
                {label} · {active[key]}
                {key === "rotation" ? "°" : "px"}
                <input
                  type="range"
                  min={min}
                  max={max}
                  value={active[key]}
                  disabled={disabled}
                  onChange={(e) =>
                    show({
                      id: current,
                      point: position({
                        ...active,
                        [key]: Number(e.target.value),
                      }),
                    })
                  }
                  onPointerUp={() => preview && save(current, active)}
                  onKeyUp={() => preview && save(current, active)}
                  onBlur={() => preview && save(current, active)}
                />
              </label>
            ))}
            <div className="row">
              <button
                title="Bring to front"
                className="btn"
                aria-label="Bring to front"
                disabled={disabled}
                onClick={() =>
                  edit({
                    positions,
                    ids: [...ids.filter((id) => id !== current), current],
                  })
                }
              >
                <Layers />
              </button>
              <button
                className="btn"
                aria-label="Straighten"
                title="Straighten"
                disabled={disabled}
                onClick={() => save(current, { ...active, rotation: 0 })}
              >
                <RotateCcw />
              </button>
              <button
                className="btn"
                aria-label="Remove sticker"
                title="Remove sticker"
                disabled={disabled}
                onClick={() =>
                  edit({ positions, ids: ids.filter((id) => id !== current) })
                }
              >
                <Trash2 />
              </button>
              <button
                className="btn"
                disabled={disabled}
                onClick={() => edit({ positions: {} })}
              >
                <Shuffle />
                Auto-arrange
              </button>
            </div>
          </div>
          <p>
            Drag stickers or focus one and use the arrow keys. Hold Shift for
            larger steps.
          </p>
        </>
      )}
      {!edit && selected !== null && item(selected) && (
        <Modal title={item(selected).name} close={() => select(null)}>
          <Sticker id={selected} award={find(selected)} />
          <p>{item(selected).description}</p>
          {find(selected) ? (
            <Link href={"/badge/" + selected} target="_blank">
              Verify award by @{item(selected).issuer} ↗
            </Link>
          ) : (
            <strong>Self-selected pin</strong>
          )}
        </Modal>
      )}
    </>
  );
}
