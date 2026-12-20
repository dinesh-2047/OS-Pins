export default function Privacy() {
  return (
    <section className="wrap copy">
      <h1>Privacy policy</h1>
      <h2>Your data</h2>
      <p>
        Guest boards stay in your browser. When you sign in, we use your GitHub
        ID and login to save your board on the server. We discard the GitHub
        access token after fetching your identity. Imports send the username you
        enter to GitHub or DEV to check public activity.
      </p>
      <h2>Sharing</h2>
      <p>
        Publishing lists your GitHub login, display name, bio and pins publicly.
        Unpublish in the Share menu to remove your listing. Snapshot links
        contain a copy of the board, including its name and bio. Copies cannot
        be revoked.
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
