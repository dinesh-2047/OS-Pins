# GitHub sign-in

1. Register a [GitHub OAuth App](https://github.com/settings/developers). Use `http://localhost:3000` as the local homepage and `http://localhost:3000/api/auth/callback` as the authorization callback.
2. Copy `.env.local.example` to `.env.local`. Set the client ID, secret and exact callback URL. Generate a unique session secret with `openssl rand -hex 32`. Never commit credentials.
3. Restart Next.js. Use a separate OAuth app with an HTTPS callback for production. The callback URL also controls the return origin and Secure cookie flag.

Both registration and returning users follow the same GitHub flow. The server checks a ten-minute state cookie before exchanging the code, reads the user ID and login, and discards the access token. No additional OAuth scopes are requested.

A signed, HTTP-only SameSite=Lax session cookie expires after 30 days. Sign-out clears it on this device. Rotating the session secret invalidates all sessions. SQLite stores boards by numeric GitHub ID. Guest pins can be copied into an account explicitly. This leaves the local guest copy in place.

The in-process limiter allows ten requests per IP per 15 minutes for sign-in initiation and imports. Configure the reverse proxy to overwrite client-supplied forwarding headers.
