'use client';

import { useEffect, useState } from 'react';
import { COURSES } from '../data/courses';
import {
  LICENSES,
  DEFAULT_LICENSE,
  CATEGORY_LABELS,
  getCycle,
} from '../data/licenses';

const STORAGE_KEY = 'ce-ledger-v2';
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
  if (typeof window === 'undefined') return { license: DEFAULT_LICENSE, done: {} };
  try {
    const raw = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '{}');
    return {
      license: LICENSES[raw.license] ? raw.license : DEFAULT_LICENSE,
      done: raw.done && typeof raw.done === 'object' ? raw.done : {},
    };
  } catch {
    return { license: DEFAULT_LICENSE, done: {} };
  }
}

function writeStore(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* storage disabled — state still works for this session */
  }
}

function deadlineCopy(daysLeft) {
  if (daysLeft > 1) return `${daysLeft} days left`;
  if (daysLeft === 1) return '1 day left';
  if (daysLeft === 0) return 'Due today';
  return 'Passed';
}

export default function Ledger() {
  const [license, setLicense] = useState(DEFAULT_LICENSE);
  const [done, setDone] = useState({});
  const [filter, setFilter] = useState('all');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const s = readStore();
    setLicense(s.license);
    setDone(s.done);
    setReady(true);
  }, []);

  function pickLicense(key) {
    setLicense(key);
    writeStore({ license: key, done });
  }

  function toggle(id) {
    setDone((prev) => {
      const next = { ...prev };
      if (next[id]) delete next[id];
      else next[id] = true;
      writeStore({ license, done: next });
      return next;
    });
  }

  const req = LICENSES[license];
  const cycle = getCycle(license);
  const { totalHours, categories, constraints, rules } = req;
  const generalRequired = Math.max(
    0,
    totalHours - Object.values(categories).reduce((a, b) => a + b, 0)
  );

  // ---- tally logged hours (unconfirmed / unpublished hours never count) ----
  const tally = { ethics: 0, cultural: 0, opioid: 0, general: 0, total: 0 };
  COURSES.forEach((c) => {
    if (!done[c.id]) return;
    const h = typeof c.hours === 'number' ? c.hours : 0;
    if (!h) return;
    tally[c.category] += h;
    tally.total += h;
  });

  // Extra hours in a mandatory topic still count toward the remaining 31/21.
  const capped = {
    eth: Math.min(tally.ethics, categories.ethics),
    cul: Math.min(tally.cultural, categories.cultural),
    opi: Math.min(tally.opioid, categories.opioid),
  };
  const remainderHave = Math.max(0, tally.total - capped.eth - capped.cul - capped.opi);

  // ---- build the tick marks (one tick = one whole hour) ----
  const plan = [
    ...Array(categories.ethics).fill('eth'),
    ...Array(categories.cultural).fill('cul'),
    ...Array(categories.opioid).fill('opi'),
    ...Array(generalRequired).fill('gen'),
  ];
  let ethPool = capped.eth;
  let culPool = capped.cul;
  let opiPool = capped.opi;
  let generalPool = remainderHave;
  const ticks = plan.map((kind) => {
    let on = false;
    if (kind === 'gen') {
      if (generalPool >= 1) {
        on = true;
        generalPool -= 1;
      }
    } else if (kind === 'eth' && ethPool >= 1) {
      on = true;
      ethPool -= 1;
    } else if (kind === 'cul' && culPool >= 1) {
      on = true;
      culPool -= 1;
    } else if (kind === 'opi' && opiPool >= 1) {
      on = true;
      opiPool -= 1;
    }
    return { kind, on };
  });

  const surplusIntoRemaining = remainderHave - tally.general;
  const catRows = [
    { key: 'ethics', have: tally.ethics, need: categories.ethics },
    { key: 'cultural', have: tally.cultural, need: categories.cultural },
    { key: 'opioid', have: tally.opioid, need: categories.opioid },
    {
      key: 'general',
      label: 'Remaining',
      have: remainderHave,
      need: generalRequired,
      surplus: surplusIntoRemaining > 0 ? surplusIntoRemaining : 0,
    },
  ];

  const visible = COURSES.filter((c) => {
    if (filter === 'all') return true;
    if (filter === 'free') return c.price === 0;
    return c.category === filter;
  }).sort(
    (a, b) =>
      (typeof a.price === 'number' ? a.price : 9999) -
        (typeof b.price === 'number' ? b.price : 9999) ||
      (b.hours || 0) - (a.hours || 0)
  );

  const logged = ready ? tally.total : 0;
  const toGo = Math.max(0, totalHours - logged);

  return (
    <div className="wrap">
      <header>
        <p className="eyebrow">
          New Jersey &middot; {req.board} &middot; {req.citation}
        </p>
        <h1>Contact hour ledger</h1>

        <div className="picker" role="group" aria-label="License type">
          {Object.entries(LICENSES).map(([key, l]) => (
            <button
              key={key}
              type="button"
              onClick={() => pickLicense(key)}
              aria-pressed={license === key}
            >
              {l.label.split(' — ')[0]}
            </button>
          ))}
        </div>

        <div className="meta">
          <span>
            License <b>{req.label}</b>
          </span>
          <span>
            Cycle <b>{cycle.label}</b>
          </span>
          <span>
            Deadline <b>{deadlineCopy(cycle.daysLeft)}</b>
          </span>
        </div>
      </header>

      {constraints.length > 0 && (
        <div className="constraint">
          {constraints.map((c, i) => (
            <p key={i}>
              <b>Not tracked here:</b> {c}
            </p>
          ))}
        </div>
      )}

      <section className="ledger">
        <div className="ledger-head">
          <h2>{totalHours} required hours</h2>
          <p className="count">
            <b>{logged}</b> logged &middot; {toGo} to go
          </p>
        </div>
        <div className="ticks" aria-hidden="true">
          {ticks.map((t, i) => (
            <div key={i} className={`tick ${t.kind}${ready && t.on ? ' done' : ''}`} />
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
            <i className="swatch" style={{ background: '#0F6B4F' }} />
            Remaining — {generalRequired}
          </span>
        </div>
      </section>

      <div className="cats">
        {catRows.map((r) => {
          const met = r.have >= r.need;
          const gap = Math.max(0, r.need - r.have);
          let note;
          if (met && r.surplus) {
            note = `Met · ${r.surplus} surplus from other topics`;
          } else if (met) {
            note = 'Requirement met';
          } else {
            note = `${gap} hour${gap === 1 ? '' : 's'} short`;
          }
          return (
            <div key={r.key} className={`cat ${met ? 'met' : 'gap'}`}>
              <div className="cat-name">{r.label || CATEGORY_LABELS[r.key]}</div>
              <div className="cat-num">
                {r.have}
                <span> / {r.need}</span>
              </div>
              <div className="cat-note">{note}</div>
            </div>
          );
        })}
      </div>

      <h2 className="section">Courses</h2>
      <p className="section-note">
        Every provider below claims approval from a body New Jersey accepts.
        Anything marked <em>never checked</em> has not been confirmed by a human
        &mdash; open it, verify the price and hours yourself, then put the date
        in the <code>checked</code> field. Checking a box only counts hours the
        provider actually published.
      </p>

      <div className="filters">
        {FILTERS.map(([key, label]) => (
          <button
            key={key}
            type="button"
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
          const isDone = Boolean(done[c.id]);
          const catClass = c.category === 'general' ? '' : `cat-${SHORT[c.category]}`;
          const trackable = c.trackable !== false;
          const counts = typeof c.hours === 'number' && c.hours > 0;
          return (
            <div key={c.id} className={`course${isDone ? ' logged' : ''}`}>
              {trackable ? (
                <label className="check">
                  <input
                    type="checkbox"
                    checked={isDone}
                    onChange={() => toggle(c.id)}
                    aria-label={`Mark ${c.title} complete`}
                  />
                </label>
              ) : (
                <span className="check check-spacer" aria-hidden="true" />
              )}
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
                      : typeof c.price === 'number'
                        ? `$${c.price.toFixed(2)}${c.perHour ? '/hr' : ''}`
                        : 'price not published'}
                  </span>
                  <span className={`tag${c.hours ? '' : ' unknown'}`}>
                    {c.hours
                      ? `${c.hours} hr${c.hours === 1 ? '' : 's'}`
                      : c.hoursUnconfirmed
                        ? `${c.hoursUnconfirmed} hrs (unconfirmed)`
                        : trackable
                          ? 'hours not published'
                          : 'catalog — not a course'}
                  </span>
                  <span className={`tag ${catClass}`}>{CATEGORY_LABELS[c.category]}</span>
                  <span className={`tag${c.checked ? ' checked' : ' unknown'}`}>
                    {c.checked ? `checked ${c.checked}` : 'never checked'}
                  </span>
                </div>
                {c.note && <div className="verify">{c.note}</div>}
                {isDone && !counts && trackable && (
                  <div className="verify">
                    Marked done, but 0 hours counted — the provider has not
                    published an hour number we can use.
                  </div>
                )}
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
          Personal planning tool, not compliance advice. Requirements were
          assembled from the cited regulations and can change. Confirm yours with
          your board before you enroll in anything.
        </p>
      </footer>
    </div>
  );
}
