# GitHub sign-in

1. Register a [GitHub OAuth App](https://github.com/settings/developers). Use `http://localhost:3000` as the local homepage and `http://localhost:3000/api/auth/callback` as the authorization callback.
2. Copy `.env.local.example` to `.env.local`. Set the client ID, secret and exact callback URL. Generate a unique session secret with `openssl rand -hex 32`. Never commit credentials.
3. Restart Next.js. Use a separate OAuth app with an HTTPS callback for production. The callback URL also controls the return origin and Secure cookie flag.

## Matching recipients

GitHub OAuth requests `user:email` and `read:org`. The server verifies a ten-minute state cookie and retrieves the numeric ID, username, up to 100 email addresses and up to 100 active organization memberships. Only verified addresses and active administrator roles are used. The access token is discarded. Existing users must sign in again to refresh these records after upgrading.

Organization admins can issue as their organization for one hour after the check. Use **Refresh GitHub organizations** in the studio to reauthorize. If an organization restricts OAuth apps, an admin may need to approve access in GitHub. Personal issuance remains available when membership lookup is unavailable.

GitHub usernames are matched to known accounts or resolved through the public GitHub API when available. A resolved numeric ID takes precedence over later username changes. When lookup is unavailable, unmatched handles wait for a matching sign-in. A verified email match is required to receive an award sent to an email address.

A signed HTTP-only SameSite=Lax session expires after 30 days. Signing out clears it on this device. Rotating the session secret invalidates existing sessions. The database stores contacts and pending deliveries. Never commit it or copy real recipient lists into test fixtures.
