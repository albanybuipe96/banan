# The texts

What is typed in stages 4 to 6 (lessons 26 to 35), in `src/content/texts/`. **All of it awaits the
maintainer's review.**

| Lessons | Texts | From |
|---|---|---|
| 26 | 15 everyday sentences | written for this app |
| 27 | 15 ḥikam | Ibn al-Muqaffaʿ, Ibn Ḥazm |
| 28 | 15 proverbs, some with their explanation | al-Maydānī, مجمع الأمثال |
| 29 | 15 sayings of the Salaf | the two Ṣaḥīḥs, جامع بيان العلم and others |
| 30 | 15 aḥādīth | al-Bukhārī and Muslim only |
| 31 | 4 paragraphs of adab | Ibn al-Muqaffaʿ, Ibn al-Jawzī |
| 32 | 3 paragraphs on knowledge | Ibn Ḥazm, Ibn Jamāʿa |
| 33 | 3 paragraphs on the Prophet's way ﷺ | Ibn al-Qayyim, زاد المعاد |
| 34 | 2 essays: the ringdove, in two parts | كليلة ودمنة |
| 35 | 2 essays: the building of the Kaʿba; al-Shāfiʿī | Ibn Hishām; al-Nawawī |

## How they were taken

From the editions in al-Maktaba al-Shāmila, by volume and page. The long texts were compared with
their pages by a script, word by word; the sentences were looked up one by one. The source is shown
under the text, never typed. The Qur'an is not used here, and passages that quote it were passed
over.

- **The words are the edition's.** Tashkīl is left out, the symbols ﷺ, ﵀, ﵁ are written in
  words, and «فى» is written «في». Hamza is written where an edition leaves it out.
- **The punctuation is ours,** using only the signs the lessons teach.
- **Cuts** are marked «بحذف» in the source. No words are added.
- The padded forms (الـحديث) are used in what was written for the app, not in quotations.

**Printing slips in the digital editions, put right:** كليلة ودمنة: «تخاذلنا» ← تخاذلن، «م نفس» ←
من نفس، «وأنظرو» ← وأنظر، «حجر» (the mouse's) ← جحر، «وبع ذلك» ← وبعد ذلك. تهذيب الأسماء: «يتميا» ←
يتيما. صيد الخاطر: «ما يدون له أجره» ← ما يدوم. To be checked against a printed copy.

## The learner's own texts

«نصوصي» in the bar: any text the learner pastes. It is saved as it was pasted, and what is typed is
worked out each time by `domain/own-texts/text-to-type.ts`:

- Without tashkīl and taṭwīl at first; each text has a switch to type them.
- ﷺ, ﵁ and the like are spelled out, and so are letters copied from a PDF as glyphs.
- A sign the keyboard in use doesn't have is typed as one it has (« as "), or left out. The form says
  what is left out. The dagger alif is one of these on every arrangement but Apple's.
- A long text is typed in sittings of five pages (`sitting.ts`). The place reached is saved in words,
  so it means the same whatever is left out. A sitting left in the middle is kept, as an essay is,
  until the app closes.

It is practised as a whole text is (`kind: 'own'`), beside the path: it opens and masters nothing, but
its results and weak keys count.

## Adding a text to the lessons

Add it to its file with its source. `tests/unit/content/texts.test.ts` checks that it uses only keys
that have been taught, that its length suits its stage, and that it has a source. Lessons may have any
number of texts: they come in turn.
