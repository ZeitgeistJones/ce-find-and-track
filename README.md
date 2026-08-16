# CE Ledger

A personal contact-hour tracker for New Jersey mental health licensure renewal.
Covers LPC/LAC, LCSW, LSW and LMFT. Shows what you still owe, broken out by mandatory category, and lists free and
low-cost courses that can fill the gap.

No database, no accounts, no API. Completions live in your own browser's local
storage, so several people can share one deployed link and each keep their own
private ledger.

**Before you share this with anyone:** entries marked `never checked` have not
been confirmed by a human. As of 2026-08-16, nine entries are verified against
the provider's own page and the rest are not — most of those sit behind an email
signup and can only be checked by someone with an inbox. That's fine for your
own notebook. It is not fine as a recommendation to a colleague.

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

## The finding that shaped this list

VA's National Center for PTSD publishes roughly **90 free CE courses** at
ptsd.va.gov. Each course page states its own hour count and credit bodies —
typically "Time to Complete: 1 hour" and "Credits: ANCC, APA, ASWB, ACCME,
NBCC, Other Orgs". NBCC and APA are both on New Jersey's accepted list.

That means free self-study can realistically cover most of a 40-hour renewal,
not the 4–9 hours the commercial "free CEU" offers add up to. There's also a
free **live** monthly webinar (PTSD Consultation Program Lecture Series, third
Wednesday, 2–3pm ET), which is the only free synchronous option found — it
matters for licenses with a face-to-face minimum.

Full catalog:
https://www.ptsd.va.gov/PTSD/professional/continuing_ed/all_offerings.asp

The one gap VA doesn't fill is the mandatory opioid hour. That still needs
AllCEUs (free, NAADAC-approved) or a paid catalog.

## The two files you edit

Everything else is plumbing.

### `data/courses.js`

One object per course. This is the actual product — the app is just a view of
it.

```js
{
  id: 'unique-string',        // never rename — completions key to it
  title: 'Course name',
  provider: 'Who runs it',
  url: 'https://...',
  category: 'ethics',         // ethics | cultural | opioid | general
  hours: 3,                   // ONLY if the provider publishes it. Else null.
  hoursUnconfirmed: 5,        // optional — another source says N, provider won't
  price: 0,                   // 0 = free
  perHour: true,              // optional — price is a rate, not a total
  approver: 'NBCC ACEP 1234',
  checked: '2026-08-15',      // the day YOU confirmed it. null = never checked
  note: 'What you would want to know before clicking.',
}
```

`hoursUnconfirmed` exists because of a real case: CE4Less's free ethics course
says "full credit" with no number, but two outside listings put it at 5 hours.
That's worth writing down and worth not counting. It renders as
"5 hrs (unconfirmed)" and never contributes to your totals.

Two rules that keep this honest:

- **`hours: null` when the provider doesn't publish a number.** The UI shows
  "hours not published" rather than a guess. Don't infer it.
- **`checked: null` until you have personally opened the page.** The UI shows
  "never checked" in a dashed box. Free CE offers expire quietly; a stale entry
  is worse than a missing one.

### `data/licenses.js`

One entry per New Jersey license type — LPC/LAC, LCSW, LSW, LMFT. The picker at
the top of the page switches between them. Change this only when a board rule
changes or a new cycle starts.

Each license has:

- `categories` — mandatory topic minimums the ledger counts.
- `constraints` — minimums the tool deliberately does **not** count, shown as a
  warning band instead. A course can be both "ethics" and "face-to-face", so one
  category field can't track them honestly. Better to say so than to fake it.

---

## The rules this is built on

All New Jersey. Renewal is **November 30 of even-numbered years**.

| License | Total | Ethics | Cultural | Opioid | The catch |
|---|---|---|---|---|---|
| LPC / LAC | 40 | 5 | 3 | 1 | None — no self-study cap, no live minimum |
| LCSW | 40 | 5 | 3 | 1 | 20 hours must be clinical practice |
| LSW | 30 | 5 | 3 | 1 | — |
| LMFT | 40 | 5 | 3 | 1 | **20 hours must be face-to-face** |

That last row is why the license picker exists. Almost everything free is
self-study, so for an LMFT this list can only cover half the requirement at
most. The tool says so on screen.

A course counts if the provider is approved by NBCC, ACA, APA, the American
Psychiatric Association, NASW, AAMFT, CRCC, AMA, ANA, NAADAC or another body
named in N.J.A.C. 13:34-15.4. Social work licenses go through ASWB ACE and
equivalents.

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
