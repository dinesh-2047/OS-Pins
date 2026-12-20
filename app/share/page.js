import Link from "next/link";
export default function Share() {
  return (
    <section className="wrap center">
      <h1>Snapshot retired</h1>
      <p>
        OS Pins now displays only awards received from issuers. Ask the
        recipient for their published board link.
      </p>
      <Link className="btn" href="/community">
        View public boards
      </Link>
    </section>
  );
}
