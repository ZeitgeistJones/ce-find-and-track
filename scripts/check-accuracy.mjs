import { LICENSES, getCycle } from '../data/licenses.js';

function fail(msg) {
  console.error('FAIL', msg);
  process.exitCode = 1;
}

const lpc = getCycle('lpc');
const lcsw = getCycle('lcsw');
const lsw = getCycle('lsw');
const lmft = getCycle('lmft');

console.log({ lpc, lcsw, lsw, lmft });

if (lpc.label === lcsw.label) fail('LPC and LCSW must not share a cycle');
if (lcsw.label !== lsw.label) fail('LCSW and LSW must share a cycle');
if (lpc.deadline === lmft.deadline) fail('LPC and LMFT must not share a deadline');

if (!lpc.label.includes('Dec') || !lpc.label.includes('Nov')) {
  fail('LPC cycle should run Dec–Nov: ' + lpc.label);
}
if (!lcsw.label.includes('Sep') || !lcsw.label.includes('Aug')) {
  fail('LCSW cycle should run Sep–Aug: ' + lcsw.label);
}
if (!lmft.label.includes('Jul') || !lmft.label.includes('Jun')) {
  fail('LMFT cycle should run Jul–Jun: ' + lmft.label);
}

if (lcsw.daysLeft === lpc.daysLeft) {
  fail('LCSW and LPC day counts should differ (unless a rare calendar collision)');
}

for (const [key, lic] of Object.entries(LICENSES)) {
  const remainder =
    lic.totalHours - Object.values(lic.categories).reduce((a, b) => a + b, 0);
  const ticks =
    lic.categories.ethics + lic.categories.cultural + lic.categories.opioid + remainder;
  if (ticks !== lic.totalHours) fail(`${key} tick count ${ticks} !== ${lic.totalHours}`);
}

// Surplus ethics must fill remaining, matching the ledger.
function remainderHave(tally, cats) {
  const cappedEth = Math.min(tally.ethics, cats.ethics);
  const cappedCul = Math.min(tally.cultural, cats.cultural);
  const cappedOpi = Math.min(tally.opioid, cats.opioid);
  return Math.max(0, tally.total - cappedEth - cappedCul - cappedOpi);
}

const sample = { ethics: 8, cultural: 3, opioid: 1, general: 0, total: 12 };
const rem = remainderHave(sample, LICENSES.lpc.categories);
if (rem !== 3) fail(`expected 3 remaining from surplus ethics, got ${rem}`);

const full = { ethics: 5, cultural: 3, opioid: 1, general: 31, total: 40 };
if (remainderHave(full, LICENSES.lpc.categories) !== 31) {
  fail('full LPC remaining should be 31');
}

if (!process.exitCode) console.log('OK');
