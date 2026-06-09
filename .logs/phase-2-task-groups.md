# Phase 2 Task Groups

## Phase Goal

Add email-and-password authentication and route protection so authenticated users can register, login, logout, and access protected routes while guests are redirected to `/login`.

## Current Repository State

- Phase 0 (repo foundation), Phase 1 (Firebase baseline), and Phase 1.5 (Firebase emulator baseline) are complete and verified.
- `firebaseApp`, `firebaseAuth`, `firestoreDatabase` are initialized in `src/lib/firebase/firebase.ts`.
- `firebase-auth.ts` re-exports `firebaseAuth` as `auth`.
- `loadFirebaseEnv` is fully tested.
- `App.tsx` renders a bare placeholder; no router, no pages, no auth components exist.
- No Zustand, TanStack Query providers are mounted yet.
- `@/components/ui/button.tsx` exists (shadcn/ui).
- `@/features/auth/` folder structure exists but is empty.
- `@/lib/storage/` is empty.
- Git: on `main`, latest commit `9fcf24d`. Clean working tree.

# Task Groups

### Group 1 — Router, App Shell, and Providers

**Purpose**
Lay the foundational wiring: React Router with route protection, TanStack Query provider, and the app-level provider tree. This enables all later groups to render routed pages.

**Depends on**
none

**Files likely touched**
- `src/app/router.tsx` (create)
- `src/app/providers.tsx` (create)
- `src/app/query-client.ts` (create)
- `src/app.tsx` (rewrite)
- `src/main.tsx` (edit)

**Implementation**
1. Create `src/app/query-client.ts` — TanStack Query `QueryClient` with default config.
2. Create `src/app/providers.tsx` — `QueryClientProvider` wrapper returning `children`.
3. Create `src/app/router.tsx` — `createBrowserRouter` with a minimal `/` route.
4. Create new `src/app.tsx` — renders `QueryClientProvider` -> `RouterProvider` -> children in a minimal shell.
5. Update `src/main.tsx` — mount the new `App`.

**Verification**
- `npm run format`, `npm run lint`, `npm run typecheck`, `npm run build`: passed

**Suggested commit**
`chore(app): add router, providers, and app shell`

### Group 2 — Auth-State Hook and Protected Route

**Purpose**
Add the auth-state tracking layer: a hook that reads `onAuthStateChanged`, exposes user/loading, and a `<ProtectedRoute>` component that redirects guests to `/login`.

**Depends on**
Group 1

**Files likely touched**
- `src/features/auth/hooks/use-auth-state.ts` (create)
- `src/app/protected-route.tsx` (create)
- `src/app/router.tsx` (edit)

**Implementation**
1. Create `src/features/auth/hooks/use-auth-state.ts` — subscribe to `onAuthStateChanged`, return `{ user, loading, error }`.
2. Create `src/app/protected-route.tsx` — while loading show spinner; if unauthenticated navigate to `/login`; if authenticated render children.
3. Update `src/app/router.tsx` — wrap protected routes (`/`, `/dashboard`, `/parsing/new`, `/history`, `/history/:parsingId`) with `ProtectedRoute`.

**Verification**
- `npm run format`, `npm run lint`, `npm run typecheck`, `npm run build`: passed

**Suggested commit**
`feat(auth): add auth-state hook and protected-route guard`

### Group 3 — Auth Pages and Actions

**Purpose**
Build login and register pages with email+password forms, "Remember me" checkbox, logout action, and friendly error messages.

**Depends on**
Group 2

**Files likely touched**
- `src/features/auth/lib/auth-actions.ts` (create)
- `src/features/auth/hooks/use-logout.ts` (create)
- `src/features/auth/components/login-form.tsx` (create)
- `src/features/auth/components/register-form.tsx` (create)
- `src/pages/login-page.tsx` (create)
- `src/pages/register-page.tsx` (create)

**Implementation**
1. `src/features/auth/lib/auth-actions.ts` — wrap `createUserWithEmailAndPassword` and `signInWithEmailAndPassword` with friendly error mapping.
2. `src/features/auth/hooks/use-logout.ts` — call `signOut`, navigate to `/login`.
3. `src/features/auth/components/login-form.tsx` — email, password, "Remember me" checkbox (controls `setPersistence`), submit to `/dashboard`.
4. `src/features/auth/components/register-form.tsx` — email, password, confirm-password, client-side validation, submit to `/dashboard`.
5. `src/pages/login-page.tsx` — centered card with `<LoginForm />`.
6. `src/pages/register-page.tsx` — centered card with `<RegisterForm />` + link to `/login`.

**Verification**
- `npm run format`, `npm run lint`, `npm run typecheck`, `npm run build`: passed

**Suggested commit**
`feat(auth): add login, register pages with email/password`

## Parallelization Notes

### Safe parallel read-only work
- Reading existing `src/features/auth/` for conventions
- Reading Firebase singleton code

### Must remain sequential
- Group 2 depends on Group 1
- Group 3 depends on Group 2
- No new dependencies to install

## Recommended Starting Group

**Group 1 — Router, App Shell, and Providers**

Smallest first group that unblocks everything else. No auth logic needed, just sets up the provider tree and router.
