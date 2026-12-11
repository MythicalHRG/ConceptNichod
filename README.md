# ConceptNichod

ConceptNichod is an AI-assisted learning and concept-practice application built with Next.js, React, MongoDB/Mongoose, OpenRouter, and Sarvam AI.

## Development

- Node.js version compatible with Next.js 16.
- Install dependencies with `npm ci`.
- Run `npm run dev` for local development.
- Run `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` before publishing.

## Required environment variables

Configure secrets in the deployment provider's environment settings. Never commit a populated `.env` file or paste secrets into issues or chat.

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | MongoDB Atlas connection string. |
| `SESSION_SECRET` | Dedicated session-signing secret; use at least 32 random bytes. Do not reuse `ENCRYPTION_SECRET_KEY`. |
| `OTP_HASH_SECRET` | Optional dedicated 32+ byte HMAC key for OTP digests; if absent, the configured `SESSION_SECRET` is used. |
| `PLATFORM_OWNER_EMAIL` | Owner account email used by privileged account setup and contact flows. |
| `DEFAULT_DONATION_UPI_ID` | Official fallback UPI VPA displayed by the manual donation workflow. |
| `CRON_SECRET` | Bearer secret for the scheduled cleanup endpoint. |
| `OPENROUTER_API_KEY` or `OPENROUTER_API_KEY_1`…`OPENROUTER_API_KEY_10` | Server-side AI provider keys. Optional `OPENROUTER_API_KEYS` accepts a comma-separated pool. |
| `SARVAM_API_KEY` | Server-side Sarvam speech-generation key. |
| `UPLOADTHING_TOKEN`, `UPLOADTHING_SECRET`, `UPLOADTHING_APP_ID` | UploadThing server configuration. |
| `EMAIL_SERVER_USER`, `EMAIL_SERVER_PASSWORD` | SMTP/Gmail sender credentials for verification email. |
| `NEXT_PUBLIC_PRIVACY_CONTACT_EMAIL` | Public contact address for privacy and data requests. |

Set any additional provider variables referenced by the source code in the appropriate environment. Keep development, preview, and production secrets separate.

## Secret rotation

1. Generate a new random secret in the provider dashboard; never reuse a password or another application's key.
2. Update the corresponding deployment environment variable and redeploy.
3. For `SESSION_SECRET`, expect existing signed sessions to become invalid and users to sign in again.
4. Rotate provider API keys at the provider first, then update deployment settings; revoke the old key and review usage/billing logs.
5. If a secret was committed, treat it as compromised: revoke it immediately, rotate it, and review repository history and provider logs. Removing a value from the latest commit does not remove it from Git history.

## Security and privacy

- Report vulnerabilities through GitHub's private security advisory workflow: https://github.com/MythicalHRG/ConceptNichod/security/advisories/new
- Privacy and Terms: `/privacy` and `/terms`.
- The public donation workflow is manual UPI reconciliation; pending submissions are not public patrons until owner verification.
- Never submit passwords, OTPs, UPI PINs, or bank credentials as learning content.

## Deployment checklist

- Configure and verify all production environment variables.
- Restrict MongoDB Atlas network access and enable automated backups.
- Enable 2FA on GitHub, Vercel, MongoDB Atlas, UploadThing, OpenRouter, and email.
- Enable branch protection on `main` and require `ci.yml` and `security-and-hygiene.yml` checks.
- Set provider spend caps and review billing alerts.
- Have the Privacy Policy, Terms, child-consent workflow, and data-retention practices reviewed before public launch.
