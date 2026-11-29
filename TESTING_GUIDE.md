# SahayataHealth Testing Guide

This guide is written in English and covers startup, language selection, voice and text input, all three sample helpers, clarification and fallback behavior, result controls, privacy, and the automated end-to-end test.

## 1. Before testing

- Use sample or fictional information only. Do not enter real names, policy numbers, claim numbers, prescriptions, or other patient details.
- The app uses bundled sample data. Its results are informational, not medical, legal, insurance, or financial advice.
- For microphone testing, use a browser that supports speech recognition and allow microphone access for `localhost`. Browser speech recognition may use the browser provider's service.

## 2. Start the app

### Docker

From the project directory, run:

```powershell
docker compose up --build
```

1. Confirm the container starts without an `.env` file or API key.
2. Open [http://localhost:8080](http://localhost:8080).
3. Confirm the SahayataHealth page loads and the sample helper buttons appear.
4. Confirm the page shows the sample-mode **key not set** notice and informational disclaimer.
5. Stop the foreground process with `Ctrl+C`. If it was started in detached mode, run:

```powershell
docker compose down
```

### Automated browser test

Install the JavaScript dependencies and the Playwright browser once, then run the test:

```powershell
npm install
npx playwright install chromium
npm run test:e2e
```

The automated test mocks speech recognition and speech synthesis. It does not need a microphone, API key, or real voice service.

## 3. Check the starting screen

1. Load the app in a fresh tab.
2. Confirm the starting state says the user is ready to begin.
3. Confirm the microphone button has a clear start-speaking label and the text input and **Ask** button are available.
4. Confirm all three sample buttons are visible:
   - Cashless claim query
   - PM-JAY surgery quote
   - Generic medicine match
5. Confirm the three helper descriptions, privacy notice, and disclaimer are visible.

**Expected:** The page is usable without signing in, configuring a secret, or providing personal information.

## 4. Check language selection

Select each named language in turn: Hindi, Telugu, Tamil, Kannada, Marathi, Bengali, and English (India).

For each selection:

1. Confirm the page heading, main controls, helper descriptions, status text, and placeholders change to the selected language.
2. Run one or more sample helpers and confirm the result cards and questions also use that language.
3. Use **Repeat aloud** and confirm the spoken response uses the selected language when the browser has a suitable voice.
4. Confirm common technical terms, brand names, medicine compositions, and scheme acronyms may remain in their commonly used form.

Then select **Other / mixed language**.

**Expected:** The app uses its English fallback and indicates that this is a fallback. It must not present an unsupported translation as if it were available.

## 5. Check voice input and transcript review

Use localhost so the browser can request microphone access.

1. Select Telugu (or another language supported by the browser).
2. Select the microphone button and allow microphone access when prompted.
3. Say a fictional sample question, such as: “నా క్యాష్‌లెస్ క్లెయిమ్ ఎందుకు రిజెక్ట్ అయింది”.
4. Stop recording using the microphone control.
5. Review the recognized text in the editable transcript field.
6. Confirm the question has **not** been processed yet.
7. Edit a word in the transcript, then select **Continue with this question**.
8. Confirm the result reflects the edited transcript and appears in the selected language.
9. Repeat with another supported language if available.

**Expected:** Speech recognition fills an editable transcript. It is processed only after the user selects **Continue with this question**. The speech-synthesis locale follows the selected language.

### Press-and-hold interaction

1. Press and hold the microphone button while speaking.
2. Release after finishing the sample phrase.
3. Confirm listening stops and the transcript can be reviewed and continued.

### Low-confidence or unclear voice

If the browser produces low-confidence speech during manual testing:

1. Confirm the app asks the user to check or edit the words before proceeding.
2. Edit the transcript or confirm the recognized words.
3. Confirm no ambiguous medicine name or amount is silently accepted.

The automated test uses a high-confidence mocked transcript; it does not simulate low-confidence recognition.

## 6. Check typed questions and sample presets

### Typed question

1. Enter `My cashless claim was queried for non-payable items` in the text field.
2. Select **Ask**.
3. Confirm a result appears without using the microphone.

### Sample presets

1. Select each sample button separately.
2. Confirm the relevant helper runs using the bundled sample data.
3. Confirm **Start a new check** clears the current result before starting the next sample.

**Expected:** Typing and all three presets remain usable when microphone permission is denied or speech recognition is unavailable.

## 7. Check the TPA cashless helper

### Non-payable items

1. Select **Cashless claim query**.
2. Confirm the result explains that non-payable items may be outside policy coverage and that a query is not always a final rejection.
3. Confirm the cards include a plain-language explanation, claim wording, and practical questions to ask.
4. Confirm the result is identified as sample information.

### Other sample wording

Submit these fictional questions one at a time:

- `My TPA asked for documents`
- `The insurer mentioned a waiting period`
- `The hospital says the coverage limit is exhausted`
- `My cashless claim was rejected`

**Expected:** The helper gives the corresponding sample explanation and questions. It must not claim to have checked a real policy or claim.

### Clarification

1. Submit `Insurance asked something`.
2. Confirm the app asks what the message said rather than inventing a reason.
3. Enter `They asked for documents` and continue.
4. Confirm the result explains that more information may be needed.

## 8. Check the PM-JAY surgery estimate helper

### Quote comparison and confirmation

1. Select **PM-JAY surgery quote**.
2. Confirm the app asks you to verify the recognized quote amount before comparing it.
3. Check that the quote is shown in rupees.
4. Select **Yes, continue**.
5. Confirm the result compares the knee-replacement sample quote with the bundled illustrative reference amount and lists items to verify with the hospital.
6. Confirm the result says the sample is not an official or guaranteed package rate and does not establish coverage or the amount owed.

### Edit the amount

1. Start the PM-JAY sample again.
2. When asked to confirm the amount, edit the amount in the field.
3. Select **Edit and continue**.
4. Confirm the result uses the edited amount.

### Indian-number amount and ambiguity

1. Ask: `Is this PM-JAY knee replacement quote of 1 lakh reasonable?`
2. Confirm the confirmation step shows **₹1,00,000** before comparison.
3. Try a question containing two different quote amounts.
4. Confirm the app asks for one total quote amount instead of silently choosing one.

### Missing procedure

1. Ask: `Can you check this PM-JAY surgery quote?`
2. Confirm the app asks which surgery the quote is for.
3. Enter `cataract` and continue.
4. Confirm the result is for the cataract sample package and identifies its reference as illustrative.

## 9. Check Jan Aushadhi medicine matching

### Known medicine

1. Select **Generic medicine match**.
2. Confirm the result shows the sample brand, salt/composition, strength, form, generic match, and Jan Aushadhi availability reminder.
3. Try `Find the generic for Crocin 650 mg`.
4. Confirm the match is for the sample paracetamol product and the strength and form are shown.

### Unknown medicine or strength

1. Ask for a fictional medicine name that is not in the sample list, such as `Find the generic for Examplebrand 123 mg`.
2. Confirm the app asks for the exact medicine name rather than guessing a match.
3. Try a known brand with a strength that differs from the sample entry.
4. Confirm the app asks the user to check the strength.
5. Confirm the result does not tell the user to change or substitute a prescribed medicine.

## 10. Check result controls and follow-up

After any helper displays a result:

1. Select **Repeat aloud**.
2. Confirm the current response is spoken again in the selected speech language, if speech synthesis is available.
3. Select **Ask a follow-up**.
4. Enter a short related question and select **Ask**.
5. Confirm the app uses the related helper where possible.
6. Select **Start a new check**.
7. Confirm the result and transcript are cleared, the app returns to its ready state, and the input is empty.
8. Reload the page and confirm the previous on-page conversation is not restored.

## 11. Check fallback and browser limitations

### Speech recognition unavailable or denied

1. Deny microphone access, or use a browser without speech-recognition support.
2. Confirm the app explains that voice input is unavailable or permission is off.
3. Submit a typed question and select a sample preset.
4. Confirm both paths still work.

### Unsupported question

1. Submit an unrelated question, such as `What is the weather today?`
2. Confirm the app shows an actionable fallback and keeps the sample buttons available.

### Speech synthesis unavailable

1. Use a browser or device without speech synthesis, if available.
2. Confirm the visible result remains usable even if no spoken response is produced.

## 12. Check privacy and local-only behavior

1. Confirm the privacy notice and disclaimer remain visible.
2. Do not enter real patient details during this test.
3. After using a helper, inspect the browser's local storage and session storage for the app origin.
4. Confirm the app has not saved conversation data there.
5. Confirm **Start a new check** clears the current on-page state.
6. Confirm the page still works without an `.env` file or API key and displays the sample-mode **key not set** notice.

## 13. Automated test coverage

Run:

```powershell
npm run test:e2e
```

The single Playwright journey checks:

- All seven named interface languages and their document-language attributes.
- TPA, PM-JAY, and medicine sample results in each named language.
- A mocked Telugu voice transcript, editable transcript review, and explicit continue action.
- Telugu result text and the selected speech-synthesis language.
- Repeat, follow-up, and new-check reset behavior.
- No local-storage persistence of the conversation.

The automated test does not use a physical microphone, verify real device voice quality, simulate microphone permission denial, or validate live insurer, hospital, PM-JAY, or pharmacy data.

## 14. Prototype quality gate

Use this gate for every prototype change, not only the healthcare flows. Record the evidence and gaps; use **verified**, **partially verified**, **not verified**, or **not applicable** for each category. A checklist is not a numeric scoring system.

| Category | Check for this prototype | Evidence and limitations |
|---|---|---|
| Code quality | Review the diff and run all applicable formatter, lint, type-check, build, and test commands. Check error handling and consistency with the requirements. | `npm run test:e2e` passes the single Playwright journey. `package.json` currently defines no lint, type-check, or build script. |
| Security and privacy | Check secret handling, untrusted input rendering, data persistence, network calls, permissions, and dependencies. Validate privacy and safety copy against actual behavior. | `npm audit` reported zero dependency vulnerabilities when this guide was updated. The app renders user-entered text as text or escapes it before HTML insertion, and the test checks local storage remains empty. This audit does not replace a security review; session storage and browser speech-provider handling are not covered by the automated test. |
| Efficiency | Inspect avoidable work, dependencies, and asset size. Measure startup, page load, or interactions against an explicit target when one exists. | No performance budget or benchmark is defined, so no performance score is verified. |
| Testing | Map requirements to tests; exercise normal, boundary, failure, and reset paths. Separate automated coverage from manual checks and external-service behavior. | The existing end-to-end journey passes and checks all seven named locales, sample helpers, mocked Telugu speech, follow-up, reset, and local storage. Many edge cases in this guide remain manual; real microphone behavior and live external data are not tested. |
| Accessibility | Check semantic landmarks, labels, keyboard access, focus visibility, announcements, responsive behavior, and contrast. Run automated accessibility tooling if available, then manually check keyboard and assistive-technology-sensitive flows. | The page includes landmarks, a skip link, labels, status announcements, and visible focus styling. No automated accessibility audit or manual screen-reader/contrast verification is configured, so accessibility is only partially verified. |
| Problem-statement alignment | Trace each requirement and user journey to code and a test or manual check. Verify that sample data, disclaimers, and limitations do not imply official or live decisions. | The requirements and guide cover the three bundled sample helpers, supported languages, transcript review, and disclaimers; the end-to-end test checks core sample and language flows. Not every manual scenario is automated. |

### Evidence procedure

1. Read the prototype requirements and identify its users, supported workflows, safety/privacy constraints, and acceptance criteria.
2. Inspect the changed implementation and data, then map each acceptance criterion to an automated test or a documented manual check.
3. Run the relevant tests and available quality/security commands. For this project, run `npm run test:e2e` and `npm audit`; use the Docker startup steps above when the container/runtime configuration changes.
4. For accessibility and efficiency, run available checks or measurements; if none exist, record the gap rather than assigning a passing result or score.
5. Report evidence, limitations, and follow-up checks separately for all six categories. Do not infer a 0–100 score from these statuses. Only report a numeric score when the evaluator, rubric, test inputs, and measurement are documented and reproducible.
