# OS Pins

Collect developer milestones on a customizable pinboard. Built with the Next.js App Router, React and JavaScript.

![OS Pins gallery](docs/desktop.png)

## Run locally

Use Node.js 24 LTS and npm. The minimum supported Node version is 22.13.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Guest mode requires no credentials. Browse and filter 20 designs, add pins manually or check public activity on GitHub and DEV, then arrange your collection under **My board**. Boards are self-curated. Share a snapshot, copy an iframe, or export a PNG.

[Mobile layout](docs/mobile.png) · [GitHub sign-in setup](docs/authentication.md) · [Contributing](CONTRIBUTING.md)

## Deployment

Run `npm run build` and `npm start` on a Node server. Use one instance with a persistent writable `.data/` directory for SQLite. Back it up with a SQLite-aware tool. For ephemeral or multi-instance hosting, migrate the three board queries in `lib/server.js` to a shared database first. Place the app behind a reverse proxy that sets trusted forwarding headers and limits request sizes. Configure HTTPS for production.

Guest data stays in local storage. Signed-in boards save automatically. Publishing is opt-in. Community shows the latest 100 public boards. Public imports depend on upstream availability and rate limits. A GitHub lookup makes five requests and checks up to 100 owned repositories for stars.

## Checks

```sh
npm run lint
npm test
npm run build
```

For a browser smoke test, add two pins, reorder them, edit the display name and reload. Verify that a snapshot opens in a private window and the exported image excludes editing controls. With OAuth configured, check publishing and unpublishing against the public board URL.
