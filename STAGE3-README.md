# ScamCheck AU — Stage 3

This archive is the Stage 2 project with the Stage 3 Groq analysis integration applied.

## Apply / run

1. Extract this archive. It contains the complete `scamcheck-au/` project.
2. Copy `.env.example` to `.env.local`.
3. Add your Groq API key to `GROQ_API_KEY` in `.env.local`.
4. Run `npm install` and then `npm run dev`.
5. Open http://localhost:3000.

The Groq API key is read only by server-side code. Never commit `.env.local`.

## Stage 3 behaviour

- Rules and link analysis run before AI.
- Prompt-injection heuristic matches skip AI and return a low-confidence rules-only result.
- Groq analysis requests JSON and validates the exact response schema.
- Invalid JSON is retried once on the same model.
- HTTP 429 from the primary model triggers one attempt sequence on the fallback model (including one retry for invalid JSON).
- Other Groq failures return a rules-only result.
- Scores blend rules (60%) and AI (40%); existing hard overrides remain in `lib/scoreVerdict.js`.
- Messages, model responses and URLs are not logged or stored.

## Environment variables

See `.env.example`. Model identifiers are configurable through environment variables; confirm current model availability and free-tier limits in your Groq account before deployment.

## Verification performed for this archive

- JavaScript syntax checks passed for all `lib/*.js` files and `app/api/analyse/route.js`.
- JSON parsing checks passed for all three data files.
- A full Next.js build was not completed in this environment because `npm install` timed out. Run `npm install` and `npm run build` locally to complete that check.

## Important scope note

`GROQ_VISION_MODEL` is configured for Stage 4. Screenshot upload and `/api/extract` are not part of this Stage 3 archive.
