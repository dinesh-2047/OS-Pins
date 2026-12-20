"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { Share2, Pencil } from "lucide-react";
import { useBoard, Modal } from "@/components/Shell";
import { Board } from "@/components/Board";

import Share from "@/components/Share";
import { Sticker } from "@/components/Sticker";
import { themes } from "@/lib/pins.mjs";
export default function Profile() {
  const { board, user, awards, disabled, update } = useBoard(),
    [modal, open] = useState("");
  const router = useRouter();
  useEffect(() => {
    if (!user) return;
    const refresh = () => {
      if (!document.hidden) router.refresh();
    };
    window.addEventListener("focus", refresh);
    const timer = setInterval(refresh, 60000);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, [user, router]);
  const close = () => open("");
  if (!user)
    return (
      <section className="wrap center">
        <h1>Your badge profile</h1>
        <p>
          Sign in to see awards sent to your GitHub username or verified email
          addresses.
        </p>
        <Link className="btn primary" href="/signin">
          Sign in with GitHub
        </Link>
      </section>
    );
  return (
    <section className="wrap page">
      <div className="between">
        <h1>@{user.login}</h1>
        <a href="#dashboard" className="btn">
          My board · {board.ids.length} ↓
        </a>
      </div>
      <p>
        Your earned badges appear here automatically. Choose which ones to
        display on your board.
      </p>
      <div id="earned" className="between vault">
        <h2>
          Earned badges <small>{awards.length}</small>
        </h2>
        <Link className="btn" href="/studio">
          Issue badges →
        </Link>
      </div>
      {!awards.length ? (
        <p>
          When an issuer awards your GitHub username or a verified email
          address, the badge appears here automatically.
        </p>
      ) : (
        <div className="grid">
          {awards.map((a) => (
            <div className="issuer earned" key={a.id}>
              <Sticker award={a} />
              <h3>{a.name}</h3>
              <Link href={"/badge/" + a.id}>Verify · @{a.issuer} ↗</Link>
              <button
                className="btn"
                disabled={disabled}
                onClick={() =>
                  update({
                    ids: board.ids.includes(a.id)
                      ? board.ids.filter((id) => id !== a.id)
                      : [...board.ids, a.id],
                  })
                }
              >
                {board.ids.includes(a.id)
                  ? "Remove from board"
                  : "Add to board"}
              </button>
            </div>
          ))}
        </div>
      )}
      <div id="dashboard" className="between vault">
        <h2>My board</h2>
        <div className="row">
          <button className="btn" onClick={() => open("edit")}>
            <Pencil />
            Customize
          </button>
          <button
            className="btn primary"
            disabled={!board.ids.length}
            onClick={() => open("share")}
          >
            <Share2 />
            Share
          </button>
        </div>
      </div>
      <p>
        {board.published
          ? "Public on the community page."
          : "Private to your account."}
      </p>{" "}
      <div className="identity">
        {board.name && <h2>{board.name}</h2>}
        {board.bio && <p>{board.bio}</p>}
      </div>
      <Board
        awards={awards}
        board={board}
        login={user?.login}
        edit={update}
        disabled={disabled}
      />
      {modal === "edit" && (
        <Modal title="Customize board" close={close}>
          <form
            className="stack"
            onSubmit={async (e) => {
              e.preventDefault();
              const data = Object.fromEntries(new FormData(e.currentTarget));
              if (await update({ ...data, theme: Number(data.theme) })) close();
            }}
          >
            <label>
              Display name
              <input name="name" maxLength="40" defaultValue={board.name} />
            </label>
            <label>
              Bio
              <textarea name="bio" maxLength="140" defaultValue={board.bio} />
            </label>
            <label>
              Board color
              <select name="theme" defaultValue={board.theme}>
                {themes.map((name, i) => (
                  <option key={name} value={i}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            <button className="btn primary" disabled={disabled}>
              Save changes
            </button>
          </form>
        </Modal>
      )}
      {modal === "share" && <Share close={close} />}
    </section>
  );
}
