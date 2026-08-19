// ============================================================
// NEW JERSEY LICENSE REQUIREMENTS
//
// One entry per license type. The picker at the top of the page
// switches between them. Everything downstream — the ticks, the
// category counters, the gap math — is driven by this file.
//
// `categories` are the mandatory topic minimums. General is the
// remainder and is calculated, so don't list it.
//
// `cycle` is the biennial window. Starts on an even-numbered year.
// The live dates are computed so this file does not go stale when
// a cycle rolls over. Do not hardcode a single deadline for every
// license — the boards do not share a calendar.
//
// `constraints` are minimums this tool deliberately does NOT count.
// A course can be both "ethics" and "face-to-face", so a single
// category field can't track them honestly. They show as a warning
// band instead.
//
// VERIFY BEFORE RELYING ON ANY OF THIS. Sources are noted per
// license. The board is the final authority.
// ============================================================

export const LICENSES = {
  lpc: {
    label: 'LPC / LAC — Professional Counselor',
    board: 'NJ Professional Counselor Examiners Committee',
    citation: 'N.J.A.C. 13:34-15',
    totalHours: 40,
    categories: { ethics: 5, cultural: 3, opioid: 1 },
    cycle: {
      startMonth: 12,
      startDay: 1,
      endMonth: 11,
      endDay: 30,
    },
    constraints: [],
    rules: [
      'No self-study cap and no live-hour minimum. Online self-paced credit can cover all 40 hours.',
      'Up to 10 surplus hours carry over to the next biennium. The opioid hour cannot be carried over.',
      'Accepted approvers (13:34-15.4): NBCC, ACA, APA, American Psychiatric Association, NASW, AAMFT, CRCC, AMA, ANA, NAADAC and others.',
    ],
  },

  lcsw: {
    label: 'LCSW — Clinical Social Worker',
    board: 'NJ State Board of Social Work Examiners',
    citation: 'N.J.A.C. 13:44G-6.2',
    totalHours: 40,
    categories: { ethics: 5, cultural: 3, opioid: 1 },
    cycle: {
      startMonth: 9,
      startDay: 1,
      endMonth: 8,
      endDay: 31,
    },
    constraints: [
      'At least 20 of the 40 credits must be in courses directly related to clinical practice. Ethics, cultural, and opioid hours sit in the other 20 — do not count the same course twice. This tool does not track that split.',
    ],
    rules: [
      'Social work licenses renew August 31 of even-numbered years, not the counselor November date.',
      'Up to 8 surplus credits carry over to the next biennium.',
      'Accepts ASWB ACE and other board-recognized approval bodies.',
    ],
  },

  lsw: {
    label: 'LSW — Social Worker',
    board: 'NJ State Board of Social Work Examiners',
    citation: 'N.J.A.C. 13:44G-6.2',
    totalHours: 30,
    categories: { ethics: 5, cultural: 3, opioid: 1 },
    cycle: {
      startMonth: 9,
      startDay: 1,
      endMonth: 8,
      endDay: 31,
    },
    constraints: [],
    rules: [
      'Social work licenses renew August 31 of even-numbered years, not the counselor November date.',
      'Up to 6 surplus credits carry over to the next biennium.',
      'Accepts ASWB ACE and other board-recognized approval bodies.',
    ],
  },

  lmft: {
    label: 'LMFT — Marriage & Family Therapist',
    board: 'NJ State Board of Marriage and Family Therapy Examiners',
    citation: 'N.J.A.C. 13:34-5.2',
    totalHours: 40,
    categories: { ethics: 5, cultural: 3, opioid: 1 },
    cycle: {
      startMonth: 7,
      startDay: 1,
      endMonth: 6,
      endDay: 30,
    },
    constraints: [
      'At least 20 of the 40 hours must be face-to-face or live interactive webinars. Self-study cannot cover that half — most free courses on this list will not count toward it.',
      'Ethics hours must be ethical and legal standards related to marriage and family therapy. General counseling ethics on this list may not count.',
    ],
    rules: [
      'LMFT licenses renew June 30 of even-numbered years. The current window is computed from that calendar, not the counselor November date.',
      'Up to 10 hours carry over, and only if earned in the last six months of the cycle. The opioid hour cannot be carried over.',
    ],
  },
};

export const DEFAULT_LICENSE = 'lpc';

export const CATEGORY_LABELS = {
  ethics: 'Ethics',
  cultural: 'Social & cultural',
  opioid: 'Opioid',
  general: 'General',
};

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

function nyToday() {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(new Date());
  const get = (type) => Number(parts.find((p) => p.type === type)?.value);
  return { year: get('year'), month: get('month'), day: get('day') };
}

function cmpDate(a, b) {
  return a.year - b.year || a.month - b.month || a.day - b.day;
}

function formatDate(d) {
  return `${MONTHS[d.month - 1]} ${d.day} ${d.year}`;
}

function isoDate(d) {
  return `${d.year}-${String(d.month).padStart(2, '0')}-${String(d.day).padStart(2, '0')}`;
}

function daysBetween(from, to) {
  const a = Date.UTC(from.year, from.month - 1, from.day);
  const b = Date.UTC(to.year, to.month - 1, to.day);
  return Math.round((b - a) / 86400000);
}

function cycleFromStartYear(spec, startYear) {
  return {
    start: { year: startYear, month: spec.startMonth, day: spec.startDay },
    end: { year: startYear + 2, month: spec.endMonth, day: spec.endDay },
  };
}

// Current biennium for a license, using New Jersey calendar dates.
export function getCycle(licenseKey) {
  const spec = LICENSES[licenseKey]?.cycle;
  if (!spec) {
    return { label: '', deadline: '', daysLeft: 0 };
  }

  const today = nyToday();
  let evenYear = today.year % 2 === 0 ? today.year : today.year - 1;
  let window = cycleFromStartYear(spec, evenYear);

  if (cmpDate(today, window.start) < 0) {
    window = cycleFromStartYear(spec, evenYear - 2);
  } else if (cmpDate(today, window.end) > 0) {
    window = cycleFromStartYear(spec, evenYear + 2);
  }

  const daysLeft = daysBetween(today, window.end);
  return {
    label: `${formatDate(window.start)} – ${formatDate(window.end)}`,
    deadline: isoDate(window.end),
    daysLeft,
  };
}
