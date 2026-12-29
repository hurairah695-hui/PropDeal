// app.test.js - all unit tests (run: npm test)
const test = require('node:test');
const assert = require('node:assert');
const { FAQS, findAnswer, buildReport, runReport } = require('./features');

test('every listed question returns its own answer', () => {
  FAQS.forEach(f => assert.strictEqual(findAnswer(f.q), f.a));
});
test('typed or unknown questions are refused', () => {
  assert.match(findAnswer('rent?'), /listed questions/);
});

const deals = [
  { stage: 'closed', price: 100, createdAt: '2025-01-10', updatedAt: '2025-03-10' },
  { stage: 'cancelled', price: 50, createdAt: '2026-02-10', updatedAt: '2026-02-12' }
];

test('counts deals in the correct month', () => {
  const r = buildReport(deals, 2025);
  assert.strictEqual(r.months[0].created, 1);
  assert.strictEqual(r.months[2].closed, 1);
  assert.strictEqual(r.totals.value, 100);
});
test('different years give different results', () => {
  assert.strictEqual(buildReport(deals, 2026).totals.closed, 0);
  assert.strictEqual(buildReport(deals, 2026).totals.cancelled, 1);
});
test('worker thread gives the same result as the main thread', async () => {
  const r = await runReport(deals, 2025);
  assert.deepStrictEqual(r.current, buildReport(deals, 2025));
  assert.ok(r.threadId > 0);
});
