# ScamCheck AU — Stage 4

Stage 4 adds screenshot reading, editable extraction confirmation, recovery guidance, privacy information and friendly error handling on top of Stage 3.

## Groq models

- Vision: `qwen/qwen3.8-27b` (current Groq vision model; the endpoint accepts up to three images per request). The app accepts five uploads and sends them in ordered batches of three and two.
- Analysis: `openai/gpt-oss-120b`.
- Analysis fallback: `openai/gpt-oss-20b`.

Model IDs are configured in `.env.local` and `lib/config.js`. The retired Llama 4 Scout vision model is not used.

## Setup

1. Copy `.env.example` to `.env.local`.
2. Add your Groq API key.
3. Run `npm install` if needed.
4. Run `npm run dev`.

## Screenshot workflow

1. Choose up to five PNG, JPG or WebP images (5 MB each maximum).
2. Select **Read screenshot**. Images are sent in memory to `/api/extract` as base64 data URLs; they are not written to disk.
3. Review and edit the extracted message in the confirmation panel.
4. Confirm to send the corrected text to `/api/analyse`.

The vision model may misread small text or URLs. Always check the extracted text before analysing it.

## Recovery guidance

The result screen includes **I already clicked / entered details / paid**. It uses the selected scam category's `ifAlreadyActed` instructions from `data/categories.json`. If no category-specific instructions exist, it shows general safe contact advice.

## Privacy

The `/privacy` page explains that submitted text/images are sent to Groq for processing and are not stored by this site. Avoid uploading personal details. The app does not visit message links.

## Important limitations

- Screenshot links are only read as visible; the app does not expand or visit them.
- The app cannot verify screenshot authenticity.
- Groq's model availability, limits and terms can change. Re-check the current Groq console before public deployment.
- Results are guidance, not proof that a message is safe or fraudulent.

## Stage 4 manual test checklist

- Upload one PNG and confirm extracted text appears in an editable field.
- Upload multiple screenshots and verify reading order.
- Correct a deliberately misread URL before confirming.
- Try six files, an unsupported file type and a file over 5 MB.
- Try a blurry/empty screenshot.
- Select each recovery option and check category guidance.
- Disconnect the network during extraction and analysis; confirm the typed text remains available.
- Check keyboard focus, labels and mobile layout.

## Note on limits

The MVP's in-memory rate counter and serverless limitations remain a later hardening task. The screenshot endpoint enforces per-file size and image-count limits, but hosting platforms may impose their own request-body limits.
