// db.js - SQLite database (built into Node, so no database server is needed)
const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');
const { AsyncLocalStorage } = require('async_hooks');

// On Railway, an attached volume is used automatically so data survives redeploys
const DATA_DIR = process.env.DATA_DIR || process.env.RAILWAY_VOLUME_MOUNT_PATH || path.join(__dirname, 'data');
fs.mkdirSync(DATA_DIR, { recursive: true });
const db = new DatabaseSync(path.join(DATA_DIR, 'propdeal.db'));
db.exec('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;');
db.exec(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));   // creates tables on first start

const inTx = new AsyncLocalStorage();
let queue = Promise.resolve();                 // one transaction / query at a time
function locked(fn) {
  const result = queue.then(fn);
  queue = result.catch(() => {});
  return result;
}

function execute(text, params) {
  const values = {};
  for (const [k, v] of Object.entries(params)) {
    if (!new RegExp('@' + k + '\\b').test(text)) continue;             // skip unused parameters
    let value = Array.isArray(v) ? v[1] : v;
    if (value instanceof Date) value = value.toISOString();
    if (typeof value === 'boolean') value = value ? 1 : 0;
    values[k] = value === undefined ? null : value;
  }
  try {
    const statement = db.prepare(text);
    return Object.keys(values).length ? statement.all(values) : statement.all();
  } catch (err) {
    if (err.errcode === 2067 || err.errcode === 1555) err.number = 2627;   // duplicate record
    if (err.errcode === 787) err.number = 547;                              // linked record
    throw err;
  }
}

/** run(sql, params) -> rows. Always uses parameters, so SQL injection is not possible. */
async function run(text, params = {}) {
  return inTx.getStore() ? execute(text, params) : locked(() => execute(text, params));
}

/** Runs fn inside one transaction. Commits on success, rolls back on any error. */
function withTransaction(fn) {
  return locked(() => inTx.run(true, async () => {
    db.exec('BEGIN');
    try {
      const out = await fn(true);
      db.exec('COMMIT');
      return out;
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }));
}

module.exports = { run, withTransaction, closeDb: () => db.close(), DATA_DIR };
