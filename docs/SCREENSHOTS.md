# Application screenshots

Screenshots should show the actual application running locally. Do not use generated mockups, synthetic UI images, real patient information, API keys, or private account data.

## Recommended captures

Save optimized PNG or WebP files in this folder, then embed them in the root README.

1. **Authentication** — registration or sign-in screen.
2. **Assistant workspace** — signed-in chat screen with the dark responsive layout.
3. **Document workflow** — successful upload of a synthetic/de-identified sample PDF and the upload confirmation.
4. **Document-aware answer** — a sample question with a response and source attribution, if visible in the UI.

## Capture checklist

- Use a clean demo account and synthetic sample content only.
- Remove browser notifications and unrelated desktop UI.
- Capture at a consistent desktop viewport; optionally add a mobile-width capture to demonstrate responsiveness.
- Do not expose email addresses, access tokens, API keys, local filesystem paths, or personal health identifiers.
- Use descriptive filenames such as `auth-screen.png`, `assistant-workspace.png`, and `document-answer.png`.
- Keep each image reasonably compressed so the README loads quickly.

Once captured, add Markdown image references to the README, for example:

```md
![MediMind AI assistant workspace](docs/screenshots/assistant-workspace.png)
```
