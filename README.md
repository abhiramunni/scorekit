# ScoreKit — Your Credit Score, In Plain Words

One number decides your next loan. ScoreKit explains it, simulates what moves it,
and plans your way to 750+ — in plain words, with no signup and nothing leaving
your device.

**Live:** https://abhiramunni.github.io/scorekit/

## What it does

- **Your score card** — a 300–900 gauge with your band (Poor / Fair / Good / Excellent),
  what lenders see at that band, and indicative personal-loan rate ranges. Starts with
  a sample profile (715, Good); swap in your real score in Settings.
- **The bands** — what each 300–900 band means for approvals, with the band's span
  shown on the full scale.
- **What moves it** — the five factors (payment history ~35%, card use ~30%,
  history length ~15%, credit mix ~10%, new credit ~10%) in plain words. Bureaus
  don't publish exact weights; these are the widely used rough shares.
- **Score simulator** — sliders for missed payments, card use, oldest account age,
  new applications and credit mix, plus an "on-time from now" switch. A transparent
  learning model (base 600, capped 300–900) shows the direction and size of each
  habit change. It is an estimate for learning, not a bureau score.
- **12-month plan** — a month-by-month strip (Dec 2026 → Dec 2027) projecting your
  score if every bill is paid on time and card use stays under 30%: +7/month for the
  first 6 months, then +4/month. From the sample 715 it reaches 750 in 5 months
  and 781 by Dec 2027.
- **Ten moves that lift a score** — a tick-off checklist with impact tags and a
  progress ring, saved on-device.
- **Myth quiz** — 8 true/false questions with explanations; best score saved.
- **Check it free** — all four RBI-licensed bureaus (TransUnion CIBIL, Experian,
  Equifax, CRIF High Mark) with their official sites and the RBI rule: one free
  full credit report per bureau, per calendar year. Checking your own score never
  lowers it.
- **Fix an error** — the 5-step dispute process, including the 30-day window and
  the ₹100/day compensation rule for delays.
- **Plain-words guides** — six short answers: starting with no history, sudden
  drops, closing a card, EMI vs card, score vs report, and how fast scores improve.

## The simulator model (for learning only)

Starting point 600. Payment history: 0 missed = +120, 1 = +60, 2 = +20, 3+ = 0.
Card use: ≤10% = +70, 11–30% = +45, 31–50% = +10, 51–75% = −20, >75% = −50.
Oldest account: <1 yr = 0, 1–2 yrs = +15, 3–5 yrs = +35, 6+ yrs = +55. New
applications: 0 = +15, 1 = +5, 2 = 0, 3 = −10, 4+ = −20. Card + loan mix = +10.
"On-time from now" = +15. Result clamped to 300–900.

Worked checks: sample profile (1 missed, 42% use, 3 yrs, 2 applications, mix)
= 600+60+10+35+0+10 = **715**. Best case = **885**. Worst case = **530**.

## Privacy

Single self-contained HTML file. No backend, no account, no tracking. Your score,
checklist and quiz results live only in this browser's local storage. "Erase
everything" wipes it all.

## Facts, checked 2 Dec 2026

- CIBIL-style scores run 300–900; 750+ is generally seen as excellent by lenders.
- RBI rules entitle you to one free full credit report per calendar year from each
  licensed bureau. Your own check is a "soft" inquiry and does not lower your score.
- Loan rates shown are indicative only and vary by lender, income and profile.

## Built with

Plain HTML, CSS and JavaScript in one file. Fraunces + Inter. Two AI-generated
warm-editorial photos with a slow Ken Burns drift. Cinematic gold-dust intro
(tap to skip; quick on return visits) and a 3-step first-visit tour.
Live: verified rendering 2 Dec 2026 — dial 715 Good, simulator and 12-month plan render.
