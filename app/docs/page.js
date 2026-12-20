import Link from "next/link";
export default function Docs() {
  return (
    <section className="wrap copy">
      <h1>How it works</h1>
      <h2>Issue a badge</h2>
      <p>
        Sign in and open <Link href="/studio">Badge studio</Link>. Choose your
        own username or a GitHub organization you administer. Refresh
        organization access if your team is missing. Pick a symbol, shape and
        color or upload PNG, JPEG or WebP artwork under 2 MB. Check your design
        and criteria before creating a badge. They become permanent.
      </p>
      <p>
        Choose Issue badge. Paste up to 100 email addresses and GitHub usernames
        separated by commas or new lines. Matched accounts receive awards
        automatically. Use Direct awards to check email status or cancel an
        unmatched award. You can also create a claim link for an event. You
        cannot award or claim your own badge.
      </p>
      <p>
        To revoke an award, open Recipients and choose Revoke. This removes the
        badge from the recipient’s profile and board. Its verification page will
        show the revoked status.
      </p>
      <h2>Receive an award</h2>
      <p>
        Look in <Link href="/profile">My profile</Link>. Sign in with the
        matching GitHub account. For awards sent by email, the address must be
        verified on GitHub. Sign in again after adding an address. If the issuer
        sent a claim link, open it and choose Claim badge.
      </p>
      <p>
        Notifications go to the submitted email or an available GitHub contact
        address. If no address is available, delivery waits until sign-in with a
        verified address. A private email is never revealed on your certificate.
      </p>
      <p>
        Check the issuer and award details using Verify. You can copy a
        verification link, add the credential to LinkedIn, or choose Add to
        board. Only badges issued to you can appear on your board.
      </p>
      <h2>Arrange your board</h2>
      <p>
        Drag stickers or focus one and press the arrow keys. Hold Shift to move
        faster. Use the sticker selector to reach overlapping items. Change
        size, rotation and stacking order or use Auto-arrange to reset
        positions. Removing a sticker keeps the award in Earned badges.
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
        image from OS Pins. Downloaded images remain available to their
        recipients.
      </p>
    </section>
  );
}
