import { LAST } from './seam.js';
// The page's count of the visitor's meetings with it. A meeting is a browsing session; the count stops at LAST.
export const count = (stored, sameSession) => Math.max(1, Math.min(LAST, stored + (sameSession && stored ? 0 : 1)));
export function message(n, { forgotten = false, kept = true } = {}) {
  if (forgotten) return 'Forgotten. The count has started over.';
  if (!kept) return 'Your browser is not letting this page keep a count, so this looks like a first meeting.';
  if (n === 1) return 'This is the first meeting this browser remembers. After the next one, the first screen will show a line from it.';
  if (n >= LAST) return `You have met this page at least ${LAST} times in this browser. The count stops there.`;
  return `This is meeting number ${n} with this page in this browser. The first screen shows ${n === 2 ? 'a line from the first' : `lines from the ${n - 1} before it`}.`;
}
