// features.js - FAQ answers, report calculation and the worker thread, in one file

/* ===== 1. FAQ ===== */
// faq.js - FAQ questions and answers (used by the socket server, the REST API and the tests)
const FAQS = [
  { q: 'How do I create an account?', a: 'Open the sign-up form, choose Buyer or Seller, fill in your details and submit.' },
  { q: 'How do I request a meeting?', a: 'Sign in as a buyer, open a property, pick a date and time, then send the request.' },
  { q: 'How do I list my property?', a: 'Sign in as a seller and use "Add a property".' },
  { q: 'Can I negotiate the price?', a: 'Listings marked negotiable accept offers. Talk to the seller during your meeting.' },
  { q: 'Can I rent a property?', a: 'Yes. Rental listings show the minimum number of months.' }
];

/** Only the listed questions are answered. */
function findAnswer(question) {
  const hit = FAQS.find(f => f.q === question);
  return hit ? hit.a : 'Please choose one of the listed questions.';
}

/* ===== 2. REPORT CALCULATION ===== */
// report.js - pure report calculation (no database), so it is easy to unit test
function buildReport(deals, year) {
  const months = Array.from({ length: 12 }, (_, i) => ({
    month: new Date(Date.UTC(2000, i, 1)).toLocaleString('en', { month: 'short', timeZone: 'UTC' }),
    created: 0, closed: 0, cancelled: 0, value: 0
  }));
  for (const d of deals) {
    const made = new Date(d.createdAt), updated = new Date(d.updatedAt || d.createdAt);
    if (made.getUTCFullYear() === year) months[made.getUTCMonth()].created++;
    if (updated.getUTCFullYear() !== year) continue;
    const m = months[updated.getUTCMonth()];
    if (d.stage === 'cancelled') m.cancelled++;
    if (d.stage === 'closed') { m.closed++; m.value += Number(d.price) || 0; }
  }
  const totals = { created: 0, closed: 0, cancelled: 0, value: 0 };
  months.forEach(m => Object.keys(totals).forEach(k => { totals[k] += m[k]; }));
  return { year, months, totals };
}

/** Full answer for the admin page: chosen year, previous year and a year-by-year list. */
function fullReport(deals, year) {
  const set = new Set([year]);
  deals.forEach(d => set.add(new Date(d.createdAt).getUTCFullYear()));
  const years = [...set].sort();
  return {
    current: buildReport(deals, year),
    previous: buildReport(deals, year - 1),
    years,
    yearly: years.map(y => ({ year: y, ...buildReport(deals, y).totals }))
  };
}

/* ===== 3. MULTITHREADING (worker thread) ===== */

const { Worker, isMainThread, parentPort, workerData, threadId } = require('worker_threads');
let runReport;
if (isMainThread) {
  /** Main thread: start a worker and wait for its result. */
  runReport = (deals, year) => new Promise((resolve, reject) => {
    const worker = new Worker(__filename, { workerData: { deals, year } });
    worker.once('message', resolve);
    worker.once('error', reject);
    worker.once('exit', code => { if (code !== 0) reject(new Error('Worker stopped: ' + code)); });
  });
} else {
  // Worker thread: calculate and send the result back
  console.log(`[thread ${threadId}] building report for ${workerData.year} (${workerData.deals.length} deals)`);
  parentPort.postMessage({ ...fullReport(workerData.deals, workerData.year), threadId });
}

module.exports = { FAQS, findAnswer, buildReport, fullReport, runReport };
