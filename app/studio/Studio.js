"use client";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Download, Upload, Plus, Link2, Copy } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useBoard, Modal } from "@/components/Shell";
import { Sticker } from "@/components/Sticker";
import { Pin } from "@/components/Art";
import { pins } from "@/lib/pins.mjs";
import { action } from "@/lib/actions";

const colors = [
  "#ab86ff",
  "#ff767d",
  "#ffbe35",
  "#51d3ac",
  "#76bcff",
  "#eb93cf",
];
export default function Studio({ badges, issuer, options, mailEnabled }) {
  const { user, configured } = useBoard(),
    router = useRouter();
  const [name, title] = useState(""),
    [description, describe] = useState(""),
    [icon, pick] = useState(0),
    [shape, choose] = useState(0),
    [color, paint] = useState(colors[0]),
    [image, upload] = useState(""),
    [error, message] = useState(""),
    [busy, wait] = useState(false),
    [selected, select] = useState(null),
    [url, show] = useState(""),
    [mode, setMode] = useState("direct"),
    [receipt, setReceipt] = useState(null),
    [copied, copy] = useState(false);
  const preview = useRef(null);
  const design = { icon, shape, color };
  function read(file) {
    message("");
    if (!file) return;
    if (
      file.size > 2000000 ||
      !["image/png", "image/jpeg", "image/webp"].includes(file.type)
    )
      return message("Choose a PNG, JPEG or WebP under 2 MB.");
    const reader = new FileReader();
    reader.onload = () => upload(reader.result);
    reader.onerror = () => message("Cannot read this file.");
    reader.readAsDataURL(file);
  }
  async function run(input) {
    wait(true);
    message("");
    try {
      const result = await action({ ...input, issuer: issuer.id });
      if (input.action === "issue") setReceipt(result);
      if (input.action === "create") {
        title("");
        describe("");
        upload("");
        setMode("direct");
        setReceipt(null);
        select(result.id);
        show("");
      }
      if (input.action === "invite") {
        show(location.origin + "/claim/" + result.token);
        copy(false);
      }
      router.refresh();
    } catch (e) {
      message(e.message);
    } finally {
      wait(false);
    }
  }
  async function download() {
    try {
      const { toPng } = await import("html-to-image");
      const link = document.createElement("a");
      link.href = await toPng(preview.current, { pixelRatio: 3 });
      link.download = "badge.png";
      link.click();
    } catch {
      message("Could not export the badge. Please try again.");
    }
  }
  return (
    <section className="wrap page">
      <div className="between">
        <h1>Badge studio</h1>
        {badges.length > 0 && (
          <a className="btn" href="#issued">
            My badges ({badges.length}) ↓
          </a>
        )}
      </div>
      <p>
        Create an award, then issue it to one contributor or an entire team.
      </p>
      {issuer && (
        <div className="issuer-choice">
          <label>
            Issue as{" "}
            <select
              value={issuer.id}
              onChange={(e) => router.push("/studio?issuer=" + e.target.value)}
            >
              {options.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.id < 0 ? "Organization" : "Personal"} · @{o.login}
                </option>
              ))}
            </select>
          </label>
          <a href="/api/auth/github?next=/studio">
            Refresh GitHub organizations ↗
          </a>
        </div>
      )}
      {issuer && !mailEnabled && (
        <p className="delivery-note">
          Email delivery is paused. Notifications will stay queued until the
          host configures SMTP.
        </p>
      )}
      <div className="workbench">
        <div className="proof">
          <div ref={preview} className="artwork">
            {image ? (
              <Image
                unoptimized
                width="512"
                height="512"
                src={image}
                alt="Badge preview"
              />
            ) : (
              <Pin design={design} />
            )}
          </div>
          <h2>{name || "Your badge"}</h2>
          <p>{user ? "Issued by @" + issuer.login : "Badge preview"}</p>
          <button className="btn" onClick={download}>
            <Download />
            Download PNG
          </button>
        </div>
        <form
          className="stack designer"
          onSubmit={(e) => {
            e.preventDefault();
            run({ action: "create", name, description, ...design, image });
          }}
        >
          <label>
            Badge name
            <input
              required
              maxLength={65}
              value={name}
              onChange={(e) => title(e.target.value)}
              placeholder="First contribution"
            />
          </label>
          <label>
            What earns this badge?
            <textarea
              required
              maxLength={500}
              value={description}
              onChange={(e) => describe(e.target.value)}
              placeholder="Merged a first pull request into our project."
            />
          </label>
          {!image && (
            <>
              <div className="row">
                <label>
                  Symbol
                  <select
                    value={icon}
                    onChange={(e) => pick(Number(e.target.value))}
                  >
                    {pins.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Shape
                  <select
                    value={shape}
                    onChange={(e) => choose(Number(e.target.value))}
                  >
                    {["Hexagon", "Circle", "Star", "Shield"].map((s, i) => (
                      <option key={s} value={i}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="swatches">
                {colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-label={"Use " + c}
                    aria-pressed={color === c}
                    onClick={() => paint(c)}
                    style={{ background: c }}
                  />
                ))}
                <input
                  aria-label="Custom color"
                  type="color"
                  value={color}
                  onChange={(e) => paint(e.target.value)}
                />
              </div>
            </>
          )}
          {image ? (
            <button type="button" className="btn" onClick={() => upload("")}>
              Remove uploaded art
            </button>
          ) : (
            <label className="btn upload">
              <Upload />
              Upload artwork{" "}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => read(e.target.files[0])}
              />
            </label>
          )}
          {user ? (
            <>
              <span>
                Issued designs are permanent. Check the preview before creating.
              </span>
              <button disabled={busy} className="btn primary">
                <Plus />
                Create badge
              </button>
            </>
          ) : (
            <>
              <p>
                Download for free or sign in to create and issue badges. Sign in
                before designing to keep your work.
              </p>
              <a
                className="btn primary"
                href={configured ? "/api/auth/github?next=/studio" : "/signin"}
              >
                Sign in to issue badges
              </a>
            </>
          )}
          {!selected && error && <span role="alert">{error}</span>}
        </form>
      </div>
      {badges.length > 0 && (
        <div id="issued">
          <div className="between">
            <h2>Badges by @{issuer.login}</h2>
            <button className="btn" onClick={() => router.refresh()}>
              Refresh status
            </button>
          </div>
          {badges.map((b) => (
            <div key={b.badge} className="issuer">
              <div className="between">
                <div className="row">
                  <Sticker award={b} />
                  <div>
                    <h3>{b.name}</h3>
                    <span>{b.holders.length} issued</span>
                  </div>
                </div>
                <button
                  className="btn primary"
                  onClick={() => {
                    setReceipt(null);
                    setMode("direct");
                    select(b.badge);
                    show("");
                    message("");
                  }}
                >
                  <Link2 />
                  Issue badge
                </button>
              </div>
              <p>{b.description}</p>
              {b.deliveries.length > 0 && (
                <details>
                  <summary>Direct awards ({b.deliveries.length})</summary>
                  {b.deliveries.map((d) => (
                    <div className="between line" key={d.id}>
                      <span>{d.target}</span>
                      <span>
                        {d.award
                          ? b.holders.find((a) => a.id === d.award)?.revoked
                            ? "Revoked"
                            : "On profile"
                          : "Awaiting matching sign-in"}{" "}
                        ·{" "}
                        {
                          {
                            waiting: "Waiting for verified email",
                            queued: "Email queued",
                            sent: "Email accepted by SMTP",
                            retry: "Retry scheduled",
                            failed: "Email failed",
                            sending: "Sending email",
                            skipped: "Email canceled",
                          }[d.mail]
                        }
                      </span>
                      <div className="row">
                        {d.mail === "failed" && (
                          <button
                            className="btn"
                            disabled={busy}
                            onClick={() => run({ action: "retry", id: d.id })}
                          >
                            Retry email
                          </button>
                        )}
                        {!d.award && (
                          <button
                            className="btn"
                            disabled={busy}
                            onClick={() => {
                              if (confirm("Cancel this pending award?"))
                                run({ action: "cancel", id: d.id });
                            }}
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </details>
              )}
              {b.links.length > 0 && (
                <details>
                  <summary>Claim links ({b.links.length})</summary>
                  {b.links.map((link) => (
                    <div className="between line" key={link.token}>
                      <span>
                        {link.recipient
                          ? "@" + link.recipient
                          : "Anyone with link"}{" "}
                        · {link.used}/{link.capacity}
                      </span>
                      {link.closed ? (
                        "Closed"
                      ) : link.used === link.capacity ? (
                        "Fully claimed"
                      ) : (
                        <div className="row">
                          <button
                            className="btn"
                            onClick={() => {
                              setReceipt(null);
                              setMode("direct");
                              select(b.badge);
                              show(location.origin + "/claim/" + link.token);
                              copy(false);
                            }}
                          >
                            View link
                          </button>
                          <button
                            className="btn"
                            disabled={busy}
                            onClick={() => {
                              if (
                                confirm(
                                  "Close this link? Existing awards will stay valid.",
                                )
                              )
                                run({ action: "close", id: link.token });
                            }}
                          >
                            Close link
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </details>
              )}
              {b.holders.length > 0 && (
                <details>
                  <summary>Recipients ({b.holders.length})</summary>
                  {b.holders.map((a) => (
                    <div className="between line" key={a.id}>
                      <Link href={"/badge/" + a.id}>@{a.recipient} ↗</Link>
                      {a.revoked ? (
                        "Revoked"
                      ) : (
                        <button
                          className="btn"
                          disabled={busy}
                          onClick={() => {
                            if (
                              confirm(
                                "Permanently revoke this award and remove it from the recipient’s board?",
                              )
                            )
                              run({ action: "revoke", id: a.id });
                          }}
                        >
                          Revoke
                        </button>
                      )}
                    </div>
                  ))}
                </details>
              )}
            </div>
          ))}
        </div>
      )}
      {selected && (
        <Modal
          title="Issue badge"
          close={() => {
            select(null);
            message("");
          }}
        >
          {receipt ? (
            <>
              <h3>Batch processed</h3>
              <p>
                {receipt.issued} added to profiles · {receipt.pending} awaiting
                sign-in · {receipt.skipped} duplicates or self-awards skipped
              </p>
              <span>
                Check Direct awards for notification status. Email requires a
                known address and a configured sender.
              </span>
              <button
                className="btn primary"
                onClick={() => {
                  select(null);
                  router.refresh();
                }}
              >
                Done
              </button>
            </>
          ) : !url && mode === "direct" ? (
            <form
              className="stack delivery-list"
              onSubmit={(e) => {
                e.preventDefault();
                run({
                  action: "issue",
                  badge: selected,
                  targets: new FormData(e.currentTarget).get("targets"),
                });
              }}
            >
              <strong>From @{issuer.login}</strong>
              <label>
                Emails or GitHub usernames
                <textarea
                  required
                  name="targets"
                  maxLength={30000}
                  placeholder={"alex@example.org, @river-dev\nlee@example.org"}
                />
              </label>
              <span className="delivery-note">
                Paste up to 100 recipients separated by commas or new lines.
                Matched badges appear on profiles immediately. Others wait for a
                matching GitHub sign-in.
              </span>
              <span className="delivery-note">
                {mailEnabled
                  ? "Each recipient with a known address gets an email."
                  : "SMTP is not configured. Email will be queued."}
              </span>
              <button className="btn primary" disabled={busy}>
                {busy ? "Issuing…" : "Issue badges"}
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => setMode("link")}
              >
                Create a claim link instead
              </button>
            </form>
          ) : url ? (
            <>
              <p>Share this link privately with your recipients.</p>
              <input
                aria-label="Claim link"
                readOnly
                value={url}
                onFocus={(e) => e.target.select()}
              />
              <button
                className="btn primary"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(url);
                    copy(true);
                  } catch {
                    message("Select the link above to copy it.");
                  }
                }}
              >
                <Copy />
                {copied ? "Copied" : "Copy claim link"}
              </button>
              <Link href={"/claim/" + url.split("/").pop()}>
                Preview claim page
              </Link>
            </>
          ) : (
            <form
              className="stack"
              onSubmit={(e) => {
                e.preventDefault();
                const form = new FormData(e.currentTarget);
                run({
                  action: "invite",
                  badge: selected,
                  recipient: form.get("recipient").trim().replace(/^@/, ""),
                  capacity: Number(form.get("capacity")),
                });
              }}
            >
              <label>
                Recipient (optional)
                <input name="recipient" placeholder="GitHub username" />
              </label>
              <label>
                Claim limit
                <input
                  type="number"
                  required
                  name="capacity"
                  min="1"
                  max="10000"
                  defaultValue="1"
                />
              </label>
              <span>
                With a username, only that account can claim once. Otherwise
                anyone with the link can claim until the limit is reached.
              </span>
              <button className="btn primary" disabled={busy}>
                Generate link
              </button>
            </form>
          )}
          {error && <span role="alert">{error}</span>}
        </Modal>
      )}
    </section>
  );
}
