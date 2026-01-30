# Frontend UX Audit + Rewrite Plan (mt-mw8)

## Scope
Review current React/Chakra UI frontend for layout, state flow, UX gaps/bugs, and missing features. Provide a rewrite plan aligned to new requirements: triage mode, list bulk actions, detail pages, filters, queue UI, settings.

## Current UX Summary
- Single-page layout with Header, Search/Filter/Sort, and 4 list tabs (Watched, Want to Watch, Not Interested, Undecided).
- Primary actions are modal-based: Add Movie, Preferences, AI Suggestion, Rating, and Movie Details (MovieModal).
- Suggestion flow uses a shared MovieModal for both AI suggestion and existing movie details.
- List cards provide per-item actions (watch/skip/delete) and rating dots for watched movies.

## State Flow (High-Level)
- `useMovies` owns server data and preferences; mutations call API then refetch all lists.
- `useMovieUI` owns UI state (search/filter/sort, modals, selected movie, rating dialog).
- `useSuggestions` fetches AI suggestion or movie details; the same suggestion state is reused in AddMovieModal and MovieModal.
- MovieModal coordinates list movement/addition but relies on callbacks in `App` for all mutations.

## UX/Behavior Bugs & Risks
1) Card actions trigger detail modal unintentionally
- Clicking rating dots or Watch/Skip buttons bubbles to the Card onClick and opens the detail modal. This is distracting and conflicts with quick actions.
- Evidence: Card-level onClick in `MovieCard.tsx` has no child stopPropagation.

2) "Move to list" in MovieModal does not actually move items
- When `isInList` is true, `handleMoveToList` only calls `onMovieSelect` and shows a toast, but never calls `onAddToList` or `updateMovie`.
- Result: UI claims the move happened, but data does not change.

3) Suggestion scoring resets to 0 in details modal
- `MovieModal` resets score to 0 on close/change, even when showing an existing watched movie with a score. Score display can desync from list data.

4) No confirmation on destructive actions
- Delete is a single click with no confirmation or undo; accidental taps are likely.

5) Global search and filters apply per-tab but do not surface totals
- Users cannot see cross-list results or counts under current filters; filter scope is unclear.

6) Inconsistent multi-modal flow
- AddMovieModal opens MovieModal; MovieModal is also used for AI suggestions. The flow is hard to reason about and creates state coupling between Add, Suggestion, and Details.

## UX Gaps vs New Requirements
- Triage mode: no dedicated triage queue view or decision workflow.
- Queue UI: no list of pending items, no next/previous controls, no keyboard shortcuts.
- Bulk actions: no multi-select, no bulk move, no bulk delete, no bulk tagging.
- Detail pages: only modal-based; no deep linkable pages or detail routes.
- Filters: only keyword (genre), search, and sort; no status, rating range, date added, keyword include/exclude, or "has details" filters.
- Settings: only preferences modal; no global settings page (theme, data sources, notifications, shortcuts).

## Rewrite Plan (Aligned to New Requirements)

### 1) Information Architecture
- Add routes and page layout:
  - `/` or `/lists/:listId` for list views
  - `/triage` for triage mode
  - `/movie/:id` for detail page (deep linkable)
  - `/settings` for app settings and preferences
- Introduce a persistent left sidebar (lists + queue) and right inspector (quick details) for triage mode.

### 2) Data Model & API Contracts
- Move from title-based identity to stable IDs (movieId).
- Add list metadata: status, added_at, last_viewed_at, source (manual/AI), tags, notes.
- Triage queue endpoint(s):
  - `GET /queue` (next candidates)
  - `POST /queue/:id/decision` (watch/skip/undecided)
- Bulk actions endpoints:
  - `POST /movies/bulk` (move/delete/tag/rate)

### 3) State Management Strategy
- Centralize server state in a store (e.g., Zustand or React Query).
- Normalize movie data; lists store IDs to allow cross-list filtering.
- UI state (selection, filters, bulk action mode) in a local page store.

### 4) Triage Mode UX
- Queue panel showing next N items, with keyboard shortcuts:
  - `W` = watch, `S` = skip, `U` = undecided, `D` = details
- Main panel: large card with poster, summary, quick actions, and related titles.
- Right panel: metadata, tags, notes, source, and "Add to list" variants.

### 5) List Views + Bulk Actions
- Add multi-select checkboxes and a bulk action bar (move, delete, tag, rate).
- Inline filters: status, rating range, keyword include/exclude, date added, source.
- Quick inline edit for tags/notes.
- Split tabs into routes to enable deep linking and saved filters.

### 6) Detail Page
- Replace modal-only details with `/movie/:id` detail page.
- Sidebar for related movies and actions; main body for overview, credits, notes, history.
- Keep modal for quick peek in triage/list view, but link to full page.

### 7) Settings
- Dedicated page for:
  - Preferences (genres/keywords/comments)
  - Theme & density
  - API settings or model selection
  - Keyboard shortcuts
  - Data import/export

### 8) Interaction & Accessibility
- Prevent event bubbling on card action buttons.
- Add confirmations or undo for destructive actions.
- Ensure focus trap and keyboard navigation for modals and triage controls.

### 9) Implementation Phases
- Phase 1: Routing + new layout shell (sidebar, header, routes).
- Phase 2: Detail page + triage route scaffolding.
- Phase 3: Bulk action infrastructure + list filters.
- Phase 4: Triage queue UI + keyboard shortcuts.
- Phase 5: Settings page + preferences migration.

## Key Files Reviewed
- `frontend/src/App.tsx`
- `frontend/src/components/*`
- `frontend/src/components/modals/*`
- `frontend/src/hooks/*`
- `frontend/src/api/movies.ts`
- `frontend/src/types/index.ts`
