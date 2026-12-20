import Link from "next/link";
import { config } from "@/lib/server";
import { Pin } from "@/components/Art";
export const dynamic = "force-dynamic";
export default function Signin() {
  return (
    <section className="wrap center">
      <Pin id={2} />
      <h1>Sign in to OS Pins</h1>
      <p>
        GitHub verifies your username, email addresses and organization roles so
        OS Pins can match awards and check issuer permissions.
      </p>
      {config() ? (
        <a href="/api/auth/github" className="btn primary">
          Continue with GitHub
        </a>
      ) : (
        <p>
          GitHub sign-in is unavailable on this installation. The host must
          configure GitHub OAuth.
        </p>
      )}
      <p>
        <Link href="/">Back to home →</Link>
      </p>
    </section>
  );
}
