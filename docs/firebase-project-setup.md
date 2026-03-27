# Firebase Project Setup

This checklist describes what should be created manually in Firebase before wiring the app.

## What To Create

- one Firebase project
- one web app for `apps/web`
- Cloud Firestore database
- Authentication
- Firebase Hosting

If you want to keep the project completely free, do not enable a billing account and do not plan around Cloud Functions or App Hosting.

## Recommended Naming

- Firebase project display name: `locker-system`
- project id: choose a stable lowercase id, for example `locker-system-kfu`
- web app nickname: `locker-web`

## Manual Setup Checklist

### 1. Create the Firebase project

- open Firebase console
- create a new project
- enter the project name
- analytics can be disabled for this stage unless you specifically need it

### 2. Register the web app

- inside project overview click the web app icon
- create the web app with nickname `locker-web`
- copy the Firebase config object

You will later place the config values into `.env.local` for `apps/web`.

### 3. Create Firestore database

- open `Build -> Firestore Database`
- create database
- choose the region carefully
- start with locked-down rules, not open public writes

Suggested region:

- pick the region closest to your users and backend execution
- keep Firestore and Functions in the same region when possible

### 4. Enable Authentication

For the current stage:

- enable a simple provider for admin login
- the easiest option is `Google`

Telegram auth is not needed yet.

### 5. Prepare Hosting choice

Choose one:

- `Firebase Hosting` with static export from `apps/web`
- `Cloudflare Pages` with static export from `apps/web`
- `Vercel Hobby` with static or Next deployment
- personal server with Nginx

### 6. Install Firebase CLI locally

```bash
npm install -g firebase-tools
firebase login
firebase use --add
```

### 7. Link the local repo

From the monorepo root:

```bash
firebase init
```

At this stage you will likely want:

- Firestore
- Functions
- Hosting or App Hosting, depending on your deployment choice

## Local Environment Variables

Planned variables for `apps/web/.env.local`:

```bash
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
```

Add later if needed:

```bash
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=
```

## Suggested First Firestore Collections

- `cells`
- `publicCells`
- `events`

## First Seed Data

Create a starter locker layout:

- 4 to 6 cells is enough for the first integration
- include several sizes: `S`, `M`, `L`, `XL`
- include statuses: `free`, `occupied`, `maintenance`

## What To Avoid Right Now

- do not enable Telegram auth first
- do not start with open Firestore rules
- do not let the client directly assign lockers
- do not build billing before the basic storage lifecycle works

## Free Hosting Notes

For a completely free Firebase deployment:

- keep `apps/web` as a static export
- deploy the generated static output to Firebase Hosting
- treat Firebase config values as public client config, not server secrets

If you later need private server-side secrets, you will need either:

- a paid Firebase backend path
- another server platform
- your own server
