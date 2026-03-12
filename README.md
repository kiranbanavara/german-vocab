# German B2 Flashcards

A chapter-based flashcard app with spaced repetition, streak tracking, mastery progress, chapter uploads, and quiz mode.

## Features
- Built-in themed chapters, each with 500 cards
- Dedicated chapter reselection UI (via `Reselect Chapter` button)
- Admin tab for chapter imports only (JSON + CSV)
- Admin tab includes export for the active chapter (`Download JSON` / `Download CSV`)
- Flashcards with flip behavior:
  - German word (+ article when present)
  - English meaning
  - German usage example
- Spaced repetition levels:
  - `new`
  - `learning`
  - `review`
- `Mark Known` updates card level and next due schedule
- Intelligent ordering prioritizes due/new cards first
- Study streak tracking (daily)
- Chapter mastery progress and level breakdown
- Quiz mode (10 multiple-choice questions from selected chapters) with scoring

## Run
Use a local server (JSON files are fetched):

```bash
cd /Users/I041095/Documents/Projects/Codex/german-vocab
python3 -m http.server 8000
```

Open:
- http://localhost:8000

## Data Files
- Manifest: `data/chapters-manifest.json`
- Built-in chapter files: `data/chapter-*.json`
- Base source list: `data/vocab-b2-500.json`

## Add New Chapters
### JSON format

```json
{
  "id": "health-fitness",
  "title": "Health & Fitness",
  "description": "Body, healthcare, healthy routines, and fitness communication.",
  "cards": [
    {
      "id": "health-1",
      "word": "Gesundheit",
      "article": "die",
      "english": "health",
      "type": "noun",
      "usage": "Die Gesundheit spielt im Alltag eine zentrale Rolle."
    }
  ]
}
```

Required per card: `word`, `english`, `usage`
Optional per card: `id`, `article`, `type`

### CSV format
Headers:

```csv
id,word,article,english,type,usage
```

Required headers: `word`, `english`, `usage`
Optional headers: `id`, `article`, `type`

Optional metadata lines at top of CSV:

```text
# id: health-fitness
# title: Health & Fitness
# description: Vocabulary for healthcare and fitness.
```

Sample upload file:
- `data/sample-upload-chapter.json`

## Scripts
- Generate base 500 vocab list: `node scripts/generate_vocab.mjs`
- Build themed chapters + manifest: `node scripts/build_chapters.mjs`

## CI/CD Pipelines
- `Quality Checks` workflow:
  - Runs on push/PR for `develop` and `main`
  - Lints HTML + JS and performs JS syntax check
- `Deploy Pipelines` workflow:
  - `develop` branch:
    - Runs validation and packages a deployment artifact
    - Marks deployment in the `development` environment
  - `main` branch:
    - Runs validation and deploys to GitHub Pages using the `production` environment
  - Manual run is supported via `workflow_dispatch` with target `development` or `production`

### Recommended Git Flow
1. Create feature branches from `develop`
2. Merge feature branch -> `develop` (dev pipeline runs)
3. Merge `develop` -> `main` for production release
4. `main` deploys to production automatically

### GitHub Setup
1. In repo settings, set **Pages** source to **GitHub Actions**
2. Create environments:
   - `development`
   - `production`
3. Add required reviewers on `production` environment for deployment approval (recommended)

### Develop Preview (GitHub-only)
`develop` auto-publishes a static preview to the `gh-pages-dev` branch via workflow `Deploy Develop Preview Branch`.

- Preview branch URL (code view):
  - https://github.com/kiranbanavara/german-vocab/tree/gh-pages-dev

To test this preview as a hosted site (manual, because GitHub Pages supports one source per repo):
1. Repo Settings -> Pages
2. Switch source from `GitHub Actions` to `Deploy from a branch`
3. Choose branch `gh-pages-dev` and folder `/ (root)`
4. Open `https://kiranbanavara.github.io/german-vocab/`
5. After testing, switch back to `GitHub Actions` for production pipeline

Recommended usage:
- Day-to-day dev preview: use `gh-pages-dev` branch output
- Production hosting: keep Pages on `GitHub Actions` + `main`
