# ScamCheck AU — Stage 5

Stage 5 builds the result experience to match the supplied Result screen reference and makes the “I already clicked / entered details / paid” recovery flow a usable checklist.

## What's new

- Extracted the result UI into `components/ResultView/` so the verdict view is separate from the home form.
- Result hierarchy: confidence and category, verdict, plain-English summary, risk score bar, numbered warning signs, and numbered next steps.
- Reporting links are shown for Suspicious and Likely scam results.
- Low-confidence and rules-only notes are surfaced without hiding the core result.
- “Check another message” clears the current result and returns to the checker.
- Recovery guide has three clear scenarios: clicked, entered details, or paid.
- Recovery actions use a tickable checklist with progress feedback; category-specific steps are combined with general safety guidance.
- Added IDCARE as an Australian identity-support resource.
- Result view is responsive and uses the existing CSS variables and CSS Modules. No new dependencies.

## Run

1. Keep your existing `.env.local` file. Do not commit or share it.
2. From this folder, run `npm install` if dependencies are not installed.
3. Run `npm run dev` and open `http://localhost:3000`.

## Test manually

1. Submit a known test message and confirm the result view shows the confidence, category, verdict, score, warning signs and next steps.
2. Test all three verdict labels: `fine`, `suspicious`, and `scam`.
3. Confirm reporting links appear for Suspicious and Likely scam, and do not appear for Probably fine.
4. Open the recovery guide and select each of the three scenarios.
5. Tick and untick checklist items; verify the progress indicator updates.
6. Choose “Check another message” and verify the form is reset.
7. Repeat at mobile width and navigate with keyboard only.

## Notes

- Stage 5 builds on the Stage 4 project and retains screenshot extraction and the editable extraction confirmation step.
- The recovery checklist is guidance, not a substitute for contacting a bank or relevant organisation immediately when money or credentials may be at risk.
- No messages or screenshots are stored by these components.
