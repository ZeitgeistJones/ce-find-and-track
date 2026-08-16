# CE Ledger

A personal contact-hour tracker for New Jersey counselor licensure renewal.
Shows what you still owe, broken out by mandatory category, and lists free and
low-cost courses that can fill the gap.

Single user. No database, no accounts, no API. Completions are stored in your
browser's local storage.

---

## Getting it running

```bash
npm install
npm run dev
```

Open http://localhost:3000.

To deploy: push this repo to GitHub, import it at vercel.com, accept the
defaults. Nothing to configure — no environment variables, no integrations.

There is also a zero-build version at `standalone/index.html`. Double-click it
and it works. Use that if you just want the thing without touching npm.

---

## The two files you edit

Everything else is plumbing.

### `data/courses.js`

One object per course. This is the actual product — the app is just a view of
it.

```js
{
  id: 'unique-string',        // never reuse or rename — completions key to it
  title: 'Course name',
  provider: 'Who runs it',
  url: 'https://...',
  category: 'ethics',         // ethics | cultural | opioid | general
  hours: 3,                   // or null if the provider doesn't publish it
  price: 0,                   // 0 = free
  perHour: true,              // optional — price is a rate, not a total
  approver: 'NBCC ACEP 1234',
  checked: '2026-08-15',      // the day YOU confirmed it. null = never checked
  note: 'What you would want to know before clicking.',
}
```

Two rules that keep this honest:

- **`hours: null` when the provider doesn't publish a number.** The UI shows
  "hours not published" rather than a guess. Don't infer it.
- **`checked: null` until you have personally opened the page.** The UI shows
  "never checked" in a dashed box. Free CE offers expire quietly; a stale entry
  is worse than a missing one.

### `data/requirements.js`

Your hour totals, category minimums, cycle dates and deadline. Change this only
when the board rule changes or a new cycle starts.

---

## The rule this is built on

New Jersey, LAC and LPC, per N.J.A.C. 13:34-15:

| Requirement | Hours |
|---|---|
| Total per biennium | 40 |
| Ethics | 5 |
| Social and cultural competence | 3 |
| Prescription opioid drugs | 1 |
| General (remainder) | 31 |

- Renewal is **November 30 of even-numbered years**.
- **No self-study cap and no live-hour minimum.** Online self-paced credit can
  cover all 40 hours. (NJ LMFTs need 20 face-to-face; counselors do not.)
- Up to 10 surplus hours carry over. The opioid hour does not.
- A course counts if the provider is approved by NBCC, ACA, APA, the American
  Psychiatric Association, NASW, AAMFT, CRCC, AMA, ANA, NAADAC or another body
  named in N.J.A.C. 13:34-15.4.

**Verify this yourself before relying on it.** The above was assembled from
secondary sources; the primary regulation is on njconsumeraffairs.gov under
Regulations → Chapter 34, Subchapters 10–31 (Professional Counselors). The
board is the final authority on what counts.

---

## What this deliberately does not do

- Claim any course is accepted. It shows the approver the provider names and
  leaves the judgment to you.
- Guess at missing data. Unknown stays unknown.
- Store certificates. Keep those wherever you already keep them.
- Report anything to anyone.
