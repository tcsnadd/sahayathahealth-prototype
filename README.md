# SahayataHealth

A voice-first, static prototype for helping families understand common healthcare paperwork and costs. It uses bundled sample reference data only; it is not connected to a TPA, PM-JAY, or pharmacy service.

## Run with Docker

Requirements: Docker with the Compose plugin.

```powershell
docker compose up --build
```

Open [http://localhost:8080](http://localhost:8080). No `.env` file, account, API key, or external service is required. Stop with `Ctrl+C`; use `docker compose down` to stop and remove the container.

## Voice and privacy

- Speech recognition depends on browser support and may depend on the browser's own speech service. Microphone access requires a secure context (localhost qualifies) and user permission.
- Hindi, Telugu, Tamil, Kannada, Marathi, Bengali, and English selections localize the interface, sample helper answers, prompts, and spoken response text. “Other / mixed” uses the English fallback. Speech quality and locale support vary by device.
- After speech recognition, review or edit the transcript and select **Continue with this question** before it is processed. Low-confidence speech asks for confirmation.
- If speech recognition is unavailable or denied, enter a question in the text box and submit it. Spoken responses use the browser's speech synthesis when available.
- The app itself does not retain audio or patient details. Browser speech-recognition implementations may process audio using the browser's own service; check its privacy terms, or use text input if you prefer not to use speech recognition. Conversation text exists only in the open page and is cleared by **New check** or reload.
- No optional API-key-gated feature is enabled. If one is added later, an unset key should be presented as **key not set**, not silently treated as configured.
- **Informational only, not medical, legal, insurance, or financial advice.** Confirm eligibility, coverage, prices, and treatment decisions with the relevant official source or qualified professional.

## Included sample helpers

- TPA cashless rejection/query explanation and suggested questions.
- PM-JAY surgery package examples and quote checks.
- Jan Aushadhi brand/salt-to-generic sample matches.

Sample rates and mappings are illustrative, vary by state, hospital, and time, and are not official benefit or price guarantees. The app deliberately asks for clarification rather than guessing unknown medicine names or ambiguous numbers.

## End-to-end test

The browser journey uses Playwright and mocks speech recognition and speech synthesis; it does not require a microphone or external API key.

```powershell
npm install
npx playwright install chromium
npm run test:e2e
```

## Prototype quality checks

Before treating a prototype as ready, use the [testing and quality guide](TESTING_GUIDE.md) to review code quality, security and privacy, efficiency, testing, accessibility, and alignment with the requirements. Report evidence and gaps for each category; do not claim a numeric quality score unless it was produced by a documented, reproducible evaluator.
