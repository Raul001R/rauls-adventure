# Raul's Adventure

My portfolio, played like a small pixel-art RPG. Walk around the bedroom and open each object to see my projects, experience and more. Prefer plain text? Use the classic view at `/classic`.

Built with Next.js, TypeScript and Tailwind CSS. The room runs on a small canvas engine in `game/`, with its art drawn in code.

```bash
npm install
npm run dev
```

- `content/portfolio.ts` holds all the text. Adding an item there adds a slide and updates the classic page.
- `npm test` runs the tests.
- `DESIGN.md` is the original design spec.
