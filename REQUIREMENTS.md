# SahayataHealth Prototype Requirements

## Purpose and users

Provide a voice-first, low-friction information helper for rural, semi-urban, and small-town families in India. A person should be able to speak or type a short question, review speech transcription before it is processed, and receive a cautious, plain-language answer with practical next questions.

## Supported user journey

1. Choose Hindi, Telugu, Tamil, Kannada, Marathi, Bengali, or English.
2. The visible interface, prompts, helper cards, result cards, and spoken answer use the selected language. Brand names, medicine compositions, policy terms, and scheme acronyms may remain in their commonly used form.
3. Tap the microphone to start/stop, or press and hold while speaking. If speech recognition is unavailable or denied, typed input and sample presets remain usable.
4. Review the recognized transcript in an editable field. The user must select **Continue with this question** before the transcript is processed. Typed input is submitted with **Ask**.
5. If the intent, speech confidence, medicine name/strength, or amount is uncertain, ask at most two short clarifying questions. Never silently guess a medicine name or a surgery quote amount. Show the heard amount in rupees and require confirmation before comparison.
6. Show structured cards: **What This Means**, **Rate / Generic Match**, and **What to Ask Next**.
7. Offer **Repeat aloud**, **Ask a follow-up**, and **Start a new check**. A new check clears on-page conversation state.

## Functional scope

- **TPA cashless query/rejection:** explain sample rejection/query language and provide questions to ask the hospital or insurer.
- **PM-JAY surgery estimate:** compare a user-confirmed quote to bundled illustrative package data and identify inclusions to verify.
- **Jan Aushadhi generic match:** show known sample brand, salt/composition, strength, form, and generic match. Unknown medicines are clarified, not guessed.
- **Language fallback:** each named language option must localize UI, clarification/fallback text, helper cards, result summaries, and speech synthesis text. “Other / mixed language” uses the English fallback and states this clearly.
- **Test presets:** keep one sample for each helper available without speech input.

## Safety, privacy, and operation

- Use local sample data only; clearly identify sample PM-JAY amounts and medicine matches as non-official and illustrative.
- Display an informational-only, non-advisory disclaimer.
- Do not upload or persist patient PII or raw audio. Explain that browser speech recognition may use the browser provider's service.
- No `.env` file or API secret is required to run `docker compose up`. Optional unconfigured integrations must display **key not set**.
- If an answer cannot be safely classified, show an actionable fallback instead of a confident or success-shaped guess.

## Acceptance criteria

- Selecting any named language changes the document language, page heading, main controls, and helper/result text to that language.
- A voice transcript remains editable and is not processed until the user selects **Continue with this question**.
- Spoken answer text and its browser speech-synthesis locale match the selected language where a translation is provided.
- A Telugu cashless rejection query can complete from voice transcription to result, be repeated aloud, accept a follow-up, and reset without browser storage.
- A quote containing “1 lakh” is shown as ₹1,00,000 for confirmation before comparison.
- One automated end-to-end browser test covers the language selection and core voice-led TPA journey described above.
- Before release, evaluate code quality, security and privacy, efficiency, testing, accessibility, and alignment with this problem statement using the evidence-based checklist in `TESTING_GUIDE.md`. Mark unavailable or unmeasured checks as unverified rather than passing them by assumption.

## End-to-end test

Run `npm install`, install the Playwright Chromium browser with `npx playwright install chromium`, then run:

```powershell
npm run test:e2e
```

The single browser journey checks all seven named interface locales and the TPA, PM-JAY, and Jan Aushadhi sample results in each locale. It also mocks speech recognition and synthesis, transcribes a Telugu cashless-claim question, checks the review/continue action and localized result/audio locale, repeats the answer, submits a follow-up, and verifies that **Start a new check** clears the page state.
