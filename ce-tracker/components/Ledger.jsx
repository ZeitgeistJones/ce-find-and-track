'use client';

import { useEffect, useState } from 'react';
import { COURSES } from '../data/courses';
import { REQUIREMENTS, CATEGORY_LABELS } from '../data/requirements';

const STORAGE_KEY = 'ce-ledger-v1';
const SHORT = { ethics: 'eth', cultural: 'cul', opioid: 'opi', general: 'gen' };

const FILTERS = [
  ['all', 'All'],
  ['free', 'Free only'],
  ['ethics', 'Ethics'],
  ['cultural', 'Social & cultural'],
  ['opioid', 'Opioid'],
  ['general', 'General'],
];

function readStore() {
  if (typeof window === 'undefined') return {};
  try {
    return JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '{}');
  } catch {
    return {};
  }
}

function writeStore(value) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    /* private mode or storage disabled — state still works for this session */
  }
}

export default function Ledger() {
  const [logged, setLogged] = useState({});
  const [filter, setFilter] = useState('all');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setLogged(readStore());
    setReady(true);
  }, []);

  function toggle(id) {
    setLogged((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      if (!next[id]) delete next[id];
      writeStore(next);
      return next;
    });
  }

  const { totalHours, categories, deadline, license, cycle, rules } = REQUIREMENTS;
  const generalRequired =
    totalHours - Object.values(categories).reduce((a, b) => a + b, 0);

  // ---- tally logged hours by category ----
  const tally = { ethics: 0, cultural: 0, opioid: 0, general: 0, total: 0 };
  COURSES.forEach((c) => {
    if (!logged[c.id]) return;
    const h = c.hours || 0;
    tally[c.category] += h;
    tally.total += h;
  });

  // ---- build the 40 tick marks ----
  const plan = [
    ...Array(categories.ethics).fill('eth'),
    ...Array(categories.cultural).fill('cul'),
    ...Array(categories.opioid).fill('opi'),
    ...Array(Math.max(0, generalRequired)).fill('gen'),
  ];
  const capped = {
    eth: Math.min(tally.ethics, categories.ethics),
    cul: Math.min(tally.cultural, categories.cultural),
    opi: Math.min(tally.opioid, categories.opioid),
  };
  let generalPool = tally.total - capped.eth - capped.cul - capped.opi;
  const used = { eth: 0, cul: 0, opi: 0 };
  const ticks = plan.map((kind) => {
    let on = false;
    if (kind === 'gen') {
      if (generalPool > 0) {
        on = true;
        generalPool -= 1;
      }
    } else if (used[kind] < capped[kind]) {
      on = true;
      used[kind] += 1;
    }
    return { kind, on };
  });

  // ---- days remaining ----
  const days = Math.ceil((new Date(deadline + 'T23:59:59') - new Date()) / 86400000);

  // ---- category rows ----
  const catRows = [
    { key: 'ethics', have: tally.ethics, need: categories.ethics },
    { key: 'cultural', have: tally.cultural, need: categories.cultural },
    { key: 'opioid', have: tally.opioid, need: categories.opioid },
    { key: 'general', have: tally.general, need: generalRequired },
  ];

  // ---- course list ----
  const visible = COURSES.filter((c) => {
    if (filter === 'all') return true;
    if (filter === 'free') return c.price === 0;
    return c.category === filter;
  }).sort((a, b) => a.price - b.price || (b.hours || 0) - (a.hours || 0));

  return (
    <div className="wrap">
      <header>
        <p className="eyebrow">
          N.J.A.C. 13:34-15 &middot; Professional Counselor Examiners Committee
        </p>
        <h1>Contact hour ledger</h1>
        <div className="meta">
          <span>
            License <b>{license}</b>
          </span>
          <span>
            Cycle <b>{cycle}</b>
          </span>
          <span>
            Deadline{' '}
            <b>{days > 0 ? `Nov 30 2026 — ${days} days` : 'Passed'}</b>
          </span>
        </div>
      </header>

      <section className="ledger">
        <div className="ledger-head">
          <h2>{totalHours} required hours</h2>
          <p className="count">
            <b>{ready ? tally.total : 0}</b> logged &middot;{' '}
            {Math.max(0, totalHours - (ready ? tally.total : 0))} to go
          </p>
        </div>
        <div className="ticks">
          {ticks.map((t, i) => (
            <div
              key={i}
              className={`tick ${t.kind}${ready && t.on ? ' done' : ''}`}
            />
          ))}
        </div>
        <div className="legend">
          <span>
            <i className="swatch" style={{ background: '#4A6FA5' }} />
            Ethics — {categories.ethics}
          </span>
          <span>
            <i className="swatch" style={{ background: '#8A5A9B' }} />
            Social &amp; cultural — {categories.cultural}
          </span>
          <span>
            <i className="swatch" style={{ background: '#B4741A' }} />
            Opioid — {categories.opioid}
          </span>
          <span>
            <i className="swatch" style={{ background: '#E2E7EB' }} />
            General — {generalRequired}
          </span>
        </div>
      </section>

      <div className="cats">
        {catRows.map((r) => {
          const met = r.have >= r.need;
          const gap = Math.max(0, r.need - r.have);
          return (
            <div key={r.key} className={`cat ${met ? 'met' : 'gap'}`}>
              <div className="cat-name">{CATEGORY_LABELS[r.key]}</div>
              <div className="cat-num">
                {r.have}
                <span> / {r.need}</span>
              </div>
              <div className="cat-note">
                {met
                  ? 'Requirement met'
                  : `${gap} hour${gap === 1 ? '' : 's'} short`}
              </div>
            </div>
          );
        })}
      </div>

      <h2 className="section">Courses</h2>
      <p className="section-note">
        Every provider below claims approval from a body New Jersey accepts.
        Confirm price, hours and approval on the provider&rsquo;s own page before
        you enroll, then put the date in the <code>checked</code> field.
      </p>

      <div className="filters">
        {FILTERS.map(([key, label]) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            aria-pressed={filter === key}
          >
            {label}
          </button>
        ))}
      </div>

      <div>
        {visible.length === 0 && (
          <div className="course">
            <div className="course-body">
              Nothing in this filter yet. Add it to <code>data/courses.js</code>.
            </div>
          </div>
        )}
        {visible.map((c) => {
          const isLogged = Boolean(logged[c.id]);
          const catClass = c.category === 'general' ? '' : `cat-${SHORT[c.category]}`;
          return (
            <div key={c.id} className={`course${isLogged ? ' logged' : ''}`}>
              <input
                type="checkbox"
                checked={isLogged}
                onChange={() => toggle(c.id)}
                aria-label={`Mark ${c.title} complete`}
              />
              <div className="course-body">
                <div className="course-title">
                  <a href={c.url} target="_blank" rel="noopener noreferrer">
                    {c.title}
                  </a>
                </div>
                <div className="course-provider">
                  {c.provider} &middot; {c.approver}
                </div>
                <div className="tags">
                  <span className={`tag${c.price === 0 ? ' price-free' : ''}`}>
                    {c.price === 0
                      ? 'Free'
                      : `$${c.price.toFixed(2)}${c.perHour ? '/hr' : ''}`}
                  </span>
                  <span className={`tag${c.hours ? '' : ' unknown'}`}>
                    {c.hours
                      ? `${c.hours} hr${c.hours === 1 ? '' : 's'}`
                      : 'hours not published'}
                  </span>
                  <span className={`tag ${catClass}`}>
                    {CATEGORY_LABELS[c.category]}
                  </span>
                  <span className={`tag${c.checked ? '' : ' unknown'}`}>
                    {c.checked ? `checked ${c.checked}` : 'never checked'}
                  </span>
                </div>
                {c.note && <div className="verify">{c.note}</div>}
              </div>
            </div>
          );
        })}
      </div>

      <footer>
        {rules.map((r, i) => (
          <p key={i}>{r}</p>
        ))}
        <p>
          Personal planning tool. The board is the final authority on what
          counts.
        </p>
      </footer>
    </div>
  );
}
