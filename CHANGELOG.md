# Changelog

All notable changes to **Mosslog** are documented in this file.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/).

## [1.1.0] - 2026-12-12

### Added
- Custom dusty muted green sunrise logo (`BrandLogo`) in the top navbar and sign-in header.
- Matching SVG browser tab icon (`public/favicon.svg`) on a warm off-white badge for light and dark browser themes.
- Project metadata (`package.json`, `<meta>` description & theme color in `index.html`) and this `CHANGELOG.md`.

## [1.0.0] - 2026-12-11

### Added
- **Reflection Composer:** Text area with an attached local date picker and inline "+ Add category" creation on the go.
- **52-Week Heatmap:** Daily reflection activity grid (higher reflection count = darker dusty green), stats summary, and click-to-filter days.
- **Entries History:** Filter reflections by date or category and delete entries.
- **Accounts & Data Layer:** Email/password and Google OAuth authentication via Supabase Auth, plus a Local Preview fallback mode when `.env` is not configured.
- **Database Migrations:** Postgres schema (`categories` and `reflections`) with Row-Level Security (`0001_initial_schema.sql`) and `authenticated` table privileges (`0002_grant_table_permissions.sql`).
