"use client";
import { useState } from "react";
import { Download, Copy } from "lucide-react";
import { useBoard, Modal } from "./Shell";
export default function Share({ close }) {
  const { board, user, update, disabled } = useBoard();
  const [notice, message] = useState(""),
    [format, set] = useState("Link");
  const live = board.published && user;
  const snapshot = !board.ids.some((id) => typeof id === "string");
  const url =
    location.origin +
    (live
      ? "/u/" + user.login
      : "/share#" +
        encodeURIComponent(JSON.stringify(board))
          .replaceAll("(", "%28")
          .replaceAll(")", "%29"));
  const image = live ? location.origin + "/board/" + user.login + ".png" : "";
  const formats = live
    ? {
        Link: url,
        Markdown: `[![My OS Pins board](${image})](${url})`,
        HTML: `<a href="${url}"><img src="${image}" alt="My OS Pins board" width="100%"></a>`,
        Iframe: `<iframe src="${url}?embed=1" title="OS Pins" style="width:100%;aspect-ratio:3;border:0"></iframe>`,
        PNG: image,
      }
    : {
        Link: url,
        Iframe: `<iframe src="${url.replace("/share#", "/share?embed=1#")}" title="OS Pins" style="width:100%;aspect-ratio:3;border:0"></iframe>`,
      };
  async function download() {
    try {
      const link = document.createElement("a");
      link.download = "os-pins.png";
      if (live) link.href = image;
      else {
        const { toPng } = await import("html-to-image");
        link.href = await toPng(document.getElementById("board"), {
          pixelRatio: 2,
          style: { borderRadius: "0" },
        });
      }
      link.click();
    } catch {
      message("Could not export image. Try again.");
    }
  }
  return (
    <Modal title="Share board" close={close}>
      <p>
        {live
          ? "Your board is public. Choose Markdown for GitHub and GitLab READMEs. Image caches may delay updates."
          : snapshot
            ? "Snapshot links include your profile and pins. Publish for a live README image."
            : "Publish to share a live board with verified awards, or download an image."}
      </p>
      {user && (
        <button
          className="btn"
          disabled={disabled}
          onClick={async () => {
            message("");
            set("Link");
            await update({ published: !board.published });
          }}
        >
          {live ? "Unpublish" : "Publish to Community as @" + user.login}
        </button>
      )}
      {(live || snapshot) && (
        <>
          <label className="stack">
            Share format
            <select
              value={format}
              onChange={(e) => {
                set(e.target.value);
                message("");
              }}
            >
              {Object.keys(formats).map((f) => (
                <option key={f}>{f}</option>
              ))}
            </select>
          </label>
          <textarea
            aria-label="Board URL"
            readOnly
            value={formats[format]}
            onFocus={(e) => e.target.select()}
          />
          <button
            className="btn primary"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(formats[format]);
                message("Copied!");
              } catch {
                message("Select the code above to copy.");
              }
            }}
          >
            <Copy />
            Copy {format}
          </button>
        </>
      )}
      <button className="btn" onClick={download}>
        <Download />
        Download PNG
      </button>
      <span role="status">{notice}</span>
    </Modal>
  );
}
