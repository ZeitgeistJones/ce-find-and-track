// ============================================================
// NEW JERSEY LICENSE REQUIREMENTS
//
// One entry per license type. The picker at the top of the page
// switches between them. Everything downstream — the 40 ticks, the
// category counters, the gap math — is driven by this file.
//
// `categories` are the mandatory topic minimums. General is the
// remainder and is calculated, so don't list it.
//
// `constraints` are minimums this tool deliberately does NOT count.
// A course can be both "ethics" and "face-to-face", so a single
// category field can't track them honestly. They show as a warning
// band instead. Read them.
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
    constraints: [
      'At least 20 of the 40 credits must be in courses directly related to clinical practice. This tool does not track that split — check it yourself.',
    ],
    rules: [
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
    constraints: [],
    rules: [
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
    constraints: [
      'At least 20 of the 40 hours must be face-to-face. Self-study cannot cover them — most of the free courses on this list will not count toward that half.',
    ],
    rules: [
      'Up to 10 hours carry over, and only if earned in the last six months of the cycle. The opioid hour cannot be carried over.',
      'Ethics hours are framed as ethics/legal standards.',
    ],
  },
};

// Shared across all NJ licenses in this file.
export const CYCLE = {
  label: 'Dec 1 2024 – Nov 30 2026',
  deadline: '2026-11-30',
};

export const DEFAULT_LICENSE = 'lpc';

export const CATEGORY_LABELS = {
  ethics: 'Ethics',
  cultural: 'Social & cultural',
  opioid: 'Opioid',
  general: 'General',
};
