import Link from "next/link";
export default function Docs() {
  return (
    <section className="wrap copy">
      <h1>How it works</h1>
      <h2>1. Collect pins</h2>
      <p>
        <Link href="/#pins">Explore pins</Link> and select a design to see its
        milestone. Use the plus button to add it. Collections are self-curated
        and do not certify achievements.
      </p>
      <p>
        Import checks public GitHub repositories, stars on the first 100 owned
        repositories, pull requests, issues, commits and followers, or published
        articles on DEV. Private activity is excluded. Providers may temporarily
        limit requests.
      </p>
      <h2>2. Make it yours</h2>
      <p>
        Open <Link href="/profile">My board</Link> to edit your display name,
        bio and color. Move pins with the arrows or remove them with the cross.
        Guests save changes in this browser. After signing in you can copy guest
        pins into your account.
      </p>
      <h2>3. Share your board</h2>
      <p>
        Choose Share to download an image or copy a snapshot link or embed.
        Signed-in members can publish a live board in Community. Removing the
        final pin also unpublishes it.
      </p>
    </section>
  );
}
