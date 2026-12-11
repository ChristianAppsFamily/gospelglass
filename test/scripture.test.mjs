import assert from 'node:assert/strict';
import test from 'node:test';
import { GAME_OVER_SCRIPTURE, SCRIPTURE_SECTIONS, TITLE_SCRIPTURE, scriptureForWindow } from '../src/scripture.mjs';

test('the Scripture library contains 50 distinct passages with verbatim excerpts', () => {
  const passages = SCRIPTURE_SECTIONS.flatMap(({ passages }) => passages);
  assert.equal(passages.length, 50);
  assert.equal(new Set(passages.map(({ reference }) => reference)).size, 50);
  for (const { reference, text, excerpt } of passages) {
    assert.ok(excerpt.length > 0 && text.includes(excerpt), reference);
  }
  assert.equal(TITLE_SCRIPTURE.reference, 'John 14:6');
  assert.equal(GAME_OVER_SCRIPTURE.reference, 'Romans 5:8–9');
});

test('completed windows cycle through all 50 passages before repeating', () => {
  const references = Array.from({ length: 50 }, (_, index) => scriptureForWindow(index).reference);
  assert.deepEqual(references.slice(0, 4), ['John 1:14', 'John 8:12', 'Matthew 1:23', 'John 10:11']);
  assert.equal(new Set(references).size, 50);
  assert.equal(scriptureForWindow(50), scriptureForWindow(0));
});
