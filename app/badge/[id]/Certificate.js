"use client";
import { useState } from "react";
import Link from "next/link";
import { useBoard } from "@/components/Shell";
export default function Certificate({ id, name }) {
  const { board, awards, update, disabled } = useBoard();
  const [status, set] = useState("");
  return (
    <>
      <div className="row">
        {awards.some((a) => a.id === id) &&
          (board.ids.includes(id) ? (
            <Link className="btn primary" href="/profile">
              View my board
            </Link>
          ) : (
            <button
              className="btn primary"
              disabled={disabled}
              onClick={() => update({ ids: [...board.ids, id] })}
            >
              Add to {board.published ? "public " : ""}board
            </button>
          ))}
        <button
          className="btn"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(location.href);
              set("Credential link copied");
            } catch {
              set(location.href);
            }
          }}
        >
          Copy verification link
        </button>
        <button
          className="btn"
          onClick={async () => {
            const url = location.origin + "/badge/" + id;
            const code = "[![OS Pins award](" + url + "/image)](" + url + ")";
            try {
              await navigator.clipboard.writeText(code);
              set("Markdown copied");
            } catch {
              set(code);
            }
          }}
        >
          Copy Markdown
        </button>
        <button
          className="btn"
          onClick={() =>
            window.open(
              "https://www.linkedin.com/profile/add?" +
                new URLSearchParams({
                  startTask: "CERTIFICATION_NAME",
                  name,
                  certUrl: location.href,
                  certId: id,
                }),
              "_blank",
              "noopener,noreferrer",
            )
          }
        >
          Add to LinkedIn
        </button>
      </div>
      <p role="status">{status}</p>
    </>
  );
}
