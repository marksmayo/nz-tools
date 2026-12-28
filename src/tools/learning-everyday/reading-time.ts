import { num } from '../../lib/format';
import { defineTool } from '../../lib/types';

const MODES = { text: 'Paste my text', words: 'Type a word count' } as const;
const time = (words: number, perMin: number) => {
  const s = Math.round((words / perMin) * 60);
  return s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${s % 60} s`;
};

export default defineTool({
  slug: 'reading-time',
  category: 'learning-everyday',
  title: 'Reading and speaking time calculator',
  summary: 'Count the words in a speech, essay or article and see how long it takes to read silently or say out loud.',
  keywords: ['words to minutes', 'speech length calculator', 'how long is a 500 word speech', 'word counter nz'],
  inputs: {
    mode: { type: 'select', label: 'Work from', options: MODES, default: 'words' },
    text: { type: 'textarea', label: 'Text', default: 'Kia ora koutou. Welcome to our prizegiving.', showIf: { field: 'mode', in: ['text'] } },
    words: { type: 'number', label: 'Words', default: 500, min: 1, max: 1_000_000, integer: true, showIf: { field: 'mode', in: ['words'] } },
    speak: { type: 'number', label: 'Speaking speed', default: 130, min: 60, max: 250, integer: true, suffix: 'words a minute', help: 'A clear speech is about 120 to 150.' },
    read: { type: 'number', label: 'Reading speed', default: 240, min: 60, max: 1_000, integer: true, suffix: 'words a minute', help: 'Adults average about 240 when reading silently.' },
    slot: { type: 'number', label: 'Time you have to speak', default: 3, min: 0.5, max: 240, suffix: 'minutes' },
  },
  how: [
    'Time is the number of words divided by the speed. Anything between spaces counts as one word.',
    'People speed up when nervous and slow down for pauses, laughs and slides. Practise out loud with a timer, then set the speaking speed to match your own.',
  ],
  run({ mode, text, words, speak, read, slot }) {
    const n = mode === 'text' ? text.trim().split(/\s+/).length : words;
    const fit = Math.floor(slot * speak);
    return {
      results: [
        { label: 'Speaking time', value: time(n, speak) },
        { label: 'Reading time', value: time(n, read) },
        { label: 'Words', value: num(n) },
        { label: 'Words that fit your slot', value: num(fit) },
        { label: 'For your slot', value: n > fit ? `Cut ${num(n - fit)} words` : `Room for ${num(fit - n)} more words` },
      ],
    };
  },
});
