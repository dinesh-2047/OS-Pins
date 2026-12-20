# OS Pins

Create, issue and claim developer badges for free. Arrange them on a sticker board and embed it in a profile README or website. Built with the Next.js App Router, React and JavaScript.

![OS Pins gallery](docs/desktop.png)

## Run locally

Use Node.js 24 LTS and npm. The minimum supported Node version is 22.13.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Guest mode requires no credentials. Browse and filter 20 designs, add pins manually or check public activity on GitHub and DEV, then arrange your collection under **My board**. Gallery pins are self-selected. Issued awards link to separate verification records. Share a snapshot, copy an iframe, or export a PNG.

[Mobile layout](docs/mobile.png) · [GitHub sign-in setup](docs/authentication.md) · [Contributing](CONTRIBUTING.md)

## Issue and claim

Configure [GitHub OAuth](docs/authentication.md) for identity. In **Badge studio**, choose a symbol, shape and color or upload a PNG, JPEG or WebP up to 2 MB and 16 megapixels. The server normalizes uploads to 512px WebP. Guest users can preview designs and download them.

![Badge studio](docs/studio.png)

Create a badge with its criteria. Generate an invitation for one GitHub username or a link for up to 10,000 distinct accounts. Distribute invitation URLs privately. Issuers can review recipients, close links and revoke awards. Each account can earn a design once. An award records who issued it and when it was claimed. OS Pins does not independently validate the issuer’s claims.

## Boards and embeds

![Board editor](docs/board.png)

Add claimed awards from **Earned badges**. A 1200 × 400 board supports up to 100 stickers. Drag, resize, rotate and stack them or reset the arrangement. To embed the board, publish under **Share**, choose Markdown, HTML or Iframe, then copy the generated snippet. For example, replace the host and login in this README snippet.

```md
[![OS Pins](https://example.org/board/username.png)](https://example.org/u/username)
```

The PNG updates with the board. Third-party proxies may cache older versions. The interactive iframe uses `/u/username?embed=1`. Individual award pages at `/badge/<id>` offer their own Markdown and LinkedIn links. Removing an award from a board leaves its verification page available. Revoking it disables the award image and marks the page revoked.

## Deployment

Run `npm run build` and `npm start` on a Node server. Use one instance with a persistent writable `.data/` directory for SQLite. Back it up with a SQLite-aware tool. For ephemeral or multi-instance hosting, migrate board and credential storage in `lib/server.js` and `lib/awards.mjs` to a shared database first. Place the app behind a reverse proxy that sets trusted forwarding headers and limits request sizes. Configure HTTPS for production.

Guest data stays in local storage. Signed-in boards save automatically. Publishing is opt-in. Community shows the latest 100 public boards. Public imports depend on upstream availability and rate limits. A GitHub lookup makes five requests and checks up to 100 owned repositories for stars.

## Checks

```sh
npm run lint
npm test
npm run build
```

For a browser smoke test, add two pins, drag, resize and rotate them, edit the display name and reload. Verify that a snapshot opens in a private window and the exported image excludes editing controls. With OAuth configured, check publishing and unpublishing against the public board URL.
