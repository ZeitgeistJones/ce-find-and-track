// ============================================================
// YOUR REQUIREMENT — change this only when the board rule or your
// renewal cycle changes.
//
// Source: N.J.A.C. 13:34-15 (NJ Professional Counselor Examiners
// Committee). LAC and LPC share the same CE requirement.
//
// Confirm against the regulation itself before you rely on it:
// njconsumeraffairs.gov -> Regulations -> Chapter 34,
// Subchapters 10-31 (Professional Counselors).
// ============================================================

export const REQUIREMENTS = {
  license: 'LAC — New Jersey',
  cycle: 'Dec 1 2024 – Nov 30 2026',
  deadline: '2026-11-30',

  totalHours: 40,

  // Mandatory category minimums. 'general' is calculated as the
  // remainder, so don't add it here.
  categories: {
    ethics: 5,
    cultural: 3,
    opioid: 1,
  },

  // Notes surfaced in the UI footer.
  rules: [
    'No self-study cap and no live-hour minimum — online self-paced credit can cover all 40 hours.',
    'Up to 10 surplus hours carry over to the next biennium. The opioid hour cannot be carried over.',
    'Accepted approvers (N.J.A.C. 13:34-15.4): NBCC, ACA, APA, American Psychiatric Association, NASW, AAMFT, CRCC, AMA, ANA, NAADAC and others.',
  ],
};

export const CATEGORY_LABELS = {
  ethics: 'Ethics',
  cultural: 'Social & cultural',
  opioid: 'Opioid',
  general: 'General',
};
