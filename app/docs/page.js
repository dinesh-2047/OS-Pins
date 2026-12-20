import Link from "next/link";
export default function Docs() {
  return (
    <section className="wrap copy">
      <h1>How it works</h1>
      <h2>Issue a badge</h2>
      <p>
        In <Link href="/studio">Badge studio</Link>, pick a symbol, shape and
        color or upload a PNG, JPEG or WebP under 2 MB. Use a square image with
        a transparent background for a sticker effect. Anyone can download the
        design. Sign in before creating badges to issue them under your GitHub
        username.
      </p>
      <p>
        Describe what earns the badge. Check the preview before creating it
        because issued designs are permanent. Enter a GitHub username for a
        private invitation, or leave it blank and choose how many accounts can
        claim the link. Share the link directly with recipients.
      </p>
      <p>
        Under My badges, close a link to stop new claims. To invalidate a
        specific award permanently, open Recipients and choose Revoke. Its
        verification page will show the revoked status.
      </p>
      <h2>Claim and verify</h2>
      <p>
        Open an invitation and sign in with GitHub. Claiming creates a
        verification page showing your username, the issuer, date and criteria.
        Copy its link or Markdown, add it to LinkedIn, or put the badge on{" "}
        <Link href="/profile">your board</Link>. Each account can claim a design
        once.
      </p>
      <p>
        Check the issuer’s GitHub identity before relying on an award. Anyone
        can design badges. <Link href="/#pins">Gallery pins</Link> and suggested
        imports are self-selected decorations without an issuer.
      </p>
      <h2>Arrange your board</h2>
      <p>
        Drag stickers or focus one and press the arrow keys. Hold Shift to move
        faster. Use the sticker selector to reach overlapping items. Change
        size, rotation and stacking order or use Auto-arrange to reset
        positions. Removing a sticker keeps the award in Earned badges.
      </p>
      <p>
        Guests save changes locally. After signing in you can copy guest pins to
        your account. Import checks public GitHub activity and up to 100 owned
        repositories, or your public DEV articles. Provider rate limits apply.
      </p>
      <h2>Embed on GitHub or GitLab</h2>
      <p>
        Choose Share and publish your board. Select Markdown, copy it and paste
        it into your profile README.md. The image links to your public board.
        Visitors can select stickers there to verify awards. Cached images may
        take time to refresh.
      </p>
      <h2>Embed on a website</h2>
      <p>
        Choose HTML for a linked image or Iframe for an interactive board. PNG
        provides a direct image URL. Unpublishing removes the live board and
        image from OS Pins. Snapshot links and downloaded images remain
        available to their recipients.
      </p>
    </section>
  );
}
