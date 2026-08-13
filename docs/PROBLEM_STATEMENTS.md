# Biopharma Hack Day — Problem Statements

Source: posted by Pranay in `#aws_biopharma_hackathon`, 2026-08-13.

## 1. Running more efficient trials

Most drugs fail in clinical trials. Learn from previous trials and identify patterns
and strategies to design and run better trials in the future.

## 2. Repurposing opportunities

Many different drugs can hit similar targets but running trials for all drug-disease
pairs is not practical. Can you identify opportunities for new applications of an
existing drug based on the progress of other similar drugs?

## 3. Treatment observability for patients

Help patients who are looking for more treatments understand their options. Patients
with serious or rare conditions will want to know what cutting edge treatments are
available in a clinical trial or maybe approved soon.

## 4. Claims adjudication simulator

How might we build an agent that simulates the payer-side prior-authorization/claims
adjudication process — reading a prescription and a plan's coverage policy to determine
and explain an approve/deny decision in real time, versus today's slow manual review.

## 5. Reducing redundant content development at scale

Pharma content starts in Regulatory Affairs (white papers, labels, FDA/EMA submissions)
and flows downstream to Medical Affairs, MSLs, and Sales — each re-deriving similar
content from the same source, duplicating effort and risking inconsistent messaging.

Build an AI tool that ingests source content once and automatically repackages it for
each downstream audience (tone, depth, format) — while keeping every output traceable
back to the single approved source.

## Data availability read

Ranked by how much real, free, no-auth data exists to build against in one day:

| # | Prompt | Data availability | Note |
|---|--------|------------------|------|
| 1 | Efficient trials | **Strong** | ClinicalTrials.gov v2 + AACT give full trial history incl. why studies stopped |
| 2 | Repurposing | **Strong** | Open Targets + ChEMBL + ClinicalTrials.gov are all open and join cleanly on target/drug |
| 3 | Patient treatment observability | **Strong** | ClinicalTrials.gov v2 has recruiting status, eligibility, and geo per site |
| 5 | Content repackaging | **Medium** | openFDA labels are open; real regulatory white papers are not |
| 4 | Claims adjudication | **Weak** | Real payer coverage policies are unstructured PDFs scattered per-plan; no open corpus |

Prompt 4 is the most commercially interesting but the hardest to ground in real data
within a day — it likely needs hand-curated policy documents. Prompts 1–3 can be built
on live public APIs immediately (all verified working — see `DATA_SOURCES.md`).
