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
