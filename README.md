# OS Pins

Issue developer badges from a personal account or a GitHub organization. Contributors receive awards on their profiles and choose which ones to display on a board or embed in a README. Built with the Next.js App Router and JavaScript.

![OS Pins](docs/desktop.png)

## Run locally

Use Node.js 24 LTS and npm. The minimum Node version is 22.13.

```sh
npm ci
cp .env.local.example .env.local
npm run dev
```

Open http://localhost:3000. Public boards, verification pages and the design preview work without sign-in. For issuance and receipt, complete [GitHub OAuth setup](docs/authentication.md). Configure SMTP for email notifications.

## Create and issue

1. In **Badge studio** choose your personal identity or a GitHub organization you administer. Organization access lasts an hour before a refresh is required. Other verified administrators of the same organization can manage its badges.
2. Choose a symbol, shape and color or upload a PNG, JPEG or WebP up to 2 MB and 16 megapixels. Add the badge name and criteria. Created designs are permanent.
3. Paste up to 100 email addresses or GitHub usernames in a batch, separated by commas, spaces or new lines. An account can issue to up to 300 recipients per hour. Only send awards to intended recipients.
4. Review **Direct awards** to check account matching and email status. Cancel a pending award or revoke a delivered one. The separate claim-link option supports events.

![Batch issuance](docs/issue.png)

## Receive and display

OS Pins automatically places matched awards in **My profile**. Recipients who have not signed in yet receive their awards at the next matching sign-in. Email recipients must verify the submitted address on GitHub. Usernames are matched to GitHub accounts. Duplicate awards and self-awards are blocked.

![Recipient profile](docs/profile.png)

**Add to board** is optional. Boards only accept active awards belonging to the signed-in recipient. A 1200 × 400 board supports 100 stickers. Drag, resize, rotate, layer or auto-arrange them. Removing one leaves the award on your profile. Revocation removes it from both places and marks its verification page revoked.

## Publish and embed

Under **Share**, publish and select Markdown, HTML, Iframe or PNG. Replace the example host and handle below with your deployed site and GitHub username.

```md
[![OS Pins](https://example.org/board/username.png)](https://example.org/u/username)
```

The interactive iframe uses `/u/username?embed=1`. Individual awards at `/badge/<id>` have Markdown and LinkedIn links. Cached images on third-party sites may take time to refresh. OS Pins records the issuer and recipient. It does not independently audit achievement criteria.

## Notification delivery

Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_FROM`, and your provider’s `SMTP_USER` and `SMTP_PASSWORD`. Use an authorized sender. Port 465 uses implicit TLS. Other remote ports require STARTTLS. The return link uses the origin of `GITHUB_CALLBACK_URL`.

Each notification has one recipient. Direct email targets receive a notification at the submitted address. For GitHub usernames the app uses an available verified account email or public GitHub contact. A private address is never inferred. When neither is available the notification waits for a verified address at sign-in. Public contacts alone cannot claim awards.

Next.js attempts queued notifications after issuance and sign-in when SMTP is configured. For durable retries, schedule `npm run mail` every minute in the project directory on the same persistent host. The worker reads `.env.local` or environment variables. Without SMTP the queue remains on disk. Failed attempts back off and can be retried manually after six attempts. SMTP acceptance does not guarantee inbox delivery.

## Deploy and test

Run `npm run build` and `npm start` on a single Node instance with persistent writable storage at `.data/`. Protect and back up the SQLite database, which includes recipient data. Configure HTTPS, a trusted reverse proxy that overwrites forwarding headers and a request body limit of 3 MB. Migrate storage to a shared database before using ephemeral or multi-instance hosting.

```sh
npm run lint
npm test
npm run build
```

[Mobile layout](docs/mobile.png) · [Studio](docs/studio.png) · [Contributing](CONTRIBUTING.md)
