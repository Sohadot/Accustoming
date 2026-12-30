import { spaceLeft } from './seam.js';
// Each sentence is shown at every meeting, first to last, so it must hold at all of them.
// The figure after it gives the present state.
const WORDS = {
  both: 'Both yield, unequally, and each keeps its own kind of edge. The space between them narrows and stays open.',
  one: 'Only the curve yields. It keeps adjusting to an edge that never answers. That is adjustment, not accustoming to one another.',
  neither: 'They meet, and nothing passes between them. Forty meetings leave forty copies of the same line. Contact alone is not enough.',
  same: 'When both yield everything, the gap progressively shrinks and their distinct edges flatten. Near-perfect fit can come at the cost of difference.',
  forgets: 'Each meeting changes them a little and then is lost. Nothing is kept, so every meeting starts over.',
};
export const caption = (way, gap, first) => `${WORDS[way]} Space left between them: ${spaceLeft(gap, first)} of the first meeting.`;
