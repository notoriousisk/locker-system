# Locker System Monorepo

Monorepo for a digital locker storage system with three application areas:

- `apps/web`: Next.js application with public visualization and admin panel routes
- `apps/miniapp`: Telegram Mini App placeholder for the user flow
- `packages/backend`: backend package for Firebase and business logic

## Quick start

1. Install dependencies:

```bash
pnpm install
```

2. Run the web application:

```bash
pnpm dev:web
```

3. Open:

- public page: `http://localhost:3000/`
- admin page: `http://localhost:3000/admin`

## Monorepo layout

```text
apps/
  web/       # public page + admin page in one Next app
  miniapp/   # Telegram Mini App placeholder
packages/
  backend/   # Firebase backend package placeholder
```

## Deployment outline

- `apps/web` can be deployed as a single Next.js application
- `packages/backend` can later be wired to Firebase Functions
- `apps/miniapp` can later be deployed as a separate static app and opened from Telegram

