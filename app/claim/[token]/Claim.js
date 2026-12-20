"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { action } from "@/lib/actions";
export default function Claim({ token }) {
  const router = useRouter();
  const [error, set] = useState(""),
    [busy, wait] = useState(false);
  return (
    <>
      <button
        disabled={busy}
        className="btn primary"
        onClick={async () => {
          wait(true);
          try {
            const { id } = await action({ action: "claim", id: token });
            router.push("/badge/" + id);
            router.refresh();
          } catch (e) {
            set(e.message);
            wait(false);
          }
        }}
      >
        Claim badge
      </button>
      <p role="alert">{error}</p>
    </>
  );
}
