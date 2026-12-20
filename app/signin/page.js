import Link from "next/link";
import { config } from "@/lib/server";
import { Pin } from "@/components/Art";
export const dynamic = "force-dynamic";
export default function Signin() {
  return (
    <section className="wrap center">
      <Pin id={2} />
      <h1>Sign in to OS Pins</h1>
      <p>Sync your collection and publish your board with GitHub.</p>
      {config() ? (
        <a href="/api/auth/github" className="btn primary">
          Continue with GitHub
        </a>
      ) : (
        <p>
          GitHub sign-in is unavailable on this installation. Guest boards save
          in this browser.
        </p>
      )}
      <p>
        <Link href="/profile">Continue to my board →</Link>
      </p>
    </section>
  );
}
