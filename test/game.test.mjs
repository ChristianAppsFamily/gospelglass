import assert from 'node:assert/strict';
import test from 'node:test';
import {
  advance, fallDuration, newRun, pause, phaseProgress, resume, sectionAtPointer, turn, WINDOW_HOLD,
} from '../src/game.mjs';

const random = () => 0.4;
const settle = (run) => advance(run, run.phaseEnd, random);
const match = (run, when = run.phaseEnd - 1) =>
  turn(run, (sectionAtPointer(run.rotation) - run.pane) * 90, when);

test('the first pane waits for a turn, then gets three seconds', () => {
  const ready = newRun(0, true, random);
  assert.equal(advance(ready, 100000), ready);
  const falling = turn(ready, 90, 100001);
  assert.equal(falling.phaseEnd - falling.phaseStart, 3000);
  assert.equal(sectionAtPointer(falling.rotation), 3);
});

test('the section under the pointer is resolved once at the leading edge', () => {
  const start = newRun(0, false, random);
  const aimed = match(start);
  assert.equal(advance(aimed, aimed.phaseEnd - 0.01), aimed);
  const hit = turn(aimed, 90, aimed.phaseEnd);
  assert.equal(hit.score, 10);
  assert.deepEqual(hit.lit, [start.pane]);
  assert.equal(hit.hearts, 3);
  assert.equal(advance(hit, hit.phaseStart + 10), hit);
});

test('one wrong catch preserves score and earlier mosaic panes', () => {
  const firstHit = settle(match(newRun(0, false, random)));
  const next = settle(firstHit);
  const miss = settle(turn(match(next), 90, next.phaseEnd - .5));
  assert.equal(miss.hearts, 2);
  assert.equal(miss.score, 10);
  assert.deepEqual(miss.lit, firstHit.lit);
});

test('the twelfth catch holds a completed mosaic and carries score and hearts forward', () => {
  let run = newRun(0, false, random);
  run = settle(settle(turn(match(run), 90, run.phaseEnd - .5)));
  for (let catches = 1; catches <= 12; catches++) {
    run = settle(match(run));
    assert.equal(run.score, catches * 10);
    if (catches < 12) run = settle(run);
  }
  assert.equal(run.phase, 'complete');
  assert.equal(run.lit.length, 12);
  assert.equal(run.phaseEnd - run.phaseStart, WINDOW_HOLD);
  assert.equal(advance(run, run.phaseEnd - .01), run);
  run = settle(run);
  assert.equal(run.completed, 1);
  assert.deepEqual(run.lit, []);
  assert.equal(run.score, 120);
  assert.equal(run.hearts, 2);
  assert.equal(run.phaseEnd - run.phaseStart, 2850);
  assert.equal(fallDuration(12), 1200);
  assert.equal(fallDuration(50), 1200);
});

test('the bag contains two of each of the four pane types on each refill', () => {
  let run = newRun(0, false, random);
  const counts = Array(4).fill(0);
  for (let i = 0; i < 16; i++) {
    counts[run.pane]++;
    if (i === 7 || i === 15) {
      assert.deepEqual(counts, [2, 2, 2, 2]);
      counts.fill(0);
    }
    run = settle(settle(match(run)));
  }
});

test('pausing mid-fall preserves the exact fraction and remaining time', () => {
  const run = newRun(100, false, random);
  const paused = pause(run, 1130);
  assert.equal(advance(paused, 5000), paused);
  assert.equal(phaseProgress(paused, 5000), phaseProgress(run, 1130));
  const resumed = resume(paused, 5000);
  assert.equal(phaseProgress(resumed, 5000), phaseProgress(run, 1130));
  assert.equal(resumed.phaseEnd - 5000, 1970);
});

test('three misses end the run, and a fresh run restores all three hearts', () => {
  let run = newRun(0, false, random);
  for (const remaining of [2, 1, 0]) {
    run = settle(turn(match(run), -90, run.phaseEnd - .5));
    assert.equal(run.hearts, remaining);
    run = settle(run);
  }
  assert.equal(run.phase, 'over');
  assert.equal(advance(run, 100000), run);
  const restarted = newRun(100000, false, random);
  assert.equal(restarted.phase, 'fall');
  assert.equal(restarted.hearts, 3);
  assert.equal(restarted.score, 0);
  assert.equal(restarted.lit.length, 0);
});
