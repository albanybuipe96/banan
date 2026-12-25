export const learners = {
  welcome: 'Welcome to Banan',
  intro: 'Learn to type in Arabic step by step: from your first two keys to whole essays.',
  title: 'Who is learning today?',
  progress: (mastered: number, all: number) => `Mastered ${mastered} of ${all}`,
  change: 'Change learner',

  name: 'Name',
  layoutLabel: 'Keyboard',
  layouts: { mac: 'Mac', 'mac-apple': 'Mac, Apple', windows: 'Windows' },
  layoutLetters: { mac: 'ر ؤ ء ئ', 'mac-apple': 'د ذ ط ظ', windows: 'ر ؤ ء ئ' },
  begin: 'Begin',
  save: 'Save',
  cancel: 'Cancel',
  add: 'New learner',
  edit: 'Edit',
  remove: 'Delete',
  confirmRemoval: (name: string) =>
    `\u2068${name}\u2069 and everything they have done will be deleted, and can’t be brought back. Delete?`,
  keep: 'No, keep',
  removeForGood: 'Yes, delete',
  notSaved:
    'This computer couldn’t save your work. Your progress may be lost when you close the app.',
}
