"use client";
import Link from "next/link";
import { useState } from "react";
import { Plus, Share2, Pencil, Upload } from "lucide-react";
import { useBoard, Modal } from "@/components/Shell";
import { Board } from "@/components/Board";
import Import from "@/components/Import";
import Share from "@/components/Share";
import { Sticker } from "@/components/Sticker";
import { themes } from "@/lib/pins.mjs";
export default function Profile() {
  const { board, user, awards, guest, setGuest, disabled, update } = useBoard(),
    [modal, open] = useState("");
  const close = () => open("");
  return (
    <section className="wrap page">
      <div className="between">
        <h1>My board</h1>
        <div className="row">
          <button className="btn" onClick={() => open("edit")}>
            <Pencil />
            Customize
          </button>
          <button className="btn" onClick={() => open("import")}>
            <Upload />
            Import
          </button>
          <Link className="btn" href="/#pins">
            <Plus />
            Add pins
          </Link>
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
        {user
          ? board.published
            ? "Public on the community page."
            : "Private to your account."
          : "Saved in this browser. "}
        {!user && <Link href="/signin">Sign in to sync and publish.</Link>}
      </p>
      {guest && (
        <button
          className="btn"
          disabled={disabled}
          onClick={async () => {
            if (
              await update(
                board.ids.length
                  ? { ids: [...board.ids, ...guest.ids] }
                  : { ...guest, published: false },
              )
            )
              setGuest(null);
          }}
        >
          Copy guest pins to this board
        </button>
      )}
      <div className="identity">
        <h2>{board.name || user?.login || "My pinboard"}</h2>
        {board.bio && <p>{board.bio}</p>}
      </div>
      <Board
        awards={awards}
        board={board}
        login={user?.login}
        edit={update}
        disabled={disabled}
      />
      <div className="between vault">
        <h2>
          Earned badges <small>{awards.length}</small>
        </h2>
        <Link className="btn" href="/studio">
          Create badge →
        </Link>
      </div>
      {!awards.length ? (
        <p>
          Claim a badge using an invitation from its creator. Your awards will
          appear here.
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
      {modal === "import" && <Import close={close} />}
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
