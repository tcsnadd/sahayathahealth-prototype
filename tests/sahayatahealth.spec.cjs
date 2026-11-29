const { test, expect } = require("@playwright/test");
const translations = require("../public/data/translations.json");

test("language selection to spoken TPA answer to follow-up and reset", async ({ page }) => {
  await page.addInitScript(() => {
    window.SpeechRecognition = class {
      start() {
        window.__mockRecognition = this;
        if (this.onstart) this.onstart();
      }

      stop() {
        if (this.onend) this.onend();
      }
    };
    Object.defineProperty(window, "speechSynthesis", {
      configurable: true,
      value: {
        cancel() {},
        speak(utterance) {
          window.__lastSpeech = { lang: utterance.lang, text: utterance.text };
        }
      }
    });
  });

  await page.goto("/");

  const languageExamples = [
    ["hi-IN", "hi", "स्वास्थ्य के सवाल, आसान जवाब।"],
    ["te-IN", "te", "ఆరోగ్య సందేహాలకు సులభమైన సమాధానాలు."],
    ["ta-IN", "ta", "உடல்நலக் கேள்விகளுக்கு எளிய பதில்கள்."],
    ["kn-IN", "kn", "ಆರೋಗ್ಯದ ಪ್ರಶ್ನೆಗಳಿಗೆ ಸ್ಪಷ್ಟ ಉತ್ತರಗಳು."],
    ["mr-IN", "mr", "आरोग्यविषयक प्रश्नांची सोपी उत्तरे."],
    ["bn-IN", "bn", "স্বাস্থ্যপ্রশ্নের সহজ উত্তর।"],
    ["en-IN", "en", "Health questions, made clearer."]
  ];

  for (const [language, htmlLanguage, heading] of languageExamples) {
    await page.locator("#languageSelect").selectOption(language);
    await expect(page.locator("html")).toHaveAttribute("lang", htmlLanguage);
    await expect(page.locator("#pageTitle")).toHaveText(heading);
  }

  const helperCases = [
    { key: "tpa", sampleIndex: 0, headingKey: "claimWordingHeading" },
    { key: "pmjay", sampleIndex: 1, headingKey: "resultPmjayRate" },
    { key: "medicine", sampleIndex: 2, headingKey: "medicineMatchHeading" }
  ];
  const englishHeadings = {
    tpa: "Claim wording",
    pmjay: "Rate / sample comparison",
    medicine: "Rate / Generic Match"
  };
  const teluguHeadings = {
    tpa: "క్లెయిమ్ సందేశం",
    pmjay: "రేటు / నమూనా పోలిక",
    medicine: "ధర / జెనరిక్ సరిపోలిక"
  };

  for (const [language] of languageExamples) {
    await page.locator("#languageSelect").selectOption(language);
    for (const helper of helperCases) {
      await page.locator(".sample-button").nth(helper.sampleIndex).click();
      if (helper.key === "pmjay") {
        await expect(page.locator("#clarifyPanel")).toBeVisible();
        await page.locator("#confirmButton").click();
      }

      await expect(page.locator("#resultSection")).toBeVisible();
      const expectedHeading = language === "te-IN"
        ? teluguHeadings[helper.key]
        : language === "en-IN"
          ? englishHeadings[helper.key]
          : translations[language][helper.headingKey];
      await expect(page.locator("#matchHeading")).toHaveText(expectedHeading);
      await expect(page.locator("#meaningContent")).not.toBeEmpty();
      await expect(page.locator("#nextContent")).not.toBeEmpty();
      await page.locator("#newCheckButton").click();
      await expect(page.locator("#resultSection")).toBeHidden();
    }
  }

  await page.locator("#languageSelect").selectOption("te-IN");
  await page.locator("#micButton").click();
  await page.evaluate(() => {
    window.__mockRecognition.onresult({
      resultIndex: 0,
      results: [{
        isFinal: true,
        0: { transcript: "నా క్యాష్‌లెస్ క్లెయిమ్ ఎందుకు రిజెక్ట్ అయింది", confidence: 0.96 }
      }]
    });
  });

  await expect(page.locator("#transcriptInput")).toHaveValue("నా క్యాష్‌లెస్ క్లెయిమ్ ఎందుకు రిజెక్ట్ అయింది");
  await expect(page.getByRole("button", { name: "ఈ ప్రశ్నతో కొనసాగండి" })).toBeVisible();
  await page.getByRole("button", { name: "ఈ ప్రశ్నతో కొనసాగండి" }).click();
  await expect(page.locator("#resultSection")).toBeVisible();
  await expect(page.locator("#matchHeading")).toHaveText("క్లెయిమ్ సందేశం");
  await expect(page.locator("#meaningContent")).toContainText("పెండింగ్‌లో");
  await expect(page.locator("#nextContent")).toContainText("క్లెయిమ్ నంబర్");
  expect(await page.evaluate(() => window.__lastSpeech.lang)).toBe("te-IN");
  expect(await page.evaluate(() => window.__lastSpeech.text)).toContain("క్లెయిమ్");

  await page.getByRole("button", { name: "మళ్లీ వినండి" }).click();
  expect(await page.evaluate(() => window.__lastSpeech.lang)).toBe("te-IN");

  await page.getByRole("button", { name: "మరొక ప్రశ్న అడగండి" }).click();
  await page.locator("#questionInput").fill("cashless claim rejected");
  await page.getByRole("button", { name: "ప్రశ్న పంపండి" }).click();
  await expect(page.locator("#resultSection")).toBeVisible();

  await page.getByRole("button", { name: "కొత్తగా ప్రారంభించండి" }).click();
  await expect(page.locator("#resultSection")).toBeHidden();
  await expect(page.locator("#transcriptWrap")).toBeHidden();
  expect(await page.evaluate(() => window.localStorage.length)).toBe(0);
});
