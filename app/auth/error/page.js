import Link from "next/link";
export default function ErrorPage() {
  return (
    <section className="center">
      <h1>Sign-in failed</h1>
      <p>Your request expired or GitHub could not authorize it.</p>
      <Link className="btn primary" href="/signin">
        Try again
      </Link>
    </section>
  );
}
