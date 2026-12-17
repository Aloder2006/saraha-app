# Saraha App

Anonymous messaging API built during the Route Node.js diploma, collected here in one repository with each stage kept as its own version folder.

## Versions

- `v1-session1` — Session 1: project setup, auth, OTP, messages.
- `v2-session3` — Session 3: password hashing, JWT tokens, error handling.
- `v3-session4` — Session 4: request validation with Zod.
- `v4-session5-google` — Session 5 (latest): login with Google.

The latest version is `v4-session5-google`.

## Run the latest version

```bash
cd v4-session5-google
npm install
npm run dev
```

Environment variables are read from a local `.env` file (database connection, JWT secret, email and Google credentials). No secrets are committed to this repository.
