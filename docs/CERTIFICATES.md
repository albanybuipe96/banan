# The certificates

«الشهادات» in the bar. Every stage mastered brings a certificate in the learner's name from معهد الإسناد, and
there is one for the whole path. The practice that brings one says so.

## When one comes

`domain/certificates.ts` reads them from the attempts; nothing is saved for them.

| Stage | Lessons |
|---|---|
| الـحروف | 1–15 |
| العلامات والأرقام (hamza too) | 16–23 |
| التشكيل | 24–25 |
| الـجمل | 26–30 |
| الفِقرات | 31–33 |
| الـمقالات | 34–35 |
| الـمسار كله | all but the tashkīl, which is optional |

- **Its date** is that of the practice that completed the stage. Its accuracy is the mean of the practices
  that mastered the parts, and its speed the best of them, the keys' own drills aside. Practising more
  afterwards, or choosing stricter marks, changes nothing in it.
- **A stage that the placement test passed over whole has none**: nothing in it was practised, so there is
  nothing to certify. Mastering any one part of it brings the certificate, and the panel says so.
- The name is the learner's as it is now: correct it in the account, and the certificate follows.

## The sheet

`components/certificates/`: `CertificateSheet.vue` is an A4 sheet on its side, whose sizes are all shares of
its width (`cqw`), so it prints as it is seen. It keeps the family's colours and letters whatever theme and
fonts were chosen. `CertificateFrame.vue` draws the band of stars.

**The logo** (`assets/logo/isnad-logo.ts`) was traced from the picture the maintainer gave. Its shapes and
colours are the institute's: don't change them.

Its words are in `strings/ar-certificates.ts` and `en-certificates.ts`, in the language of the interface.

## Saving and printing

- **The desktop app** asks where, then has Electron print the page into a PDF (`electron/pdf-ipc.ts`, the
  bridge's `savePdf`). It can print too.
- **The web version** opens the browser's own printing, where «Save as PDF» is a choice.
- `styles/print.css` hides everything but the sheet, and only while a certificate is open.
