export const sounds = {
  keys: 'Sound of the keys',
  keySounds: {
    soft: 'Soft',
    mechanical: 'Mechanical',
    typewriter: 'Typewriter',
    wood: 'Wood',
    drop: 'Drop',
    none: 'Silent',
  },
  keysVolume: 'Volume of the keys',
  music: 'In the background',
  playMusic: 'Play in the background',
  musicVolume: 'Volume of the background',
  noMusic:
    'Add nasheeds of your own from your computer, to hear while you practise. They stay on this computer only.',
  add: 'Add audio files',
  adding: 'Adding…',
  remove: (name: string) => `Remove ${name}`,
  problems: {
    notMusic: 'Not an audio file that can be played:',
    notSaved: 'Couldn’t save the file; there may not be enough room:',
  },
}
