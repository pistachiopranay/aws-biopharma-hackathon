# Demo fixture — verified, real, and load-bearing

Every claim on this page was verified from a primary source on 2026-08-13.
Nothing here is invented. See §5 for the exact commands to re-verify.

Congress: **ESMO Congress 2026, Madrid, 23–27 October 2026.**
This congress **has not happened yet** — the pre-event planning half of the demo is
genuinely live, not a re-enactment. That is worth saying out loud on stage.

---

## 1. Congress data — local, real, complete

`OUTBOX/ESMO_2026_PROGRAM_EXPORT/` (exported from the public ESMO programme 2026-07-28).

| File | Records |
|---|---:|
| `ESMO_2026_ALL_PROGRAMME_ITEMS.csv/.json` | 6,804 |
| `ESMO_2026_PEOPLE.csv` | 54,225 person-role rows, with city/country and institution where published |
| `ESMO_2026_PROGRAMME_PRESENTATIONS.csv` | 1,788 |
| `ESMO_2026_POSTERS.csv` | 2,283 |
| `ESMO_2026_EPOSTERS.csv` | 2,434 |
| `ESMO_2026_SESSIONS.csv` | 299 |

Counts independently confirmed by row count, not by trusting the README.
Session dates present: Fri 23.10 – Tue 27.10.2026. Fields include presentation number,
title, topic, type, speakers, authors, chairs, session name, room, date, time, and the
official session link.

Relevant slices:

| Slice | Items |
|---|---:|
| Titles matching colorectal/CRC | 265 |
| Titles matching EGFR | 121 |
| Colorectal ∩ (EGFR/cetuximab/panitumumab/RAS) | 46 |
| Topic = "Supportive care" | 253 |
| Titles matching rash/dermatologic/cutaneous/acneiform/skin toxicity | 56 |

So the field plan is data-backed on day one: real sessions, real named speakers with
locations, real rooms and times.

---

## 2. The approved-source pair — this is the heart of the demo

Two real FDA labels pulled live from openFDA, both anti-EGFR agents whose signature
toxicity is acneiform rash. **Same clinical question, opposite answers.** This is what
proves the system is reading the source rather than pattern-matching on the word "rash."

### Asset A — RYBREVANT (amivantamab-vmjw), Janssen. Label effective 2025-11-11.

The question *"what's the prophylactic regimen for the rash?"* has a fully specified,
approved, quotable answer on-label:

> "Administer an oral antibiotic (doxycycline or minocycline, 100 mg orally twice daily)
> starting on Day 1 for the first 12 weeks of treatment."

> "After completion of oral antibiotic treatment, administer antibiotic lotion to the
> scalp (clindamycin 1% topical once daily) for the next 9 months of treatment."

> "Wash hands and feet with 4% chlorhexidine solution once daily."

Term counts in the label record: `rash` 58, `dermatologic` 15, `prophylax*` 4,
`doxycycline` 1, `minocycline` 1, `clindamycin` 1, `chlorhexidine` 4, `sunscreen` 5.

→ **Cited answer card, straight from Dosage & Administration and Warnings & Precautions.**

### Asset B — VECTIBIX (panitumumab), Amgen. Label effective 2026-06-23.

Same drug class, same toxicity, and the label carries a **boxed warning**. Dermatologic
content is abundant: `rash` 35, `dermatologic toxicit*` 14, `acneiform` 11,
`skin toxicity` 4.

But on prophylaxis the label is silent. Verified zero occurrences of: `doxycycline`,
`minocycline`, `tetracycline`, `clindamycin`, `prophylax*`, `antibiotic`, `emollient`,
`topical steroid`, `hydrocortisone`, `pre-emptive`. The entire preventive guidance in
Warnings & Precautions is:

> "Limit sun exposure."

→ **The honest gap.** The system must say "we have no approved block for this," open a
content brief, and route it — not improvise an answer.

**Do not let the demo imply the Rybrevant regimen transfers to panitumumab.** Different
agent, different indication. That inference is exactly the compliance failure the product
exists to prevent, and a pharma judge will catch it instantly. The system's correct
behaviour is to refuse the transfer and flag it as unresolved evidence.

---

## 3. The gap routes to a real session at this congress

The prophylaxis question is live science right now, and ESMO 2026 is where it's being
presented:

**2700P — "Improving prevention of moderate to severe dermatologic adverse events in
EGFR-mutant advanced NSCLC treated with first-line (1L) subcutaneous (SC) amivantamab +
lazertinib: First results from a new COCOON cohort"**
Presenter: Byoung Chul Cho (Seoul, Republic of Korea) · Poster, Mon 26.10.2026, 12:00–12:45 · Topic: NSCLC, metastatic

Also on the programme:

**"Dermatological care in EGFR-mutated NSCLC: balancing efficacy and skin tolerability"**
Speaker: Malene Missel (Copenhagen, Denmark) · EONS Satellite Symposium, session
"J&J — Collaborative Precision Care in EGFR-mutated NSCLC. A Multidisciplinary Approach"
Sat 24.10.2026, 14:00–15:30, Tarragona Auditorium — Palacio Municipal

This closes the loop *inside the demo*, which is the beat that makes it feel like a
product rather than a slideware concept:

> Gap detected on the panitumumab asset → adjacent evidence on this toxicity class is
> being presented at this congress, Monday 12:00 → route an MSL to attend 2700P and open
> a content brief to the medical writer who owns the derm asset.

Label the adjacency explicitly in the UI ("different agent and indication — evidence to
assess, not to cite"). Being visibly careful here is a feature, not a hedge.

---

## 4. Why this beats the earlier AAD 2026 sketch

Credit to Fizz for the swap. Three reasons it's strictly better:

1. The congress data is already local, real, and large — 6,804 items with named speakers.
   No scraping under time pressure.
2. ESMO 2026 is in the future, so pre-event planning is authentic.
3. The two-label contrast is sharper than one label, and it's the thing that demonstrates
   genuine retrieval.

---

## 5. Re-verification commands

```bash
# Labels
curl -s 'https://api.fda.gov/drug/label.json?search=openfda.brand_name:"Rybrevant"&limit=1'
curl -s 'https://api.fda.gov/drug/label.json?search=openfda.brand_name:"Vectibix"&limit=1'

# Congress slices
python3 - <<'PY'
import csv, re
csv.field_size_limit(10**9)
rows = list(csv.DictReader(open('OUTBOX/ESMO_2026_PROGRAM_EXPORT/ESMO_2026_ALL_PROGRAMME_ITEMS.csv')))
print(len(rows), 'items')
print(sum(bool(re.search(r'rash|dermatolog|acneiform|skin toxicit', r['title'], re.I)) for r in rows), 'derm titles')
PY
```

Note the ESMO export lives in the nest at `OUTBOX/ESMO_2026_PROGRAM_EXPORT/`, outside
this repo. Reference it by path; do not copy 98 MB into git.
