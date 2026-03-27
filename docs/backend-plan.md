# Backend Integration Plan

This document describes the target backend architecture for the locker system monorepo.

## Goals

- Use one Firebase project as the single backend environment
- Keep business rules on the server, not in the web client
- Support three clients over time:
  - public visualization page
  - admin panel
  - Telegram Mini App
- Preserve a clean path from MVP to a production-ready backend

## Free-only Constraint

If the project must stay strictly free:

- use the Firebase `Spark` plan only
- do not rely on `Cloud Functions`
- do not rely on `App Hosting`
- do not rely on Next.js SSR or dynamic server routes
- deploy only static assets to `Firebase Hosting`

This changes the architecture:

- `apps/web` must be a static export
- public and admin pages read Firestore directly from the client
- admin writes can also go directly from the client, guarded by Auth + Firestore Rules
- user-facing secure storage allocation should be postponed until a trusted backend exists

In other words:

- public visualization and a simple admin panel are realistic at zero cost
- a fully trusted multi-user locker allocation flow is not realistic without some server-side component

## Monorepo Responsibilities

```text
apps/
  web/          # public page and admin panel
  miniapp/      # Telegram Mini App client
packages/
  backend/      # Firebase config, shared domain logic, server contracts
```

At the current stage:

- `apps/web` reads locker state from Firestore
- `packages/backend` becomes the home for backend contracts, Firebase Admin setup, function handlers, validation, and domain logic
- `apps/miniapp` is integrated later

## Recommended Firebase Services

- `Authentication`
  - admin sign-in
  - later: Telegram user sign-in through custom token flow
- `Cloud Firestore`
  - source of truth for cells, storages, balances, audit log
- `Firebase Hosting` or `Firebase App Hosting`
  - deploy `apps/web`
- `Firebase Emulator Suite`
  - local testing for Firestore, Auth, and Functions
- `Cloud Logging`
  - backend diagnostics

Optional later:

- `Cloud Storage`
  - reports, exports, attachments
- `BigQuery`
  - analytics and aggregated reporting

When staying fully free, reduce this list to:

- `Authentication`
- `Cloud Firestore`
- `Firebase Hosting`
- `Firebase Emulator Suite`

## Domain Model

### `users`

Purpose:
- end users of the locker system
- admin operators

Suggested fields:

```ts
type UserRole = "user" | "admin";

type UserDocument = {
  telegramId?: string;
  displayName: string;
  role: UserRole;
  balance: number;
  isActive: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
};
```

### `cells`

Purpose:
- physical or virtual locker units

Suggested fields:

```ts
type LockerSize = "S" | "M" | "L" | "XL";
type CellStatus = "free" | "occupied" | "maintenance" | "blocked";

type CellDocument = {
  code: string;
  size: LockerSize;
  status: CellStatus;
  location: {
    zone: string;
    row: number;
    column: number;
  };
  currentStorageId: string | null;
  openedAt?: Timestamp | null;
  createdAt: Timestamp;
  updatedAt: Timestamp;
};
```

### `storages`

Purpose:
- storage sessions created by users

Suggested fields:

```ts
type StorageStatus = "pending" | "active" | "finished" | "cancelled" | "expired";

type StorageDocument = {
  userId: string;
  cellId: string;
  requestedSize: LockerSize;
  allocatedSize: LockerSize;
  status: StorageStatus;
  startedAt: Timestamp;
  finishedAt?: Timestamp | null;
  durationMinutes?: number | null;
  priceAmount: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
};
```

### `transactions`

Purpose:
- billing and balance movement

Suggested fields:

```ts
type TransactionType = "topup" | "charge" | "refund" | "adjustment";

type TransactionDocument = {
  userId: string;
  storageId?: string | null;
  type: TransactionType;
  amount: number;
  currency: "RUB";
  createdBy: string;
  createdAt: Timestamp;
};
```

### `events`

Purpose:
- immutable audit trail

Suggested fields:

```ts
type EventType =
  | "cell_created"
  | "cell_status_changed"
  | "storage_started"
  | "storage_finished"
  | "storage_cancelled"
  | "balance_changed";

type EventDocument = {
  type: EventType;
  actorId: string;
  entityId: string;
  entityType: "cell" | "storage" | "user" | "transaction";
  payload: Record<string, unknown>;
  createdAt: Timestamp;
};
```

## Write-side Use Cases

In the production-grade design, all state-changing operations should be executed through Cloud Functions, not directly from the client.

In the zero-cost design, admin-only writes may go directly through the client SDK and be constrained by Firestore Rules.

### Admin use cases

- `adminCreateCell`
- `adminUpdateCellStatus`
- `adminForceFinishStorage`
- `adminAdjustBalance`
- `adminSeedLayout`

### User use cases

- `startStorage`
- `finishStorage`
- `getMyActiveStorage`

### Future Telegram use cases

- `exchangeTelegramInitDataForFirebaseToken`
- `syncTelegramProfile`

## Core Allocation Rule

When a user requests a locker size:

- request `S`: search `S`, then `M`, then `L`, then `XL`
- request `M`: search `M`, then `L`, then `XL`
- request `L`: search `L`, then `XL`
- request `XL`: search `XL`

Selection must happen in a transaction:

1. read candidate free cells
2. choose the smallest acceptable cell
3. create storage record
4. mark the cell as occupied
5. append audit event

This transaction is the most important anti-race-condition mechanism in the system.

## API Strategy

Use HTTPS callable functions or HTTPS endpoints for all mutations.

Recommended first set:

- `startStorage`
- `finishStorage`
- `adminUpdateCellStatus`
- `adminSeedLayout`

Read strategy:

- simple read queries can go directly from the client to Firestore
- privileged reads stay behind admin-only rules
- aggregated dashboards can later move to materialized stats documents

If the project stays fully free, replace this with:

- direct Firestore reads from the client
- direct admin writes from the client
- no callable functions
- no secret server-side execution layer

## Security Model

### Roles

- anonymous public user
  - can read only safe locker visualization fields
- authenticated admin
  - can read and update operational data
- authenticated app user
  - later, can read only own data

### Firestore access rules

Public page:
- read-only access to a sanitized projection of cells

Admin page:
- read access to operational collections
- no direct write access from client for critical workflows

Mini App:
- read own profile, own storages, own transactions
- write through functions only

### Recommended split for public reads

Do not expose the raw `cells` collection publicly if it later contains internal metadata.

Use one of these patterns:

1. keep a dedicated `publicCells` collection
2. keep `cells`, but store only public-safe fields there and move sensitive details elsewhere

For this project, pattern `1` is cleaner.

## Suggested Backend Package Structure

```text
packages/backend/
  src/
    config/
      firebase-admin.ts
      firebase-client.ts
    domain/
      locker.ts
      storage.ts
      billing.ts
    contracts/
      cells.ts
      storages.ts
      users.ts
    validation/
      start-storage.ts
      update-cell-status.ts
    repositories/
      cells-repository.ts
      storages-repository.ts
      users-repository.ts
      events-repository.ts
    use-cases/
      start-storage.ts
      finish-storage.ts
      admin-update-cell-status.ts
    functions/
      http/
        start-storage.ts
        finish-storage.ts
        admin-update-cell-status.ts
      index.ts
```

## Delivery Phases

### Phase 1. Firebase foundation

- create Firebase project
- register web app
- enable Firestore
- enable Authentication
- connect local repo with Firebase CLI
- add env variables to `apps/web`

### Phase 2. Read model for web

- create `publicCells` collection
- connect `apps/web` to Firestore
- replace mock data with live reads
- show cell grid on `/`
- show admin read-only dashboard on `/admin`

### Phase 3. Admin write workflows

- implement client-side `adminSeedLayout`
- implement client-side `adminUpdateCellStatus`
- add basic admin auth
- add audit log writes

### Phase 4. Storage lifecycle

- postpone trusted `startStorage`
- postpone trusted `finishStorage`
- create `storages` and `events`
- if needed for demo, keep storage creation admin-driven only

### Phase 5. Billing and reporting

- implement `transactions`
- derive occupancy stats
- add admin dashboard cards and charts

### Phase 6. Telegram integration

- implement Telegram auth exchange
- expose user-specific storage and balance flows

## MVP Scope Recommendation

For the first backend milestone, keep scope narrow:

- Firestore collections:
  - `cells`
  - `publicCells`
  - `events`
- one admin account
- one seed script or function for initial locker layout
- public read page
- admin read page
- one admin mutation: status change

Do not build billing or Telegram auth before the web read/write foundation is stable.

For the no-cost path, the recommended MVP is even narrower:

- public live visualization
- admin login
- admin read-only dashboard
- admin can change cell status
- no user self-service locker assignment yet

## Risks

- direct client writes can create race conditions
- public rules can accidentally expose internal data
- analytics queries over raw Firestore data become expensive and awkward over time
- Telegram auth should not be mixed into the first infrastructure milestone

## Immediate Next Task

The next implementation step should be:

1. add Firebase SDK setup to `apps/web`
2. add Firestore read integration for `publicCells`
3. define initial Firestore rules for public read and admin-only access
4. add Firebase project config variables
