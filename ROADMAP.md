# ROADMAP.md — Message Number Parser v1.0.1

> This roadmap is the source of truth for implementation order, progress, and deferred scope after the original MVP phases were completed.
>
> Historical implementation records from the original MVP belong under `.archive/0/`.
>
> Mark an item complete only after the relevant verification succeeds.

## Release Baseline

```text
Package version: 1.0.1
Previous roadmap: .archive/0/ROADMAP.md
Archived Markdown logs: .archive/0/.logs/**/*.md
Active roadmap: ROADMAP.md
```

## Status Convention

```md
- [ ] Not started
- [~] In progress
- [x] Completed and verified
- [!] Blocked — include the reason
```

---

# Product Direction

Evolve the completed standalone Message Number Parser MVP into a more configurable deterministic data-parsing application while preserving the current browser-first architecture.

The application must continue to support the existing simple flow:

```text
Register
-> Login
-> Dashboard
-> Paste Raw Message
-> Run Local Parser
-> Inspect Table, Raw Groups, JSON, and Trace
-> Save Result to Firestore
-> View History
-> Open Saved Detail
```

The next product direction adds a configurable transformation-pipeline flow:

```text
Create Parser Preset
-> Create Draft Version
-> Add Ordered Transformation Steps
-> Paste Sample Input
-> Run Preview
-> Inspect Table, JSON, Trace, and Validation
-> Add Example Cases
-> Publish Immutable Version
-> Execute Published Version
-> Save Parsing Result
```

## Architecture Baseline to Preserve

Keep the current approved architecture unless an explicit architecture review approves a change:

```text
Vite
React
TypeScript
Tailwind CSS
shadcn/ui
Firebase Authentication
Cloud Firestore
Firebase Hosting
Firebase Local Emulator Suite
React Router
TanStack Query
Zustand
IndexedDB via idb-keyval
Vitest
Playwright
Prettier
ESLint
```

## Parsing Design Principles

- Keep parsing deterministic by default.
- Keep parsing logic isolated from React components.
- Treat the current H1 parser as a backward-compatible built-in preset.
- Represent complex parsing as an ordered transformation pipeline.
- Use pure functions for transformation steps whenever possible.
- Store parser configuration and immutable published versions in Firestore.
- Keep local unsaved drafts in Zustand + IndexedDB when appropriate.
- Keep Firestore server state in TanStack Query only.
- Preserve raw groups, aggregated rows, JSON output, warnings, and step trace for auditability.
- Validate Regex-backed steps with explicit safety limits before execution.
- Do not add a custom backend until browser execution is proven insufficient.

## Deferred Unless Explicitly Approved

- custom backend
- Cloud Functions
- SQL database
- multi-tenant organizations
- payment provider
- credits or subscription
- AI-assisted parsing
- file upload
- asynchronous workers
- OCR
- external API
- team collaboration
- role-based access
- Firestore persistent offline cache
- visual drag-and-drop graph editor

---

# Phase 8 — Release Reset, Archive Migration, and Hosting Emulator Baseline

## Goal

Start the v1.0.1 continuation cleanly, archive the completed MVP planning history, close the original browser-verification gap, and configure Firebase Hosting locally without disrupting the existing Vite development workflow.

## Checklist

### Version and Archive Migration

- [ ] Update root `package.json` version to `1.0.1`.
- [ ] Create `.archive/0/`.
- [ ] Move the previous root `ROADMAP.md` to `.archive/0/ROADMAP.md`.
- [ ] Move every Markdown file under `.logs/` recursively into `.archive/0/.logs/`, preserving its relative path.
- [ ] Do not move `.logs/*.json`.
- [ ] Keep `.logs/` available for the next phase planning, audit, and resume records.
- [ ] Add the new root `ROADMAP.md`.
- [ ] Update `AGENTS.md`, `CLAUDE.md`, and `README.md` so they point to the new active roadmap and archived historical roadmap.
- [ ] Confirm archived Markdown records remain readable.

### Firebase Hosting Baseline

- [ ] Review official Firebase Hosting and Hosting Emulator documentation.
- [ ] Add Firebase Hosting configuration to `firebase.json`.
- [ ] Configure static output directory as `dist`.
- [ ] Add SPA rewrite from `**` to `/index.html` for React Router routes.
- [ ] Configure Hosting Emulator on `127.0.0.1:5000`.
- [ ] Keep Auth Emulator on `127.0.0.1:9099`.
- [ ] Keep Firestore Emulator on `127.0.0.1:8080`.
- [ ] Keep Emulator Suite UI on `127.0.0.1:4000`.
- [ ] Preserve Vite HMR development on `127.0.0.1:5173`.
- [ ] Add a script that builds the app and starts the Hosting Emulator for deployment-style verification.
- [ ] Document the difference between Vite development and Hosting Emulator verification in `README.md`.

### Original MVP Closure

- [ ] Run the complete existing MVP journey in the browser.
- [ ] Verify register, login, logout, and remember-me mode.
- [ ] Verify default H1 sample parsing.
- [ ] Verify Table, Raw Groups, JSON, and Trace tabs.
- [ ] Verify UID-scoped IndexedDB draft restore after refresh.
- [ ] Verify explicit local-draft clearing.
- [ ] Verify Firestore save, history list, detail, and delete flows.
- [ ] Verify responsive behavior on desktop and mobile.
- [ ] Verify no raw stack trace appears in user-facing UI.
- [ ] Capture stable local screenshots under `.screenshots/`.
- [ ] Add or update protected Playwright smoke coverage against Firebase Emulator Suite.

## Required Firebase Hosting Configuration

Use equivalent configuration in `firebase.json`:

```json
{
  "hosting": {
    "public": "dist",
    "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ]
  },
  "emulators": {
    "auth": {
      "host": "127.0.0.1",
      "port": 9099
    },
    "firestore": {
      "host": "127.0.0.1",
      "port": 8080
    },
    "hosting": {
      "host": "127.0.0.1",
      "port": 5000
    },
    "ui": {
      "enabled": true,
      "host": "127.0.0.1",
      "port": 4000
    }
  }
}
```

## Recommended Scripts

Use equivalent scripts without removing the existing development commands:

```json
{
  "scripts": {
    "dev": "... existing emulator + Vite development command ...",
    "dev:web": "vite",
    "build": "tsc -b && vite build",
    "firebase:emulators": "firebase emulators:start --project demo-message-number-parser-mvp",
    "firebase:hosting:emulator": "npm run build && firebase emulators:start --only hosting --project demo-message-number-parser-mvp",
    "firebase:deploy:hosting": "npm run build && firebase deploy --only hosting"
  }
}
```

## Exit Criteria

- [ ] Root package version is `1.0.1`.
- [ ] Historical roadmap and Markdown logs are archived under `.archive/0/`.
- [ ] New root roadmap is active.
- [ ] Existing MVP client demo journey passes end-to-end.
- [ ] Vite development still works on port `5173`.
- [ ] Hosting Emulator serves the built SPA on port `5000`.
- [ ] Direct navigation to protected React Router routes does not return a Hosting 404.
- [ ] Documentation is synchronized.

---

# Phase 9 — Parser Presets, Draft Versions, and Firestore Configuration Domain

## Goal

Add a Firestore-backed configuration domain for reusable parser presets and immutable published versions while keeping the existing H1 parser backward compatible.

## Core Concepts

```text
Parser Preset
-> human-readable parser identity

Draft Parser Version
-> editable ordered transformation configuration

Published Parser Version
-> immutable snapshot used for execution and audit

Example Case
-> sample input plus expected output used for validation
```

## Firestore Collections

Use an explicit reviewed structure. A recommended starting point is:

```text
parserPresets/{parserPresetId}
parserPresets/{parserPresetId}/versions/{parserVersionId}
parserPresets/{parserPresetId}/versions/{parserVersionId}/exampleCases/{exampleCaseId}
```

Each user-owned document must include `userId`. Never accept `userId` from form input.

## Checklist

### Types and Validation

- [x] Define parser-preset types.
- [x] Define parser-version types.
- [x] Define transformation-step types.
- [x] Define example-case types.
- [x] Define output-configuration types.
- [x] Define parser-version lifecycle: `draft` and `published`.
- [x] Add Zod schemas for Firestore write boundaries.
- [x] Add schema version field for future migrations.

### Firestore Repositories

- [x] Create parser-preset repository.
- [x] Create parser-version repository.
- [x] Create example-case repository.
- [x] Derive `userId` from Firebase Auth.
- [x] Add `serverTimestamp()` for create and update timestamps.
- [x] Prevent updates to published parser versions.
- [x] Add query-key factory entries.
- [x] Add TanStack Query list, detail, create, update, publish, and delete hooks.
- [x] Invalidate relevant caches after mutations.

### Firestore Security Rules

- [ ] Extend Firestore Rules for parser presets.
- [ ] Extend Firestore Rules for nested versions.
- [ ] Extend Firestore Rules for nested example cases.
- [ ] Deny guest access.
- [ ] Deny cross-user access.
- [ ] Prevent ownership reassignment.
- [ ] Prevent mutation of published versions where rules can enforce it.
- [ ] Add automated Firestore Rules tests against the emulator.

### Backward Compatibility

- [ ] Keep the existing H1 parser available as a built-in preset.
- [ ] Preserve existing `/parsing/new` journey.
- [ ] Document how built-in parsers differ from user-created presets.

## Exit Criteria

- [ ] User can create, rename, list, open, and delete owned parser presets.
- [ ] User can create editable draft parser versions.
- [ ] User can publish immutable versions.
- [ ] User can save example cases.
- [ ] Guest and cross-user access are denied by automated Rules tests.
- [ ] Existing H1 parsing still works.

---

# Phase 10 — Configurable Transformation Pipeline Engine MVP

## Goal

Implement a deterministic browser-side execution engine for ordered transformation steps, preview, trace, validation, flattening, grouping, aggregation, and reusable output configuration.

## Initial Step Primitives

Implement the smallest useful ordered-step vocabulary:

```text
SPLIT_ONCE
SPLIT
MATCH_ALL
REPLACE_ALL
TRIM
FILTER_EMPTY
TO_NUMBER
DEFAULT_VALUE
VALIDATE_REGEX
FLATTEN_ITEMS
GROUP_BY
SUM
SORT
```

## Checklist

### Contracts

- [ ] Define pipeline configuration schema.
- [ ] Define execution context.
- [ ] Define step input and output contracts.
- [ ] Define normalized step error contract.
- [ ] Define step trace metadata.
- [ ] Define pipeline preview result.
- [ ] Define aggregated output result.
- [ ] Define output-table configuration.
- [ ] Define example-case validation result.
- [ ] Define pipeline adapter boundary so future parsers can plug in without rewriting UI actions.

### Step Registry and Execution

- [ ] Create transformation-step registry.
- [ ] Implement `SPLIT_ONCE`.
- [ ] Implement `SPLIT`.
- [ ] Implement `MATCH_ALL`.
- [ ] Implement `REPLACE_ALL`.
- [ ] Implement `TRIM`.
- [ ] Implement `FILTER_EMPTY`.
- [ ] Implement `TO_NUMBER`.
- [ ] Implement `DEFAULT_VALUE`.
- [ ] Implement `VALIDATE_REGEX`.
- [ ] Implement `FLATTEN_ITEMS`.
- [ ] Implement `GROUP_BY`.
- [ ] Implement `SUM`.
- [ ] Implement `SORT`.
- [ ] Execute ordered steps deterministically.
- [ ] Return per-step trace.
- [ ] Normalize user-facing errors.
- [ ] Preserve exact-string values where configured, including leading zeros.
- [ ] Support quantity aggregation such as `30x3` plus `30x4` resulting in total `7`.

### Regex Safety

- [ ] Add maximum Regex-pattern length.
- [ ] Add maximum input length.
- [ ] Add maximum match count.
- [ ] Reject unsupported or unsafe patterns before execution.
- [ ] Define an execution timeout or isolation strategy for Regex-backed steps.
- [ ] Add ReDoS-oriented unit tests.
- [ ] Add catastrophic-backtracking test cases.
- [ ] Document browser-execution limitations.

### Tests

- [ ] Add one focused unit-test file per primitive where practical.
- [ ] Add ordered-pipeline integration tests.
- [ ] Add example-case validation tests.
- [ ] Add trace tests.
- [ ] Add aggregation tests.
- [ ] Add regression tests for existing H1 behavior.

## Required Aggregation Test

Input:

```text
H1=30x3
30x4
```

Expected aggregated row:

```text
30 | 7
```

## Exit Criteria

- [ ] Ordered pipeline executes predictably in the browser.
- [ ] Preview returns Table, JSON, Trace, warnings, and validation information.
- [ ] Duplicate values can be flattened, grouped, and summed.
- [ ] Leading zeros remain preserved when configured.
- [ ] Unsafe Regex patterns are blocked or constrained.
- [ ] Existing H1 regression tests still pass.

---

# Phase 10.5 — Sidebar App Shell Foundation

## Goal

Replace the current protected-page horizontal navigation with a reusable responsive hybrid app shell before the Parser Builder UI expands the number of dashboard routes.

Use:

```text
Desktop
-> collapsible sidebar on the left
-> minimal top header above page content

Mobile
-> sidebar becomes a drawer or sheet
-> top header remains visible with a menu trigger
```

Preserve the current protected-route behavior and existing MVP flows.

## Navigation Information Architecture

Use an initial grouped navigation structure equivalent to:

```text
Overview
  Dashboard

Parsing
  New Parsing
  History

Parsers
  Parser Presets
  Create Parser

Account
  Current User
  Sign Out
```

Only render parser navigation entries when the corresponding Phase 11 routes exist, or use clearly reviewed placeholders if explicitly approved during implementation.

## Scope Boundary

This phase is only for the shared protected app shell.

Included:

```text
responsive sidebar shell
desktop collapse behavior
mobile drawer or sheet behavior
minimal top header
sidebar trigger
page-title slot
optional breadcrumb slot
active-route navigation state
current-user display
logout access
protected-page layout migration
responsive verification
accessibility verification
Playwright screenshot verification
```

Excluded:

```text
parser preset CRUD
Firestore parser-version repository
pipeline builder
step editor
example-case CRUD
preview executor
publish flow
drag-and-drop editor
new backend services
```

## Existing Component Reuse Rule

Before implementing, audit and use the following components where they already exist. Do not assume any specific file is present until verified.

```text
src/components/ui/sidebar.tsx
src/components/ui/sheet.tsx
src/hooks/use-mobile.ts
src/components/shared/
src/features/auth/
src/app/
src/pages/
```

Do not install a new sidebar or drawer package before auditing and confirming the existing components are insufficient. Request explicit approval before adding any new dependency.

## Checklist

### Audit and Design

- [ ] Audit the current `ProtectedLayout`, `AppHeader`, route configuration, and protected pages.
- [ ] Audit existing shadcn/ui components before adding or generating UI files.
- [ ] Audit `sidebar`, `sheet`, mobile hook, navigation primitives, dropdown, avatar, breadcrumb, and tooltip availability.
- [ ] Confirm no new package is needed.
- [ ] Define the responsive hybrid app-shell structure.
- [ ] Define navigation groups and route-to-label mapping.
- [ ] Define which Phase 11 parser routes remain hidden until implemented.

### Shared App Shell

- [ ] Create or adapt a reusable protected sidebar shell.
- [ ] Add collapsible desktop sidebar behavior.
- [ ] Add mobile drawer or sheet behavior.
- [ ] Preserve a minimal top header.
- [ ] Add sidebar trigger.
- [ ] Add page-title slot.
- [ ] Add optional breadcrumb slot.
- [ ] Add current-user display.
- [ ] Preserve logout access.
- [ ] Add active-route styling.
- [ ] Keep semantic tokens and existing Claude theme styling.
- [ ] Reuse existing shared and shadcn/ui components where available.
- [ ] Avoid creating duplicate base UI components.

### Existing Protected Pages

- [ ] Migrate `/dashboard` into the new app shell.
- [ ] Migrate `/parsing/new` into the new app shell.
- [ ] Migrate `/history` into the new app shell.
- [ ] Migrate `/history/:parsingId` into the new app shell.
- [ ] Preserve authentication guards.
- [ ] Preserve redirects.
- [ ] Preserve existing parser and history behavior.
- [ ] Preserve responsive content spacing.
- [ ] Verify no raw stack trace appears in user-facing UI.

### Verification

- [ ] Add or update focused unit tests where layout behavior is testable.
- [ ] Add Playwright protected-page smoke coverage.
- [ ] Capture stable desktop screenshots.
- [ ] Capture stable mobile screenshots.
- [ ] Verify keyboard navigation.
- [ ] Verify sidebar collapse behavior.
- [ ] Verify mobile drawer open and close behavior.
- [ ] Verify active navigation state.
- [ ] Verify logout remains reachable.
- [ ] Run format, lint, typecheck, tests, build, and E2E.

## Recommended Screenshots

Store intentional local screenshots under `.screenshots/`:

```text
dashboard-sidebar-desktop.png
dashboard-sidebar-collapsed.png
dashboard-sidebar-mobile.png
parsing-new-sidebar-desktop.png
history-sidebar-desktop.png
history-detail-sidebar-desktop.png
```

Do not commit screenshots unless explicitly requested.

## Exit Criteria

- [ ] Protected pages use one reusable hybrid app shell.
- [ ] Desktop sidebar collapses correctly.
- [ ] Mobile navigation works through a drawer or sheet.
- [ ] Top header remains minimal and usable.
- [ ] Existing dashboard, parsing, history, and detail routes remain functional.
- [ ] Logout remains accessible.
- [ ] No duplicate base UI components are introduced.
- [ ] No new package is installed unless separately reviewed and approved.
- [ ] Responsive and accessibility checks pass.
- [ ] Protected Playwright smoke tests pass.
- [ ] Lint, typecheck, tests, and build pass.

---

# Phase 11 — Parser Builder UI, Preview, Publish, and Complex Execution

## Output Configuration Dependency

Phase 11 must expose a stable parser-version output contract that Phase 11.5 and Phase 11.6 can extend.

Do not embed table-presentation logic or business-calculation logic directly into transformation pipeline steps.

## App Shell Dependency

Phase 11 must reuse the responsive hybrid sidebar app shell completed in Phase 10.5.

Do not rebuild protected navigation inside Parser Builder pages. Add route entries and navigation items through the shared shell configuration.

## Goal

Create the user-facing workflow for building, validating, publishing, and executing more complex parser pipelines.

## Routes

Add or adapt routes equivalent to:

```text
/parsers
/parsers/new
/parsers/:parserPresetId
/parsers/:parserPresetId/versions/:parserVersionId
/parsers/:parserPresetId/versions/:parserVersionId/examples
/parsers/:parserPresetId/versions/:parserVersionId/preview
/parsing/new
/history
/history/:parsingId
```

## Checklist

### Parser Preset Screens

- [ ] Create parser-preset list page.
- [ ] Create empty, loading, and error states.
- [ ] Create new-parser flow.
- [ ] Create parser-detail page.
- [ ] Display draft and published versions.
- [ ] Add clone-from-published-version action.
- [ ] Add delete confirmation where allowed.

### Pipeline Builder

- [ ] Create ordered step editor.
- [ ] Add step-type selector.
- [ ] Add primitive-specific configuration forms.
- [ ] Add move-up and move-down controls.
- [ ] Add step enable or disable control.
- [ ] Add remove-step confirmation.
- [ ] Validate step configuration inline.
- [ ] Save draft configuration to Firestore.
- [ ] Keep builder UI responsive.
- [ ] Defer drag-and-drop graph editing.

### Preview and Examples

- [ ] Add sample-input editor.
- [ ] Add Run Preview action.
- [ ] Add Table tab.
- [ ] Add JSON tab.
- [ ] Add Trace tab.
- [ ] Add Validation tab.
- [ ] Add warnings and normalized error display.
- [ ] Add example-case CRUD.
- [ ] Add expected-output comparison.
- [ ] Prevent publish when required validation fails.
- [ ] Add explicit publish confirmation.

### Published Execution

- [ ] Allow `/parsing/new` to select a built-in or published parser version.
- [ ] Execute selected published version locally.
- [ ] Store selected `parserPresetId` and `parserVersionId` with saved history snapshots.
- [ ] Store raw groups, aggregated rows, JSON output, warnings, and trace.
- [ ] Preserve existing history list and detail behavior.
- [ ] Display parser-version metadata in saved parsing detail.
- [ ] Add focused unit tests.
- [ ] Add Playwright E2E for create preset -> preview -> publish -> execute -> save -> detail.

## Exit Criteria

- [ ] User can create a parser preset.
- [ ] User can add ordered transformation steps.
- [ ] User can run sample preview and inspect Table, JSON, Trace, and Validation tabs.
- [ ] User can maintain example cases.
- [ ] User can publish an immutable version.
- [ ] User can execute a published version from `/parsing/new`.
- [ ] Saved history records identify the parser version that produced the result.
- [ ] Complex parser E2E flow passes against Firebase Emulator Suite.

---

# Phase 11.5 — Table UI Builder Foundation

## Goal

Allow users to configure how structured parser output is rendered as reusable tables and summary cards without changing parsing semantics.

The transformation pipeline remains responsible for extracting and normalizing data.

The Table UI Builder is responsible only for presentation configuration:

```text
Structured Parser Output
-> Table UI Configuration
-> Rendered Table
-> Summary Cards
```

## Architecture Boundary

Keep parsing logic and presentation logic separate.

```text
Transformation Pipeline
-> produces structured rows

Table UI Builder
-> configures how rows are displayed
```

Do not place business calculations, formula evaluation, or arbitrary script execution inside the Table UI Builder.

Formula-driven derived values belong to Phase 11.6.

## Output Configuration Contract

Extend parser-version output configuration with an equivalent structure:

```ts
type OutputConfiguration = {
  table: {
    columns: TableColumnConfiguration[];
    defaultSort?: TableSortConfiguration[];
    density?: "compact" | "comfortable";
    showRowNumber?: boolean;
  };
  summaryCards?: SummaryCardConfiguration[];
};
```

Use equivalent table-column fields:

```ts
type TableColumnConfiguration = {
  id: string;
  sourcePath: string;
  label: string;
  type: "text" | "number" | "badge" | "badgeList" | "boolean" | "date" | "json";
  alignment?: "left" | "center" | "right";
  width?: number;
  hidden?: boolean;
  sortable?: boolean;
  mobileHidden?: boolean;
};
```

Use equivalent summary-card fields:

```ts
type SummaryCardConfiguration = {
  id: string;
  label: string;
  sourcePath: string;
  aggregation?: "count" | "sum" | "min" | "max" | "average";
};
```

## Checklist

### Contract and Validation

- [ ] Define table UI configuration types.
- [ ] Define table-column configuration types.
- [ ] Define default-sort configuration types.
- [ ] Define summary-card configuration types.
- [ ] Add Zod v4 schema for output configuration.
- [ ] Validate `sourcePath` against available structured output fields.
- [ ] Add schema-version field for future migrations.
- [ ] Store table UI configuration inside draft parser versions.
- [ ] Publish table UI configuration as part of immutable parser-version snapshots.

### Builder UI

- [ ] Add Table Settings section.
- [ ] Add Columns section.
- [ ] Add Summary Cards section.
- [ ] Add Preview section.
- [ ] Add column label editing.
- [ ] Add source-path selector.
- [ ] Add column-type selector.
- [ ] Add alignment selector.
- [ ] Add width control.
- [ ] Add sortable toggle.
- [ ] Add hidden-column toggle.
- [ ] Add mobile-visibility toggle.
- [ ] Add move-up and move-down controls.
- [ ] Add add-column action.
- [ ] Add remove-column confirmation.
- [ ] Add density setting.
- [ ] Add row-number toggle.
- [ ] Add default-sort configuration.
- [ ] Add live rendered-table preview.
- [ ] Add responsive preview.

### History Integration

- [ ] Store published output configuration metadata with saved parsing snapshots.
- [ ] Render saved parsing detail using the published output configuration snapshot.
- [ ] Preserve raw JSON output for auditability.
- [ ] Preserve raw groups, aggregated rows, warnings, and trace.
- [ ] Add backward-compatible fallback for historical parsing records without output configuration.

### Testing

- [ ] Add output-configuration schema tests.
- [ ] Add source-path validation tests.
- [ ] Add table-renderer unit tests.
- [ ] Add mobile-hidden behavior tests.
- [ ] Add historical-record fallback tests.
- [ ] Add Playwright preview test.
- [ ] Add responsive screenshot verification.

## Suggested Builder Tabs

Use an equivalent structure:

```text
Table Settings
Columns
Summary Cards
Preview
```

## Existing Dependency Guidance

Do not install new packages automatically.

Audit and reuse existing dependencies and shadcn/ui components first:

```text
react
react-hook-form
zod
shadcn/ui
react-resizable-panels
TanStack Query
Zustand
```

Keep existing full shadcn/ui dependency baseline.

## Deferred From Phase 11.5

- [ ] drag-and-drop column ordering
- [ ] custom JavaScript renderers
- [ ] formula language
- [ ] conditional formatting
- [ ] chart builder
- [ ] pivot table
- [ ] export-template builder
- [ ] spreadsheet-style cell editing

## Exit Criteria

- [ ] User can configure reusable table columns.
- [ ] User can reorder columns with move-up and move-down controls.
- [ ] User can configure labels, source paths, types, widths, visibility, and alignment.
- [ ] User can configure summary cards.
- [ ] User can preview the rendered table responsively.
- [ ] Draft table configuration is stored in Firestore.
- [ ] Published table configuration is immutable inside the parser-version snapshot.
- [ ] Historical parsing records remain readable.
- [ ] No parsing semantics are changed by the Table UI Builder.
- [ ] No package is installed without separate review and approval.
- [ ] Lint, typecheck, tests, build, and E2E pass.

---

# Phase 11.6 — Formula Column Builder and Runtime Parameters

## Goal

Allow users to define safe calculated columns and calculated summary values from structured parser output using explicitly configured runtime parameters.

Use a declarative formula model.

Do not execute raw JavaScript.
Do not use `eval`.
Do not allow arbitrary scripts.

## Product Terminology

Use:

```text
UI label:
Calculated Columns

Internal technical name:
Parameterized Formula Columns

Supporting feature:
Runtime Parameters

Summary feature:
Calculated Summary Cards
```

## Example Use Case

Structured parser output:

```text
Voucher | Quantity
1234    | 3
5678    | 2
9012    | 5
```

Runtime parameters:

```text
winningVoucher = "1234"
prizePerVoucher = 70
```

Calculated column:

```text
IF voucher EQUALS winningVoucher
THEN quantity MULTIPLY prizePerVoucher
ELSE 0
```

Rendered result:

```text
Voucher | Quantity | Match | Winnings
1234    | 3        | Yes   | 210
5678    | 2        | No    | 0
9012    | 5        | No    | 0
```

Calculated summary:

```text
Total Winnings = 210
```

## Architecture Boundary

Keep the formula layer separate from extraction.

```text
Raw Input
-> Transformation Pipeline
-> Structured Rows
-> Table UI Configuration
-> Runtime Parameters
-> Calculated Columns
-> Calculated Summary Cards
-> Rendered Table
```

Do not put voucher, prize, commission, discount, or other business calculations inside transformation-step primitives.

## Runtime Parameter Contract

Use an equivalent structure:

```ts
type RuntimeParameterConfiguration = {
  id: string;
  label: string;
  type: "text" | "number" | "boolean";
  required: boolean;
  placeholder?: string;
  validation?: {
    minLength?: number;
    maxLength?: number;
    pattern?: string;
    min?: number;
    max?: number;
  };
};
```

Example:

```ts
const winningVoucherParameter = {
  id: "winningVoucher",
  label: "Winning Voucher",
  type: "text",
  required: true,
  placeholder: "Enter 4-digit number",
  validation: {
    minLength: 4,
    maxLength: 4,
    pattern: "^[0-9]{4}$",
  },
};
```

## Calculated Column Contract

Use an equivalent structure:

```ts
type CalculatedColumnConfiguration = {
  id: string;
  label: string;
  type: "text" | "number" | "boolean";
  expression: FormulaExpression;
};
```

Represent formulas as safe declarative trees.

Use equivalent source references:

```ts
type FormulaValueReference =
  | {
      source: "row";
      path: string;
    }
  | {
      source: "parameter";
      path: string;
    }
  | {
      source: "literal";
      value: string | number | boolean | null;
    };
```

Use equivalent allowlisted operators for the first version:

```text
equals
notEquals
greaterThan
greaterThanOrEqual
lessThan
lessThanOrEqual
add
subtract
multiply
divide
if
and
or
contains
```

Use equivalent summary aggregations:

```text
sum
count
min
max
average
```

## Checklist

### Contract and Validation

- [ ] Define runtime-parameter types.
- [ ] Define calculated-column types.
- [ ] Define formula-value-reference types.
- [ ] Define safe formula-expression discriminated union.
- [ ] Define calculated-summary-card types.
- [ ] Add Zod v4 schemas.
- [ ] Validate row source paths.
- [ ] Validate parameter source paths.
- [ ] Validate literal types.
- [ ] Reject unsupported operators.
- [ ] Reject circular calculated-column references.
- [ ] Add maximum formula depth.
- [ ] Add maximum calculated-column count.
- [ ] Add maximum runtime-parameter count.
- [ ] Persist formula configuration in draft parser versions.
- [ ] Publish formula configuration as part of immutable parser-version snapshots.

### Safe Evaluator

- [ ] Create pure safe formula evaluator.
- [ ] Support allowlisted comparison operators.
- [ ] Support allowlisted arithmetic operators.
- [ ] Support conditional `if`.
- [ ] Support logical `and` and `or`.
- [ ] Support text `contains`.
- [ ] Support calculated summary aggregation.
- [ ] Add divide-by-zero protection.
- [ ] Add missing-parameter handling.
- [ ] Add null-value handling.
- [ ] Add numeric coercion rules.
- [ ] Add friendly normalized errors.
- [ ] Preserve deterministic execution.
- [ ] Never use `eval`.
- [ ] Never execute raw JavaScript.

### Builder UI

- [ ] Add Runtime Parameters section.
- [ ] Add Calculated Columns section.
- [ ] Add Calculated Summary Cards section.
- [ ] Add parameter-type selector.
- [ ] Add required toggle.
- [ ] Add validation controls.
- [ ] Add 4-digit text-parameter configuration support.
- [ ] Add formula builder UI.
- [ ] Add row-field selector.
- [ ] Add runtime-parameter selector.
- [ ] Add literal-value input.
- [ ] Add operator selector.
- [ ] Add conditional builder.
- [ ] Add calculated-column preview.
- [ ] Add calculated-summary preview.
- [ ] Add friendly invalid-formula display.
- [ ] Keep UI responsive.

### Parsing Execution and History

- [ ] Render runtime-parameter form before executing configured parser versions.
- [ ] Validate runtime parameters before formula evaluation.
- [ ] Execute calculated columns after structured parsing succeeds.
- [ ] Render calculated columns in result table.
- [ ] Render calculated summary cards.
- [ ] Store formula-configuration snapshot with saved parsing history.
- [ ] Store runtime parameter values only after explicit review of sensitivity and retention policy.
- [ ] Do not store sensitive runtime values automatically.
- [ ] Render historical detail with formula snapshot fallback behavior.

### Testing

- [ ] Add evaluator unit tests.
- [ ] Add comparison-operator tests.
- [ ] Add arithmetic-operator tests.
- [ ] Add conditional tests.
- [ ] Add divide-by-zero tests.
- [ ] Add missing-parameter tests.
- [ ] Add invalid-source-path tests.
- [ ] Add circular-reference tests.
- [ ] Add maximum-depth tests.
- [ ] Add 4-digit voucher validation tests.
- [ ] Add calculated-summary tests.
- [ ] Add historical-record fallback tests.
- [ ] Add Playwright E2E for voucher winning-calculation flow.

## Required Voucher Example Test

Input rows:

```text
Voucher | Quantity
1234    | 3
5678    | 2
9012    | 5
```

Runtime parameters:

```text
winningVoucher = "1234"
prizePerVoucher = 70
```

Expected result:

```text
Voucher | Quantity | Winnings
1234    | 3        | 210
5678    | 2        | 0
9012    | 5        | 0
```

Expected summary:

```text
Total Winnings = 210
```

## Existing Dependency Guidance

Do not install a formula-engine package automatically.

Use internal TypeScript discriminated unions, Zod v4 validation, React, react-hook-form, and existing shadcn/ui components first.

## Deferred From Phase 11.6

- [ ] raw JavaScript formulas
- [ ] `eval`
- [ ] custom script execution
- [ ] spreadsheet-style arbitrary formulas
- [ ] VLOOKUP-like cross-table lookup
- [ ] external API lookup
- [ ] chart formulas
- [ ] pivot formulas
- [ ] nested visual formula graph editor
- [ ] drag-and-drop formula canvas

## Exit Criteria

- [ ] User can define runtime parameters.
- [ ] User can create safe calculated columns.
- [ ] User can calculate summary values.
- [ ] Voucher matching with 4-digit input works.
- [ ] Missing or invalid runtime parameters show friendly errors.
- [ ] Formula evaluation is deterministic and auditable.
- [ ] Raw JavaScript and `eval` are never used.
- [ ] Published formula configuration is immutable inside parser-version snapshots.
- [ ] Saved history remains readable.
- [ ] No formula-engine package is installed without separate review and approval.
- [ ] Lint, typecheck, tests, build, and E2E pass.

---

# Phase 12 — Production Auth Hardening and Firebase Hosting Pilot Deployment

## Dependency Note

Phase 12 begins after Phase 11.5 and Phase 11.6 are completed and verified, unless the user explicitly reprioritizes production auth hardening earlier.

## Goal

Prepare the application for pilot users by enabling production-oriented Firebase Auth flows, testing Hosting locally, and deploying the Vite SPA to Firebase Hosting.

## Checklist

### Forgot Password

- [ ] Add `/forgot-password`.
- [ ] Add forgot-password form.
- [ ] Use Firebase Auth `sendPasswordResetEmail`.
- [ ] Show a safe generic success state that does not reveal whether an email exists.
- [ ] Add friendly error mapping.
- [ ] Add unit tests.
- [ ] Add emulator browser verification.

### Email Verification

- [ ] Send email verification after registration using Firebase Auth.
- [ ] Add resend-verification action.
- [ ] Add verification-pending UI.
- [ ] Refresh or reload the authenticated Firebase user after verification.
- [ ] Decide and document which app actions require verified email.
- [ ] Require verified email before saving Firestore history and before creating or publishing parser presets, unless an explicit product decision states otherwise.
- [ ] Add friendly error states.
- [ ] Add unit tests.
- [ ] Add emulator browser verification.

### README Production Firebase Instructions

Document the manual Firebase Console steps clearly:

```text
Authentication
-> Sign-in method
-> Enable Email/Password

Authentication
-> Templates
-> Review Password reset email template
-> Review Email address verification template

Authentication
-> Settings
-> Authorized domains
-> Add the Firebase Hosting domain and any custom domain

Firestore Database
-> Rules
-> Publish the reviewed firestore.rules

Hosting
-> Deploy the built Vite SPA
```

Also document:

- `.env.local` production values must never be committed;
- `.env.emulator` remains local-only;
- emulator testing must not touch production resources;
- email templates should be reviewed before pilot use;
- Firebase Hosting SPA rewrites are required for React Router deep links;
- custom-domain setup is optional for the first pilot.

### Hosting Emulator Verification

- [ ] Run production build.
- [ ] Serve the build through Hosting Emulator on `127.0.0.1:5000`.
- [ ] Verify `/login`.
- [ ] Verify `/register`.
- [ ] Verify `/forgot-password`.
- [ ] Verify `/dashboard`.
- [ ] Verify `/parsing/new`.
- [ ] Verify `/parsers`.
- [ ] Verify `/history`.
- [ ] Verify deep-link reload on protected routes.
- [ ] Confirm Vite development remains separate on `127.0.0.1:5173`.

### Firebase Hosting Pilot Deployment

- [ ] Review Firebase CLI project target before deployment.
- [ ] Build the app.
- [ ] Deploy Hosting only.
- [ ] Publish reviewed Firestore Rules.
- [ ] Verify the deployed Hosting URL.
- [ ] Verify login, registration, reset-password request, verification flow, parser execution, save, history, and detail.
- [ ] Verify browser console has no unexpected production errors.
- [ ] Record pilot deployment steps in `README.md`.
- [ ] Keep automated deployment deferred unless explicitly approved.

## Recommended Deployment Command

```bash
npm run firebase:deploy:hosting
```

Equivalent command:

```bash
npm run build
firebase deploy --only hosting
```

## Exit Criteria

- [ ] Forgot-password flow works.
- [ ] Email-verification flow works.
- [ ] Restricted actions reject unverified accounts according to documented policy.
- [ ] Hosting Emulator accurately serves the production build locally.
- [ ] Pilot Firebase Hosting deployment succeeds.
- [ ] React Router deep links work after deployment.
- [ ] README includes production Firebase configuration and pilot deployment instructions.
- [ ] Existing parser and history flows remain stable.

---

# Verification Checklist Template

Use this after each task group and phase:

```md
## Verification

- `npm run format`: passed | failed | skipped
- `npm run lint`: passed | failed | skipped
- `npm run typecheck`: passed | failed | skipped
- `npm run test`: passed | failed | skipped
- `npm run build`: passed | failed | skipped
- `npm run test:e2e`: passed | failed | skipped
- Firebase Auth Emulator verification: passed | blocked | failed
- Firestore Emulator verification: passed | blocked | failed
- Hosting Emulator verification: passed | blocked | failed
- production Firebase verification: passed | blocked | failed
```

---

# Release Readiness Lock

Version `1.0.1` continuation scope is complete only when:

- [ ] Old roadmap and Markdown logs are archived.
- [ ] Firebase Hosting Emulator is configured.
- [ ] Existing MVP browser flow passes.
- [ ] Existing protected Playwright flow passes.
- [ ] Protected pages use the responsive hybrid sidebar app shell.
- [ ] Table UI Builder stores reusable output configuration.
- [ ] Published parser versions include immutable table configuration.
- [ ] Formula Column Builder supports safe declarative formulas.
- [ ] Runtime parameters are validated before calculated-column execution.
- [ ] Voucher winning-calculation example passes.
- [ ] Raw JavaScript formulas and `eval` are not used.
- [ ] Parser presets are persisted and user-isolated.
- [ ] Draft and published parser versions work.
- [ ] Published versions are immutable.
- [ ] Ordered transformation pipeline works.
- [ ] Regex safety tests pass.
- [ ] Complex parser builder preview works.
- [ ] Example-case validation works.
- [ ] Published parser execution saves parser-version metadata.
- [ ] Forgot-password flow works.
- [ ] Email verification works.
- [ ] Firebase Hosting pilot deployment succeeds.
- [ ] Firestore Rules tests pass.
- [ ] Lint, typecheck, tests, build, and E2E pass.

---

# Deferred Backlog After Phase 12

Evaluate only after the pilot demonstrates real demand:

- [ ] CSV export.
- [ ] XLSX export.
- [ ] Printable reports.
- [ ] Advanced reusable parser templates.
- [ ] File upload.
- [ ] Batch processing.
- [ ] AI-assisted pipeline generation.
- [ ] AI structured parsing.
- [ ] Google Login.
- [ ] Team collaboration.
- [ ] Role-based access.
- [ ] Firestore persistent offline cache.
- [ ] Custom backend evaluation.
- [ ] Worker or Web Worker execution for heavy parsing.
- [ ] Cloud Functions evaluation.
- [ ] Usage analytics.
- [ ] Audit logs beyond saved parser trace.
- [ ] Automated Firebase Hosting deployment.
- [ ] drag-and-drop column ordering.
- [ ] custom JavaScript renderers.
- [ ] arbitrary spreadsheet formulas.
- [ ] conditional formatting.
- [ ] chart builder.
- [ ] pivot tables.
- [ ] export-template builder.
- [ ] external lookup API.
- [ ] cross-table formulas.
- [ ] visual formula graph editor.
