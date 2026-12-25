/**
 * The words of the desktop app's main process: menus and dialogs. (Everything the page shows is
 * in src/strings/; the main process can't import from src/.)
 */

/** Also the name of the data folder, so it must never change (docs/PLAN.md, section 6). */
export const APP_NAME = 'Banan'

export const mainStrings = {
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
} as const
