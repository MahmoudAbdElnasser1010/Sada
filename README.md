# Sada: national participation platform (UX challenge prototype)

Next.js 16 (App Router, TypeScript). No backend: Sada's answers are scripted in `lib/sada.ts`, and every finding points at a real record in `lib/data.ts`.

## Run it

Requires Node 20 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

Production build: `npm run build && npm start`.
Static export (for any static host): `STATIC_EXPORT=1 npm run build`, which writes the site to `out/`.

## Demo script (about 90 seconds)

1. **Home**: hero with *Ask Sada*, "Closing this week", role filter (no AI), open consultations, index, *Your input, on the record*.
2. Click the example **"Is anything being decided that affects my café?"**
3. **Searching**: context chips (editable), real progress steps, sources being checked.
4. **Results**: 3 findings. Each has *From the proposal* (official, cited §) and *Sada's reading* (ochre, labelled), relevance in words with the match basis, status, and source.
   - Try **View source** (side panel, quoted lines highlighted, Esc to close).
   - Try **+ Add detail → Takes card payments**: Digital Payments moves to *Likely affects you*.
   - Open **Also checked** to see what was ruled out and why.
5. **Read & respond** on *Small Business Licensing Reform*: the official page, with *From your briefing* in the rail.
6. Ask **"Will my café definitely have to increase its prices?"**: the honest cannot-answer state, with paragraph citations you can click.
7. **Raise this in your response** → the form (AI off) → **Review response** → **Submit response** → receipt with the echo trail and follow toggle.
8. **Back to your briefing** restores the results without searching again.

Other scripted questions: *What's changing in public transport?*, *Show me consultations relevant to parents.*, *What policies affect small businesses?* Anything else falls back to a labelled keyword match, or an honest "didn't find" state.

## Structure

- `app/page.tsx`: homepage (hero with Ask Sada / keyword search, quick tasks, open consultations, topics, outcomes)
- `app/topics`, `app/departments`, `app/outcomes`, `app/how-it-works`, `app/my-responses`: browse and information pages
- `components/Logo.tsx`: the Sada emblem and bilingual wordmark
- `components/AskSada.tsx`: hero → briefing (context, searching, results, source panel)
- `components/ConsultationDetail.tsx`: policy page + "Ask about this proposal" rail
- `components/RespondFlow.tsx`: form → review → receipt
- `lib/data.ts`: fictional consultations and outcomes; `lib/sada.ts`: scripted agent
- `app/globals.css`: the "Civic Formal" design system (tokens at the top)

The prototype's "today" is fixed to 1 December 2026, so countdowns stay stable.

## Live demo (GitHub Pages)

https://mahmoudabdelnasser1010.github.io/Sada/

To rebuild it: `STATIC_EXPORT=1 BASE_PATH=/Sada npm run build`, then publish `out/` (plus an empty `.nojekyll` file) to the `gh-pages` branch.
