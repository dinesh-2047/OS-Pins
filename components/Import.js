"use client";
import { useState } from "react";
import { Modal, useBoard } from "./Shell";
import { pins } from "@/lib/pins.mjs";
export default function Import({ close }) {
  const { user, update, board, disabled } = useBoard();
  const [result, set] = useState(null),
    [loading, wait] = useState(false),
    [notice, message] = useState("");
  async function check(e) {
    e.preventDefault();
    wait(true);
    message("");
    set(null);
    try {
      const params = new URLSearchParams(new FormData(e.currentTarget));
      const data = await (await fetch("/api/import?" + params)).json();
      if (data.error) return message(data.error);
      const ids = data.ids.filter((id) => !board.ids.includes(id));
      if (!ids.length) return message("No new pins found for this account.");
      set(ids);
    } catch {
      message("Could not load activity. Please try again.");
    } finally {
      wait(false);
    }
  }
  return (
    <Modal title="Import pins" close={close}>
      <p>Find pins based on public activity.</p>
      <form
        className="stack"
        onSubmit={check}
        onChange={() => {
          set(null);
          message("");
        }}
      >
        <label>
          Platform
          <select name="source" disabled={loading}>
            <option value="github">GitHub</option>
            <option value="dev">DEV Community</option>
          </select>
        </label>
        <label>
          Username
          <input
            name="handle"
            required
            disabled={loading}
            maxLength="39"
            defaultValue={user?.login}
          />
        </label>
        <button className="btn" disabled={loading}>
          {loading ? "Searching…" : "Find pins"}
        </button>
      </form>
      <span role="status">{notice}</span>
      {result && (
        <>
          <strong>{result.map((id) => pins[id].name).join(", ")}</strong>
          <button
            className="btn primary"
            disabled={disabled}
            onClick={async () => {
              if (await update({ ids: [...board.ids, ...result] })) close();
            }}
          >
            Add to my board
          </button>
        </>
      )}
    </Modal>
  );
}
