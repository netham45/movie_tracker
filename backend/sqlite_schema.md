# Unified SQLite Data Model

This schema replaces the current YAML/JSON caches with a single SQLite
database for movies, people, lists, ratings, recommendations, and user
preferences.

Assumptions:
- Single-user today, but the schema supports multiple users.
- Titles are normalized in app code (lowercase, strip punctuation) into
  `normalized_title` fields for de-duping.
- Timestamps are stored as ISO-8601 strings via `datetime('now')`.

## Core tables

```sql
PRAGMA foreign_keys = ON;

CREATE TABLE schema_migrations (
  version TEXT PRIMARY KEY,
  applied_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  display_name TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  last_active_at TEXT
);

CREATE TABLE movies (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  original_title TEXT,
  normalized_title TEXT NOT NULL,
  year INTEGER,
  imdb_id TEXT,
  tmdb_id TEXT,
  runtime_min INTEGER,
  plot TEXT,
  poster_url TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (normalized_title, year),
  UNIQUE (imdb_id),
  UNIQUE (tmdb_id)
);

CREATE TABLE people (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  normalized_name TEXT NOT NULL,
  imdb_id TEXT,
  tmdb_id TEXT,
  UNIQUE (normalized_name),
  UNIQUE (imdb_id),
  UNIQUE (tmdb_id)
);

CREATE TABLE movie_people (
  movie_id INTEGER NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
  person_id INTEGER NOT NULL REFERENCES people(id) ON DELETE CASCADE,
  role_type TEXT NOT NULL,
  role_order INTEGER,
  character_name TEXT,
  PRIMARY KEY (movie_id, person_id, role_type, role_order),
  CHECK (role_type IN ('director','writer','cast','producer','other'))
);

CREATE TABLE list_categories (
  id INTEGER PRIMARY KEY,
  key TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  sort_order INTEGER NOT NULL
);

CREATE TABLE user_movie_lists (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  movie_id INTEGER NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
  list_category_id INTEGER NOT NULL REFERENCES list_categories(id),
  added_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  notes TEXT,
  source TEXT,
  PRIMARY KEY (user_id, movie_id)
);

CREATE TABLE user_ratings (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  movie_id INTEGER NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
  score INTEGER NOT NULL,
  scale INTEGER NOT NULL DEFAULT 10,
  source TEXT NOT NULL DEFAULT 'user',
  rated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (user_id, movie_id, source)
);

CREATE TABLE genres (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);

CREATE TABLE keywords (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);

CREATE TABLE tags (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);

CREATE TABLE user_genre_preferences (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  genre_id INTEGER NOT NULL REFERENCES genres(id) ON DELETE CASCADE,
  weight REAL DEFAULT 1.0,
  source TEXT,
  PRIMARY KEY (user_id, genre_id)
);

CREATE TABLE user_keyword_preferences (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  keyword_id INTEGER NOT NULL REFERENCES keywords(id) ON DELETE CASCADE,
  weight REAL DEFAULT 1.0,
  source TEXT,
  PRIMARY KEY (user_id, keyword_id)
);

CREATE TABLE movie_keywords (
  movie_id INTEGER NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
  keyword_id INTEGER NOT NULL REFERENCES keywords(id) ON DELETE CASCADE,
  PRIMARY KEY (movie_id, keyword_id)
);

CREATE TABLE movie_genres (
  movie_id INTEGER NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
  genre_id INTEGER NOT NULL REFERENCES genres(id) ON DELETE CASCADE,
  PRIMARY KEY (movie_id, genre_id)
);

CREATE TABLE user_movie_tags (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  movie_id INTEGER NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
  tag_id INTEGER NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
  tagged_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, movie_id, tag_id)
);

CREATE TABLE recommendation_queue (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  movie_id INTEGER REFERENCES movies(id) ON DELETE SET NULL,
  title TEXT,
  normalized_title TEXT NOT NULL,
  payload_json TEXT,
  source TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'queued',
  queue_position INTEGER,
  queued_at TEXT NOT NULL DEFAULT (datetime('now')),
  last_seen_at TEXT,
  CHECK (payload_json IS NULL OR json_valid(payload_json)),
  CHECK (status IN ('queued','accepted','rejected','snoozed','expired'))
);

CREATE TABLE recommendation_cache (
  id INTEGER PRIMARY KEY,
  seed_movie_id INTEGER REFERENCES movies(id) ON DELETE SET NULL,
  seed_title TEXT NOT NULL,
  recommendations_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  expires_at TEXT,
  CHECK (json_valid(recommendations_json))
);

CREATE TABLE related_movies_cache (
  id INTEGER PRIMARY KEY,
  seed_movie_id INTEGER REFERENCES movies(id) ON DELETE SET NULL,
  seed_title TEXT NOT NULL,
  related_json TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  expires_at TEXT,
  CHECK (json_valid(related_json))
);

CREATE TABLE ai_response_cache (
  cache_key TEXT PRIMARY KEY,
  model TEXT NOT NULL,
  request_json TEXT NOT NULL,
  response_text TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  expires_at TEXT,
  CHECK (json_valid(request_json))
);

CREATE TABLE movie_description_cache (
  id INTEGER PRIMARY KEY,
  movie_id INTEGER REFERENCES movies(id) ON DELETE SET NULL,
  source TEXT NOT NULL,
  language TEXT NOT NULL DEFAULT 'en',
  description_text TEXT NOT NULL,
  payload_json TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  expires_at TEXT,
  UNIQUE (movie_id, source, language),
  CHECK (payload_json IS NULL OR json_valid(payload_json))
);

CREATE TABLE movie_asset_cache (
  id INTEGER PRIMARY KEY,
  movie_id INTEGER REFERENCES movies(id) ON DELETE SET NULL,
  asset_type TEXT NOT NULL,
  source TEXT,
  source_url TEXT,
  local_path TEXT,
  etag TEXT,
  width INTEGER,
  height INTEGER,
  fetched_at TEXT NOT NULL DEFAULT (datetime('now')),
  expires_at TEXT,
  CHECK (asset_type IN ('poster','backdrop','thumbnail'))
);

CREATE TABLE user_profile_aggregates (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  profile_key TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  computed_at TEXT NOT NULL DEFAULT (datetime('now')),
  expires_at TEXT,
  source TEXT,
  UNIQUE (user_id, profile_key),
  CHECK (json_valid(payload_json))
);

CREATE TABLE audit_log (
  id INTEGER PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  action TEXT NOT NULL,
  payload_json TEXT,
  source TEXT,
  request_id TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  CHECK (payload_json IS NULL OR json_valid(payload_json))
);

CREATE TABLE recent_rejects (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  normalized_title TEXT NOT NULL,
  rejected_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (user_id, normalized_title)
);

CREATE TABLE user_snoozes (
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  movie_id INTEGER REFERENCES movies(id) ON DELETE SET NULL,
  title TEXT,
  normalized_title TEXT,
  snoozed_until TEXT NOT NULL,
  reason TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  CHECK (movie_id IS NOT NULL OR title IS NOT NULL)
);
```

## Seed data

```sql
INSERT INTO list_categories (key, display_name, sort_order) VALUES
  ('watched', 'Watched', 1),
  ('want_to_watch', 'Want to Watch', 2),
  ('not_interested', 'Not Interested', 3),
  ('undecided', 'Undecided', 4);
```

## Indexes

```sql
CREATE INDEX idx_movies_normalized_title ON movies(normalized_title);
CREATE INDEX idx_people_normalized_name ON people(normalized_name);
CREATE INDEX idx_movie_people_movie ON movie_people(movie_id);
CREATE INDEX idx_movie_people_person ON movie_people(person_id);
CREATE INDEX idx_user_movie_lists_category ON user_movie_lists(list_category_id);
CREATE INDEX idx_user_ratings_movie ON user_ratings(movie_id);
CREATE INDEX idx_recommendation_queue_status ON recommendation_queue(status);
CREATE INDEX idx_recommendation_queue_user ON recommendation_queue(user_id, status);
CREATE INDEX idx_recommendation_cache_seed ON recommendation_cache(seed_title);
CREATE INDEX idx_related_movies_cache_seed ON related_movies_cache(seed_title);
CREATE INDEX idx_ai_response_cache_expires ON ai_response_cache(expires_at);
CREATE INDEX idx_movie_description_cache_movie ON movie_description_cache(movie_id, source);
CREATE INDEX idx_movie_asset_cache_movie ON movie_asset_cache(movie_id, asset_type);
CREATE INDEX idx_user_profile_aggregates_user ON user_profile_aggregates(user_id, profile_key);
CREATE INDEX idx_audit_log_entity ON audit_log(entity_type, entity_id, created_at);
CREATE INDEX idx_recent_rejects_user ON recent_rejects(user_id, rejected_at);
CREATE INDEX idx_user_snoozes_user ON user_snoozes(user_id, snoozed_until);
```

## Migration plan (YAML/JSON -> SQLite)

1. Initialize SQLite DB, apply schema, seed `list_categories`, create a
   default `users` row (id = 1).
2. Import `movies.yaml`:
   - For each list (`watched`, `want_to_watch`, `not_interested`, `undecided`),
     upsert into `movies` using normalized title + year (parse year from
     trailing "(YYYY)" when present).
   - Insert into `user_movie_lists` with matching `list_category_id`.
   - For watched movies, insert into `user_ratings` using `score`.
   - Import `keywords` into `keywords` + `movie_keywords`.
   - Import `description` into `movies.plot` when present.
3. Import `preferences` from YAML:
   - Upsert `genres` and `keywords`, then insert into
     `user_genre_preferences` and `user_keyword_preferences`.
   - Store `comments` in a small `user_notes` record (or extend `users`
     with a `comments` field if preferred).
4. Import cache files:
   - `cache/recommendations/*.json` -> `recommendation_cache`.
   - `cache/recommendations/*.json` (related-movies mode) -> `related_movies_cache`.
   - `cache/recent_rejects.json` -> `recent_rejects`.
   - `cache/ai_responses/*.json` -> `ai_response_cache`.
   - `cache/movie_metadata.json` -> `movie_description_cache` (source='metadata')
     and/or `movies.plot` as a fallback.
   - `cache/posters/*` -> `movie_asset_cache` (store file path + source URL).
5. Recommendation queue:
   - Replace in-memory queue with `recommendation_queue` (status=queued).
6. Snooze:
   - Replace any in-memory snooze logic with `user_snoozes`.
7. Cutover:
   - Feature-flag new DB paths, run dual-write for one release, then remove
     YAML/JSON write paths.
8. Backfill people/credits:
   - When OMDB or AI payloads include credits, insert `people` and
     `movie_people` records.
9. Profile aggregates:
   - Compute initial aggregates into `user_profile_aggregates` (top genres,
     keywords, watch counts, rating distributions).

Notes:
- A separate `user_notes` table is optional if comments are large; otherwise
  add `comments TEXT` to `users` and migrate there.
- If you need multi-list support per movie, replace the `PRIMARY KEY` on
  `user_movie_lists` with `(user_id, movie_id, list_category_id)`.
