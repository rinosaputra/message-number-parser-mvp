# Phase 2 Task Groups

## Phase Goal

Add email-and-password authentication and route protection so authenticated users can register, login, logout, and access protected routes while guests are redirected to `/login`. Single application-level Firebase Auth subscription, friendly errors, Remember-me persistence, and TanStack Query cache cleanup on logout.

## Source Checklist Traceability

| ROADMAP.md requirement                                   | Task group                | Verification                                                                     |
| -------------------------------------------------------- | ------------------------- | -------------------------------------------------------------------------------- |
| Single app-level Firebase Auth provider                  | Group 2                   | `useAuth()` called from many components returns the same `user` reference        |
| Subscribe to `onAuthStateChanged`                        | Group 2                   | One `onAuthStateChanged` listener mounted at app start; `unsubscribe` on unmount |
| Auth hydration loading state                             | Group 2                   | Reloading the app shows a loading state instead of redirect flicker              |
| Protected-route guard                                    | Group 2                   | Visiting `/dashboard` while signed out lands on `/login`                         |
| Public-only-route guard                                  | Group 2                   | Visiting `/login` while signed in lands on `/dashboard`                          |
| Redirect guest users to `/login`                         | Group 2                   | Manual browser check                                                             |
| Redirect authed users away from `/login` and `/register` | Group 2                   | Manual browser check                                                             |
| Register page                                            | Group 3                   | `createUserWithEmailAndPassword` from Auth Emulator succeeds                     |
| Login page                                               | Group 3                   | `signInWithEmailAndPassword` from Auth Emulator succeeds                         |
| Logout flow                                              | Group 4                   | `signOut` returns to `/login`; `queryClient.clear()` runs                        |
| Remember me                                              | Group 3                   | Unchecked refresh kills session; checked refresh keeps session                   |
| `browserLocalPersistence`                                | Group 3                   | Verified via `getPersistence()` after login                                      |
| `browserSessionPersistence`                              | Group 3                   | Verified via `getPersistence()` after login                                      |
| Friendly Firebase Auth error mapping                     | Group 3                   | Unit test on `mapAuthError()`                                                    |
| Clear TanStack Query cache on logout                     | Group 4                   | Inspection: query cache empty after logout                                       |
| Minimal protected dashboard page                         | Group 4                   | `/dashboard` shows authenticated email + logout                                  |
| Auth Emulator verification                               | Group 4                   | Register, login, logout manually verified against Auth Emulator                  |
| In-memory parser state cleanup on logout (deferred)      | Recorded in Group 4 notes | Implemented in Phase 4 when draft store exists                                   |

## Current Repository State

- Phase 0 (repo foundation), Phase 1 (Firebase baseline), and Phase 1.5 (Firebase emulator baseline) are complete and verified.
- `firebaseApp`, `firebaseAuth`, `firestoreDatabase` are initialized in `src/lib/firebase/firebase.ts`.
- `firebase-auth.ts` re-exports `firebaseAuth` as `auth`.
- `loadFirebaseEnv` is fully tested in `src/lib/firebase/__TESTS__/firebase-env.test.ts`.
- `App.tsx` renders a bare placeholder; no router, no pages, no auth components exist yet.
- No Zustand, TanStack Query providers are mounted yet.
- `@/components/ui/button.tsx` exists (shadcn/ui).
- `@/features/auth/` folder structure exists but is empty.
- `@/lib/storage/` is empty (IndexedDB adapter is Phase 4).
- Git: on `main`, latest commit `6ec03cd`. Clean working tree.

# Task Groups

## Group 1 — Router, Query Client, and Application Providers

### Purpose

Stand up the application shell: TanStack Query client, provider tree, and a minimal React Router configuration. No auth logic, no protected routes yet — only the wiring that every later group will mount into.

### Depends On

none

### Files Likely Touched

- `src/app/query-client.ts` (create)
- `src/app/providers.tsx` (create)
- `src/app/router.tsx` (create)
- `src/app.tsx` (rewrite the existing placeholder)
- `src/main.tsx` (edit if needed)

### Checklist

- [ ] Create `QueryClient` with default options
- [ ] Mount `QueryClientProvider` in a single `AppProviders` wrapper
- [ ] Conditionally mount `ReactQueryDevtools` in development only (only if already installed)
- [ ] Create a minimal `createBrowserRouter` with a single placeholder `/` route
- [ ] Preserve the existing Vite entrypoint pattern
- [ ] Avoid auth logic in this group
- [ ] Avoid creating parser-history or parser-builder routes prematurely

### Verification

- [ ] `npm run format:check`: passed
- [ ] `npm run lint`: passed
- [ ] `npm run typecheck`: passed
- [ ] `npm run build`: passed

### Exit Criteria

- [ ] Application shell renders without errors
- [ ] Router provides a route at `/`
- [ ] No new dependencies installed
- [ ] No auth files created yet

### Suggested Commit

`chore(app): add query client, providers, and router shell`

## Group 2 — Auth Provider and Route Guards

### Purpose

Add a single application-level Firebase Auth subscription and the two route guards (`ProtectedRoute`, `PublicOnlyRoute`) that use the resulting auth state. This group creates the auth foundation every page and form will build on.

### Depends On

Group 1

### Files Likely Touched

- `src/features/auth/providers/auth-provider.tsx` (create)
- `src/features/auth/hooks/use-auth.ts` (create)
- `src/app/protected-route.tsx` (create)
- `src/app/public-only-route.tsx` (create)
- `src/app/router.tsx` (edit)
- `src/app.tsx` (edit — mount `AuthProvider`)

### Checklist

- [ ] Subscribe to `onAuthStateChanged` exactly once at the `AuthProvider` level
- [ ] Expose `{ user, isLoading, isAuthenticated, error }` through a `useAuth()` hook
- [ ] Render a hydration loading state while Firebase restores the session (no flicker, no premature redirect)
- [ ] Implement `ProtectedRoute`: while loading show loading state, when unauthenticated navigate to `/login`, when authenticated render children
- [ ] Implement `PublicOnlyRoute`: while loading show loading state, when authenticated navigate to `/dashboard`, otherwise render children
- [ ] Confirm only one `onAuthStateChanged` listener exists at runtime (not one per protected route)
- [ ] Do not persist the Firebase user object in Zustand, IndexedDB, `localStorage`, `sessionStorage`, or cookies
- [ ] Add `useAuth` and `AuthProvider` unit tests only if the existing Vitest setup supports them without new dependencies

### Verification

- [ ] `npm run format:check`: passed
- [ ] `npm run lint`: passed
- [ ] `npm run typecheck`: passed
- [ ] `npm run test`: passed
- [ ] `npm run build`: passed

### Exit Criteria

- [ ] Visiting any protected route while signed out lands on `/login`
- [ ] Visiting `/login` or `/register` while signed in lands on `/dashboard`
- [ ] A hard refresh on a protected page shows a loading state, not a flash of the login redirect
- [ ] Only one `onAuthStateChanged` subscription is active

### Suggested Commit

`feat(auth): add auth provider, hydration state, and route guards`

## Group 3 — Register, Login, Remember Me, and Friendly Errors

### Purpose

Build the actual login and register pages with email+password forms, Remember-me checkbox, `setPersistence` wired to that checkbox, friendly error messages, and a pure error-mapping function with focused tests.

### Depends On

Group 2

### Files Likely Touched

- `src/features/auth/lib/auth-actions.ts` (create)
- `src/features/auth/lib/auth-errors.ts` (create)
- `src/features/auth/components/login-form.tsx` (create)
- `src/features/auth/components/register-form.tsx` (create)
- `src/pages/login-page.tsx` (create)
- `src/pages/register-page.tsx` (create)
- `src/app/router.tsx` (edit — register the new pages)
- `src/features/auth/lib/__TESTS__/auth-errors.test.ts` (create if existing setup supports it)

### Checklist

- [ ] Implement `registerWithEmail()` using `createUserWithEmailAndPassword`
- [ ] Implement `loginWithEmail()` using `signInWithEmailAndPassword`
- [ ] Build a pure `mapAuthError(error)` function that converts Firebase error codes to friendly strings
- [ ] Cover at least: `user-not-found`, `invalid-credential`, `weak-password`, `email-already-in-use`, `invalid-email`, `too-many-requests`, `network-request-failed`
- [ ] Add a `Remember me` checkbox to the login form (default checked)
- [ ] Call `setPersistence` **before** the login request using `browserLocalPersistence` when checked, `browserSessionPersistence` when unchecked
- [ ] Add confirm-password validation on the register form
- [ ] Display friendly errors in both forms; never expose raw stack traces
- [ ] Redirect successful login and registration to `/dashboard`
- [ ] Wrap login and register pages in `PublicOnlyRoute`
- [ ] Add a focused test for `mapAuthError()` if Vitest supports it without new dependencies

### Verification

- [ ] `npm run test -- src/features/auth/lib/__TESTS__/auth-errors.test.ts`: passed
- [ ] `npm run format:check`: passed
- [ ] `npm run lint`: passed
- [ ] `npm run typecheck`: passed
- [ ] `npm run build`: passed

### Exit Criteria

- [ ] User can register through the register form
- [ ] User can log in through the login form
- [ ] Remember me checked keeps the session after browser restart
- [ ] Remember me unchecked signs the user out on browser close
- [ ] Invalid credentials, weak passwords, and duplicate emails show friendly messages
- [ ] Authed users opening `/login` or `/register` are redirected to `/dashboard`

### Suggested Commit

`feat(auth): add register and login pages with remember me`

## Group 4 — Dashboard Placeholder, Logout Cleanup, Documentation, and Emulator Verification

### Purpose

Create the minimal protected dashboard, wire the logout flow with TanStack Query cache cleanup, update the README and roadmap, and perform the final Auth Emulator verification. Records the deferred parser-draft cleanup integration requirement for Phase 4.

### Depends On

Group 3

### Files Likely Touched

- `src/pages/dashboard-page.tsx` (create)
- `src/features/auth/hooks/use-logout.ts` (create)
- `src/app/router.tsx` (edit)
- `src/app.tsx` or `src/app/providers.tsx` (edit if cache cleanup lives at provider level)
- `README.md` (edit)
- `ROADMAP.md` (edit — mark Phase 2 complete after verification)

### Checklist

- [ ] Create a minimal protected `/dashboard` page that shows the authenticated email and a logout button
- [ ] Implement `useLogout()` that calls `signOut(firebaseAuth)`
- [ ] Call `queryClient.clear()` after a successful `signOut`
- [ ] Navigate to `/login` after logout
- [ ] Do not delete the IndexedDB parser draft on logout (the draft store does not exist yet — record the integration requirement for Phase 4)
- [ ] Document in `README.md`:
  - the Phase 2 routes (`/login`, `/register`, `/dashboard`)
  - the Firebase Auth Emulator verification flow
- [ ] Update `ROADMAP.md` to mark Phase 2 items complete **only** after verification passes
- [ ] Verify register, login, logout, redirects, and persistence against the Firebase Auth Emulator
- [ ] Confirm production Firebase is not touched while using emulators

### Verification

- [ ] `npm run format:check`: passed
- [ ] `npm run lint`: passed
- [ ] `npm run typecheck`: passed
- [ ] `npm run test`: passed
- [ ] `npm run build`: passed
- [ ] `npm run firebase:emulators`: started
- [ ] Manual Auth Emulator verification: register, login, logout, redirect, persistence

### Exit Criteria

- [ ] User can register through the Firebase Auth Emulator
- [ ] User can log in through the Firebase Auth Emulator
- [ ] User can log out
- [ ] Guest users cannot access `/dashboard`
- [ ] Authenticated users do not remain on `/login` or `/register`
- [ ] Remember-me persistence behaves correctly across browser restart
- [ ] TanStack Query cache is empty after logout
- [ ] No authentication token is manually persisted by application code
- [ ] `ROADMAP.md` reflects verified completion of Phase 2

### Suggested Commit

`feat(auth): add dashboard, logout cleanup, and emulator verification`

# Parallelization Notes

## Safe parallel read-only work

- Inspect existing `src/features/auth/` folder for naming conventions
- Read `firebase.ts`, `firebase-auth.ts`, `firebase-env.ts` to confirm the existing Firebase surface
- Read `src/components/ui/button.tsx` and any shadcn primitives already added
- Read `firestore.rules` and `firebase.json` to understand emulator wiring

## Must remain sequential

- Group 2 depends on Group 1 (router and providers must exist)
- Group 3 depends on Group 2 (auth pages require `useAuth` and route guards)
- Group 4 depends on Group 3 (dashboard uses `useAuth`; logout wires to existing forms)
- `package.json` and `firebase.json` are not touched in this phase — no new dependencies

## Defer to later phases

- IndexedDB parser-draft store (Phase 4) — but the `signOut` integration point in `useLogout` should leave a documented seam for it
- `useLogout` should call `queryClient.clear()` directly; clearing in-memory parser state will be added in Phase 4 when the draft store exists

# Recommended Starting Group

**Group 1 — Router, Query Client, and Application Providers**

Smallest first group that unblocks everything else. It requires no auth logic, no page content, and no state management beyond setting up the provider tree. Once the router and providers are in place, Group 2 wires up auth-state and route protection, Group 3 adds the actual pages, and Group 4 closes the loop with dashboard, logout, and documentation.
