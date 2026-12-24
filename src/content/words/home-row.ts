/**
 * Words for the home row's lessons (2 to 5). Written for this app and awaiting the maintainer's
 * review. Each word uses only keys learned by its lesson, and at least one of the lesson's own.
 */
export const HOME_ROW_WORDS: Readonly<Record<number, readonly string[]>> = {
  2: words('باب الباب بال البال بلا بل لا تل التل بات تاب بلبل بلابل لباب بابل'),
  3: words(`بيت البيت بنت البنت بين ابن لبن اللبن نبات النبات بنات البنات تين التين ليل الليل
    ليالي نبي النبي بيان البيان تبيان بنيان البنيان بنان البنان لبنان نال ينال ناب لين يلين`),
  4: words(`من ما اسم سلام السلام سليم سالم مسلم الـمسلم مال الـمال يمين اليمين لسان اللسان ليس
    سبيل السبيل يتيم اليتيم متين الـمتن سنن السنن مبين نسيم النسيم ياسمين بستان البستان سيل
    تمام ابتسام ميم سين نسمات مسلمات`),
  5: words(`كان كتاب الكتاب كتب الكتب كاتب الكاتب مكتب الـمكتب شك الشك كلام الكلام كل شمس الشمس
    شمال الشمال مسك شباب الشباب سكين مسكين ملك الـملك مالك كمال الكمال لكن شكل سكن السكن
    مكان الـمكان ناسك سالك سلك كبش`),
}

/**
 * The taṭwīl of the maintainer's spelling (الـمسلم) is left out until stage 3 teaches its key
 * (docs/PLAN.md, section 4).
 */
function words(list: string): string[] {
  return list.replaceAll('ـ', '').trim().split(/\s+/)
}
