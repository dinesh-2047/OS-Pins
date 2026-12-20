"use client";
import Link from "next/link";
import { useState } from "react";
import { Plus, Share2, Download, Pencil, Upload } from "lucide-react";
import { useBoard, Modal } from "@/components/Shell";
import { Board } from "@/components/Board";
import Import from "@/components/Import";
import { themes } from "@/lib/pins.mjs";
export default function Profile() {
  const { board, user, guest, setGuest, disabled, update } = useBoard(),
    [modal, open] = useState(""),
    [notice, message] = useState("");
  const close = () => {
    open("");
    message("");
  };
  const url =
    modal === "share"
      ? location.origin +
        (board.published && user
          ? "/u/" + user.login
          : "/share#" + encodeURIComponent(JSON.stringify(board)))
      : "";
  async function download() {
    try {
      const { toPng } = await import("html-to-image");
      const a = document.createElement("a");
      a.download = "os-pins.png";
      a.href = await toPng(document.getElementById("board"), {
        pixelRatio: 2,
        filter: (node) => !node.classList?.contains("controls"),
      });
      a.click();
    } catch {
      message("Image export failed. Please try again.");
    }
  }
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
      <Board
        board={board}
        login={user?.login}
        edit={update}
        disabled={disabled}
      />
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
      {modal === "share" && (
        <Modal title="Share board" close={close}>
          <p>
            {board.published
              ? "Your live board appears in Community."
              : "Anyone with this snapshot link can see your name, bio and pins."}
          </p>
          {user && (
            <button
              className="btn"
              disabled={disabled}
              onClick={async () => {
                message("");
                await update({ published: !board.published });
              }}
            >
              {board.published
                ? "Unpublish"
                : "Publish to Community as @" + user.login}
            </button>
          )}
          <input
            aria-label="Board URL"
            readOnly
            value={url}
            onFocus={(e) => e.target.select()}
          />
          {["Copy link", "Copy embed code"].map((label, i) => (
            <button
              key={label}
              className="btn"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(
                    i
                      ? `<iframe src="${url}" width="100%" height="600" title="OS Pins"></iframe>`
                      : url,
                  );
                  message("Copied!");
                } catch {
                  message("Clipboard unavailable. Select the link above.");
                }
              }}
            >
              {label}
            </button>
          ))}
          <button className="btn primary" onClick={download}>
            <Download />
            Download PNG
          </button>
          <span role="status">{notice}</span>
        </Modal>
      )}
    </section>
  );
}
