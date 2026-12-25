/**
 * The words of the desktop app's main process: menus and dialogs. (Everything the page shows is
 * in src/strings/; the main process can't import from src/.) They are in the language of the learner who
 * was here last, as it was when the app started.
 */

import type { LanguageId } from '../shared/learning'

/** Also the name of the data folder, so it must never change (docs/PLAN.md, section 6). */
export const APP_NAME = 'Banan'

const ar = {
  aboutTitle: 'بَنان',
  aboutDetail: (version: string, path: string) =>
    `تعلُّم الكتابة بالعربية على لوحة الـمفاتيح\nالإصدار ${version}\n\nIsnād Institute · Albany Buipe\nisnaadinstitute.org\n\nبيانات الـمتعلّمين: ${path}`,
  databaseUnreadable: (movedTo: string) =>
    `تعذّرت قراءة بيانات الـمتعلّمين، فبُدئ ملف جديد.\nوحُفظ الـملف القديم باسم:\n${movedTo}`,
  databaseFailed: (message: string) => `تعذّر فتح بيانات الـمتعلّمين:\n${message}`,

  menu: {
    app: 'بَنان',
    about: 'حول بَنان',
    services: 'الـخدمات',
    hide: 'إخفاء بَنان',
    hideOthers: 'إخفاء الآخرين',
    showAll: 'إظهار الكل',
    quit: 'إنهاء بَنان',

    edit: 'تحرير',
    undo: 'تراجع',
    redo: 'إعادة',
    cut: 'قصّ',
    copy: 'نسخ',
    paste: 'لصق',
    selectAll: 'تحديد الكل',

    view: 'العرض',
    actualSize: 'الـحجم الأصلي',
    zoomIn: 'تكبير',
    zoomOut: 'تصغير',
    fullScreen: 'ملء الشاشة',
    developerTools: 'أدوات الـمطوّر',

    window: 'النافذة',
    minimize: 'تصغير إلـىٰ الشريط',
    close: 'إغلاق النافذة',

    help: 'مساعدة',
  },
}

const en: typeof ar = {
  aboutTitle: 'Banan',
  aboutDetail: (version: string, path: string) =>
    `Learn to type in Arabic\nVersion ${version}\n\nIsnād Institute · Albany Buipe\nisnaadinstitute.org\n\nThe learners’ data: ${path}`,
  databaseUnreadable: (movedTo: string) =>
    `The learners’ data couldn’t be read, so a new file was begun.\nThe old one is kept as:\n${movedTo}`,
  databaseFailed: (message: string) => `The learners’ data couldn’t be opened:\n${message}`,

  menu: {
    app: 'Banan',
    about: 'About Banan',
    services: 'Services',
    hide: 'Hide Banan',
    hideOthers: 'Hide Others',
    showAll: 'Show All',
    quit: 'Quit Banan',

    edit: 'Edit',
    undo: 'Undo',
    redo: 'Redo',
    cut: 'Cut',
    copy: 'Copy',
    paste: 'Paste',
    selectAll: 'Select All',

    view: 'View',
    actualSize: 'Actual Size',
    zoomIn: 'Zoom In',
    zoomOut: 'Zoom Out',
    fullScreen: 'Full Screen',
    developerTools: 'Developer Tools',

    window: 'Window',
    minimize: 'Minimize',
    close: 'Close Window',

    help: 'Help',
  },
}

export type MainStrings = typeof ar
const SETS: Readonly<Record<LanguageId, MainStrings>> = { ar, en }

let language: LanguageId = 'ar'
export const speak = (chosen: LanguageId): void => void (language = chosen)
export const mainStrings = (): MainStrings => SETS[language]
