export const PIECES_PER_WINDOW = 12;
export const CATCH_HOLD = 420;
export const MISS_HOLD = 530;
export const WINDOW_HOLD = 5000;

export const PANE_TYPES = [
  { name: 'Ruby diamond', gem: '#b9324d', light: '#ff9caa', dark: '#601425', edge: 18 },
  { name: 'Sapphire teardrop', gem: '#367ab0', light: '#9bdafa', dark: '#18375a', edge: 17 },
  { name: 'Gold star', gem: '#d48d2b', light: '#fff0a0', dark: '#7b4a14', edge: 15 },
  { name: 'Jade leaf', gem: '#31856e', light: '#98edc3', dark: '#164638', edge: 18 },
];

export function sectionAtPointer(rotation) {
  return ((Math.floor((45 - rotation) / 90) % 4) + 4) % 4;
}

export function fallDuration(completed) {
  return Math.max(1200, 3000 - completed * 150);
}

function spawn(state, now, tutorial, random) {
  const bag = state.bag.slice();
  if (!bag.length) {
    bag.push(0, 0, 1, 1, 2, 2, 3, 3);
    for (let index = bag.length - 1; index > 0; index--) {
      const swap = Math.floor(random() * (index + 1));
      [bag[index], bag[swap]] = [bag[swap], bag[index]];
    }
  }
  return {
    ...state,
    bag,
    pane: bag.pop(),
    phase: tutorial ? 'tutorial' : 'fall',
    phaseStart: now,
    phaseEnd: tutorial ? Infinity : now + fallDuration(state.completed),
    result: null,
  };
}

export function newRun(now, tutorial, random = Math.random) {
  return spawn({
    rotation: 0,
    score: 0,
    hearts: 3,
    lit: [],
    completed: 0,
    bag: [],
    pausedAt: null,
  }, now, tutorial, random);
}

export function advance(state, now, random = Math.random) {
  if (!state || state.pausedAt !== null || now < state.phaseEnd) return state;
  if (state.phase === 'fall') {
    const hit = state.pane === sectionAtPointer(state.rotation);
    const lit = hit ? [...state.lit, state.pane] : state.lit;
    const complete = lit.length === PIECES_PER_WINDOW;
    const hold = complete ? WINDOW_HOLD : hit ? CATCH_HOLD : MISS_HOLD;
    return {
      ...state,
      phase: complete ? 'complete' : 'result',
      score: state.score + (hit ? 10 : 0),
      hearts: state.hearts - (hit ? 0 : 1),
      lit,
      result: { hit, pane: state.pane, piece: lit.length - 1 },
      phaseStart: state.phaseEnd,
      phaseEnd: state.phaseEnd + hold,
    };
  }
  if (state.phase === 'complete') {
    return spawn({ ...state, completed: state.completed + 1, lit: [] }, now, false, random);
  }
  if (state.phase === 'result') {
    if (!state.hearts) return { ...state, phase: 'over', phaseEnd: Infinity };
    return spawn(state, now, false, random);
  }
  return state;
}

export function turn(state, degrees, now) {
  const current = advance(state, now);
  if (!current || current.pausedAt !== null || !degrees ||
      !['fall', 'tutorial', 'result'].includes(current.phase) || !current.hearts) return current;
  const rotation = (current.rotation + degrees) % 360;
  if (current.phase !== 'tutorial') return { ...current, rotation };
  return {
    ...current,
    rotation,
    phase: 'fall',
    phaseStart: now,
    phaseEnd: now + fallDuration(current.completed),
  };
}

export function pause(state, now) {
  const current = advance(state, now);
  if (!current || current.pausedAt !== null || current.phase === 'over') return current;
  return { ...current, pausedAt: now };
}

export function resume(state, now) {
  if (!state || state.pausedAt === null) return state;
  const elapsed = Math.max(0, now - state.pausedAt);
  return { ...state, pausedAt: null, phaseStart: state.phaseStart + elapsed, phaseEnd: state.phaseEnd + elapsed };
}

export function phaseProgress(state, now) {
  const duration = state.phaseEnd - state.phaseStart;
  return Math.min(1, Math.max(0, ((state.pausedAt ?? now) - state.phaseStart) / duration));
}
