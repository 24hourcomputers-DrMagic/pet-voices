# Pet Voices — Google Play listing pack

| Field | Value |
|---|---|
| Package name | `com.drmagic.petvoices` |
| Version | 1.0.1 (versionCode 2), target/compile SDK 37, min SDK 26 |
| Upload file | `pet-voices-1.0.1-release.aab` — [GitHub Release v1.0.1](https://github.com/24hourcomputers-DrMagic/pet-voices/releases/tag/v1.0.1) |
| Upload key | `/workspace/pet-voices-app/signing/pet-voices-upload.jks` (alias `petvoices-upload`, cert SHA-256 `8B:9C:4B:B2:…:1A:6A:E8`). **Not in git; back it up.** |
| Contact email | theverybestcompany@gmail.com |
| Privacy policy URL | https://24hourcomputers-drmagic.github.io/pet-voices/privacy-policy.html |
| Website (optional) | https://24hourcomputers-drmagic.github.io/pet-voices/ |
| App or game | App |
| Free or paid | Free |
| Category | **Entertainment** (alternative: Lifestyle) |
| Tags (suggested) | Entertainment, Pets |
| Contains ads | **No** |
| In-app purchases | None |

---

## 1. Main store listing

**App name (≤ 30 chars):** `Pet Voices: Pet Translator` (26 chars)
*Alternative if Play review considers "Translator" misleading:* `Pet Voices – Fun Pet Sounds` (27 chars)

**Short description (≤ 80 chars):**
```
Record your pet and see a cute cartoon translation of what they might be saying!
```
(80 characters)

**Full description (≤ 4000 chars):**
```
Ever wondered what your dog's bark, your cat's meow or your rooster's crow might mean? Pet Voices turns your pet's sounds into playful cartoon "translations", right on your phone, with no internet needed.

ONE BIG FRIENDLY BUTTON
Tap record, let your pet speak, then tap again (or wait 10 seconds). A colourful live waveform dances while Pet Voices listens. No microphone handy? Upload a sound file or try a built-in demo.

33 PETS AND FARM ANIMALS
Dogs, cats, parrots, budgies, cockatiels, canaries, guinea pigs, rabbits, hamsters, gerbils, rats, mice, chinchillas, ferrets, hedgehogs, chickens, roosters, ducks, geese, turkeys, quail, peafowl, pigeons, cows, bulls, goats, sheep, pigs, horses, donkeys, mules, llamas, alpacas, frogs, geckos and more. Add breed or species, age and sex for a more personal result.

CUTE SPEECH-BUBBLE TRANSLATIONS
Every animal has its own hand-written phrase bank, from "Play with me!" to "Feed me now, please" to "Good morning, everyone! Wake up!", delivered by a bouncy cartoon mascot with hearts and confetti.

MOOD RING
A glowing ring changes colour with the detected mood: green for content, pink for playful, orange for excited, teal for curious, blue for anxious, purple for scared, red for upset, and more.

COMPARE MODE
Play a reference sound (a bark, a purr, a moo, a crow), record your pet, and get a 0–100% similarity score on an animated meter, with a breakdown of pitch, rhythm, length and tone.

SEE WHY
Pet Voices shows what it heard: length, number of bursts, pitch and whether it rose or fell, loudness and brightness, plus a confidence score.

HISTORY
Your last 10 translations are saved on your device. Tap one to see it again and replay the recording. Clear them at any time.

PRIVATE AND OFFLINE
All sound analysis happens on your device. No account, no ads, no analytics, no tracking. Your recordings never leave your phone.

Please note: Pet Voices is for fun. Translations are playful estimates based on simple sound features, not scientific decoding of animal language. Trust your own knowledge of your pet, and talk to a vet about any health or behaviour concerns.
```

**Graphics** (all in [`screenshots/`](https://github.com/24hourcomputers-DrMagic/pet-voices/tree/main/screenshots)):

| Asset | File | Spec |
|---|---|---|
| App icon | `screenshots/app-icon-512.png` | 512×512, 32-bit PNG (full-bleed square; Play applies its own rounding) |
| Feature graphic | `screenshots/feature-graphic-1024x500.png` | 1024×500, 24-bit PNG, no alpha |
| Phone screenshot 1 | `screenshots/phone-01-record.png` | 1080×1920 (9:16) — record screen |
| Phone screenshot 2 | `screenshots/phone-02-dog.png` | 1080×1920 — speech bubble + pink "Playful" mood ring |
| Phone screenshot 3 | `screenshots/phone-03-cat.png` | 1080×1920 — cat "Feed me now, please" + yellow "Hungry" ring |
| Phone screenshot 4 | `screenshots/phone-04-compare.png` | 1080×1920 — Compare mode similarity meter |
| Phone screenshot 5 | `screenshots/phone-05-history.png` | 1080×1920 — mood legend + history |

Play needs 2–8 phone screenshots, so all 5 can be uploaded. Tablet screenshots are optional and only needed if you want "Designed for tablets" placement.

---

## 2. App content → Data safety

The questions below follow the Play Console Data safety form (App content → Data safety). Under Google's definitions, data that is processed only on the device and never sent off it is **not "collected"**. Microphone audio and history here never leave the device, so the correct answer is "no data collected".

**Step 1 – Overview:** Read and click *Next*.

**Step 2 – Data collection and security**
| Question (Play Console wording) | Answer |
|---|---|
| Does your app collect or share any of the required user data types? | **No** |

Choosing **No** skips the remaining questions ("Is all of the user data collected by your app encrypted in transit?", "Which of the following methods of account creation does your app support?", data deletion request URL, and so on). If Play still shows any of them:
| Question | Answer |
|---|---|
| Is all of the user data collected by your app encrypted in transit? | Not applicable, no data is transmitted (if forced, choose **Yes**; the app makes no network requests for user data) |
| Do you provide a way for users to request that their data is deleted? | Users can delete all locally stored data in-app via **Recent translations → Clear**, or by clearing app storage or uninstalling. No data is held off-device. |
| Account creation | **My app does not allow users to create an account** |

**Step 3 – Data types:** none selected. Audio ("Voice or sound recordings") is **not** selected because it is processed only on-device and stored only locally.

**Step 4 – Preview:** the summary should read **"No data collected"** and **"No data shared with third parties"**.

Supporting facts if a reviewer asks:
- The microphone (RECORD_AUDIO) is used only while the user holds a recording session, for on-device sound analysis.
- Recordings (last 10) are stored only in local app storage (IndexedDB/localStorage) and can be cleared in-app.
- There are no third-party SDKs: no analytics, no ads, no crash reporting, no Firebase. The bundle is Capacitor runtime plus static HTML/JS.
- The INTERNET permission is only the Capacitor default. The app makes no network calls for user data.
- No advertising ID is used.

---

## 3. App content → Content rating (IARC questionnaire)

**Email for the rating certificate:** theverybestcompany@gmail.com
**Category:** **All Other App Types** (not a game, not social/communication, not reference/news).

| Questionnaire section | Answer |
|---|---|
| Violence: does the app contain violence, blood, gore, or depictions of harm? | **No** |
| Fear: does the app contain content that could frighten young children? | **No** |
| Sexuality: nudity, sexual content or suggestive themes? | **No** |
| Language: profanity or crude humour? | **No** (phrases are mild, e.g. "Back off, I'm warning you.") |
| Controlled substances: drugs, alcohol, tobacco? | **No** |
| Gambling: real or simulated gambling, loot boxes? | **No** |
| Miscellaneous: does the app natively allow users to interact or exchange content with other users (chat, comments, sharing)? | **No** |
| Does the app share the user's current physical location with other users? | **No** |
| Does the app allow users to purchase digital goods? | **No** |
| Does the app contain unrestricted internet access (e.g. a web browser)? | **No** |
| Is the app a web browser or search engine? | **No** |
| Does the app contain news or educational content requiring a rating? | **No** |
| Does the app promote or display hate speech, discrimination or crude humour? | **No** |

**Expected ratings:** IARC Generic 3+, **PEGI 3**, **ESRB Everyone**, USK 0, ClassInd L (Livre), ACB G, GRAC All. Interactive elements shown on Play: none (microphone use is a device permission, not an IARC interactive element).

---

## 4. App content → other declarations

| Section | Answer |
|---|---|
| **Privacy policy** | https://24hourcomputers-drmagic.github.io/pet-voices/privacy-policy.html |
| **App access** | **All functionality is available without special access** (no login) |
| **Ads** | **No, my app does not contain ads** |
| **Target audience and content** | Recommended: **13–15, 16–17, 18 and over** |
| "Could your store listing unintentionally appeal to children?" | Answer honestly. The cartoon style may appeal to children, so **Yes** is the safer answer. Play may then apply the Families policy, which the app already meets: no data collected, no ads, no third-party SDKs. *Option:* also include "Under 13" age groups and opt in to the Families policy. That needs the Families self-certification but nothing in the app has to change. |
| **News app** | No |
| **COVID-19 contact tracing/status** | No |
| **Government app** | No |
| **Financial features** | None (my app doesn't provide any financial features) |
| **Health apps** | No health features (the app makes no health or veterinary claims) |
| **Advertising ID** | No, the app does not use advertising ID |
| **Data safety** | See section 2 |
| **Content rating** | See section 3 |
| **Sensitive permissions** | RECORD_AUDIO is a normal runtime permission (no Permissions Declaration Form needed). No SMS/Call log/location/background permissions. |

---

## 5. Step-by-step publishing instructions

Play Console: **https://play.google.com/console**

1. **Sign in** to https://play.google.com/console with the developer account. If there is no developer account yet, register first: one-time US$25 fee and identity verification.
2. **Create app:** *All apps → Create app*.
   - App name: `Pet Voices: Pet Translator`
   - Default language: English (United States) or English (Canada)
   - App or game: **App** · Free or paid: **Free**
   - Tick the declarations (Developer Program Policies, US export laws) → **Create app**.
3. **Store settings** (*Grow → Store presence → Store settings*): Category **Entertainment**, contact email **theverybestcompany@gmail.com**, website optional.
4. **Main store listing** (*Grow → Store presence → Main store listing*): paste the name, short description and full description from section 1. Upload `screenshots/app-icon-512.png`, `screenshots/feature-graphic-1024x500.png` and phone screenshots `phone-01` … `phone-05`. Save.
5. **App content** (*Policy → App content*): complete each card:
   - Privacy policy → paste the URL.
   - App access → All functionality available without special access.
   - Ads → No.
   - Content rating → start the questionnaire, use the section 3 answers, then submit and apply the rating.
   - Target audience and content → section 4.
   - Data safety → section 2 (expect "No data collected").
   - Government apps, Financial features, Health, News, COVID-19 → answer **No** / none.
   - Advertising ID → No.
6. **Play App Signing:** on the first AAB upload, accept **Google-managed app signing** (the default). Our keystore becomes the *upload key*. Keep `signing/` backed up, because future updates must be signed with it. If it is lost, request an upload-key reset in Play Console.
7. **Test track first (strongly recommended):**
   - *Test and release → Testing → Internal testing → Create new release*.
   - Upload `pet-voices-1.0.1-release.aab`. Release name `1.0.1 (2)`. Release notes: "First release of Pet Voices."
   - *Save → Review release → Start rollout to Internal testing*.
   - Add testers (email list) and install via the opt-in link to check the mic permission on a real phone.
8. **Closed testing requirement (personal accounts):** developer accounts created after 13 Nov 2023 must run a **closed test with at least 12 testers opted in for 14 consecutive days** before production access is granted.
   - Create a *Closed testing* track, upload the same AAB, add 12+ testers, and keep it running for 14 days.
   - Then use *Dashboard → Apply for production*. Organisation accounts are exempt.
9. **Production:** *Test and release → Production → Create new release*. Upload the AAB (or promote it from testing), add release notes, set **Countries/regions** (e.g. all), then *Review release → Start rollout to Production*.
10. **Review:** Google review typically takes a few days for a new app. Watch the Inbox and the email theverybestcompany@gmail.com. After approval the listing will be at `https://play.google.com/store/apps/details?id=com.drmagic.petvoices`.

**For later updates:** bump `versionCode` (and `versionName`) in `native/android/app/build.gradle`, then run `cd native && npm run sync && cd android && ./gradlew bundleRelease`. Upload the new AAB from `native/android/app/build/outputs/bundle/release/`.
