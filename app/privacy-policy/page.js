export default function Privacy() {
  return (
    <section className="wrap copy">
      <h1>Privacy policy</h1>
      <h2>Your data</h2>
      <p>
        When you sign in, we store your GitHub ID, username and verified email
        addresses to match awards. We check organization administrator roles and
        discard the GitHub access token. We may look up a recipient’s public
        GitHub ID and contact address for email delivery.
      </p>
      <h2>Badge notifications</h2>
      <p>
        Issuers provide usernames or email addresses. We store the submitted
        recipients, match them to accounts and send individual notifications
        through the host’s mail provider. Issuers can see the identifiers they
        submitted, delivery status and awarded GitHub usernames. Verified
        addresses from your account are not shown on public boards or
        certificates.
      </p>
      <h2>Badges and invitations</h2>
      <p>
        We store badge artwork, criteria, issuer details, invitation limits and
        optional recipient usernames. Treat invitation URLs as private. The
        issuer sees who claimed a badge. Anyone with the verification link can
        see the issuer and recipient usernames, artwork, criteria, date and
        revocation status. Removing an award from a board does not delete that
        record.
      </p>
      <h2>Sharing</h2>
      <p>
        Publishing lists your GitHub login, display name, bio and pins publicly.
        Unpublish in the Share menu to remove your listing. Downloaded images
        cannot be recalled. Third-party sites may cache images after
        unpublishing.
      </p>
      <h2>Retention</h2>
      <p>
        Saved boards persist until removed. For access or deletion requests,{" "}
        <a href="mailto:contact@ospins.dev">contact us</a> with your GitHub
        username.
      </p>
    </section>
  );
}
