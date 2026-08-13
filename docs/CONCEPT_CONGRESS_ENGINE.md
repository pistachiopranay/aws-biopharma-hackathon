# Concept: The Congress Content Engine

Working name: **Closed Loop** — congress as the proving ground for approved content.

Prompt: **#5, Reducing Redundant Content Development at Scale.**
Status: draft for pressure-testing. Last updated 2026-08-13.

---

## 1. The idea in one paragraph

Pharma spends enormous sums sending large teams to medical congresses (ASCO, ESMO, AAD,
ACR). Congress is the single highest-leverage fan-out point for approved scientific
content: one Phase 3 readout becomes a poster, a booth panel, an MSL talking-point card,
a KOL one-pager, a rebuttal to a specific safety question, and a post-congress field
summary. Every one of those is re-derived by a different team from the same source.

And nobody can tell you whether any of it worked.

**Closed Loop** is the layer that (a) assembles audience-specific outputs from a single
approved source with hard traceability, (b) attributes every field conversation at the
congress back to a stated leadership objective, and (c) turns the questions we *couldn't*
answer into the next content brief.

---

## 2. Why this answers prompt 5 and not something else

The prompt is about **redundant content development**. Pranay's original framing was
congress ROI + real-time field orchestration, which is a bigger and more commercially
interesting product — but on its own it reads as conference-ops software, and a judge
will ask where the content problem went.

The bridge: congress is where the redundancy is worst *and* where the feedback signal
exists. So we keep the whole orchestration idea, but we anchor it on the content object.

| Prompt 5 requirement | How we hit it |
|---|---|
| Ingest source content once | One approved source doc per therapeutic claim (label section, published abstract, CSR summary) |
| Repackage for each downstream audience | Medical Affairs / MSL / Sales / Booth / KOL — tone, depth, format matrix |
| Traceable to the single approved source | Every generated block carries a source anchor; nothing renders without one |
| **(our addition) Prove it mattered** | Objective attribution + gap detection at the congress |

That last row is the part nobody else does, and it's what makes this a product rather
than a template.

---

## 3. Hard constraint that shapes the whole build: MLR

Medical/Legal/Regulatory review is not optional in pharma. You **cannot** let a model
write net-new claims and hand them to an MSL to say out loud. Any demo that does this
gets killed by the first person in the room who has worked in the industry.

**Design rule: reuse-only assembly, never free generation.**
The system selects and re-formats *pre-approved modular content blocks*. It never
invents a claim. If no approved block covers the question, the correct output is
"we don't have this" — which becomes a gap signal, not a hallucination.

This is a constraint that works *for* us. It is the differentiator against every naive
"GPT writes your pharma content" demo, and it makes the traceability requirement in
prompt 5 architectural rather than cosmetic.

---

## 4. Convoke fit — downstream consumer, upstream feedback

Convoke (sponsor; South San Francisco, $8.6M seed led by Kleiner Perkins, founded 2024
by Alex Telford, Maged Ahmed, Vikas Velagapudi) positions as the *AI-native operating
system for biopharma*: unify internal + external data, codify decision logic, **generate
critical deliverables**. Medical Affairs is one of their named functions. No public API
or developer docs found as of 2026-08-13.

That makes the relationship clean, and it tells us what **not** to build:

> **Do not build content generation.** That is Convoke's core product. Building it
> badly in one day, in front of Convoke, is the worst possible move.

Our position:

```
 ┌─────────────────────┐        approved deliverables        ┌──────────────────────┐
 │      CONVOKE        │ ──────────────────────────────────▶ │     CLOSED LOOP      │
 │ information factory │                                     │  field execution +   │
 │ source → deliverable│ ◀────────────────────────────────── │  attribution + gaps  │
 └─────────────────────┘      content gap briefs, usage       └──────────────────────┘
                              signal, objective attribution
```

- **Downstream of Convoke:** we consume their generated deliverables as our approved
  block library. We are the last mile they don't have — getting the deliverable into a
  human conversation and recording what happened.
- **Upstream of Convoke:** the gaps we detect in the field are the highest-quality
  possible input to their generation engine. "Eleven derm KOLs asked about rash
  management onset timing; we have no approved block" is a content brief with demand
  evidence attached.

Pitch line: *Convoke turns data into deliverables. We turn deliverables into evidence
that they worked — and turn what's missing into the next brief.*

Practical integration: define a thin adapter interface (`ContentSource`) with a
Convoke-shaped implementation plus a local fixture implementation. Even without an API
key we can demo against fixtures and show exactly where the seam is. **Ask a Convoke
person at the event** whether a sandbox/API exists — that's a five-minute conversation
worth more than an hour of guessing.

---

## 5. Demo spine — the four-minute narrative

Everything below is one continuous story. Resist building anything not on this line.

> **The AAD 2026 / single-drug framing below is superseded.** The verified fixture is
> ESMO Congress 2026 with the RYBREVANT / VECTIBIX label pair — see
> `docs/DEMO_FIXTURE.md`. The six beats hold; only the drug, congress, and the source of
> the "honest miss" changed. Step 5's gap now routes to a real ESMO session (2700P).

1. **Objective set.** VP Medical Affairs states an objective for the congress:
   *"Improve derm KOL confidence in rash management for [drug] at AAD 2026."*
   Measurable, owned, time-boxed.
2. **Coverage map.** System maps the objective against the approved block library and
   shows a red cell: we have onset data, we have grading, we have **no** approved block
   on prophylactic management. Gap detected *before* the plane takes off.
3. **Targeted field plan.** Given the objective + the congress agenda, generate per-person
   plans: who attends which session, which KOL they own, which asset they carry.
4. **Live intake.** An MSL logs a KOL question: *"What's your data on prophylactic
   doxycycline for the rash?"* The agent searches the approved library, assembles a
   traceable answer card from approved blocks, cites the source, and logs the interaction
   against the objective.
5. **The honest miss.** Next question has no approved block. System says so, opens a
   content brief, routes it to the medical writer who owns that asset, and shows the
   objective needle *not* moving. This is the moment that sells the whole thing.
6. **Loop closes.** Post-congress: objective attainment by evidence, redundancy avoided
   (N assets assembled from M sources), and a ranked gap list that *is* next quarter's
   content plan — handed back upstream.

---

## 6. Competitive honesty

A judge who knows the industry will name these. Better to name them first.

| Player | What they own | Why we're not them |
|---|---|---|
| Veeva Vault PromoMats / MedComms | Modular content + MLR workflow of record | They store and approve. They do not attribute field outcomes to objectives. |
| Veeva CRM / Engage | Field interaction capture | Captures the call. No content assembly, no objective attribution, no gap loop. |
| Within3, Impetus, ExtendMed | Congress insight capture | Post-hoc insight reports, human-curated, slow. Not real-time, not content-linked. |
| Cvent and event-ops tools | Logistics | Different problem entirely. |

The gap all four leave open is the same one: **the line from an approved content asset,
through a specific field conversation, to a stated business objective, and back to a
content brief.** That line is the product.

---

## 7. Data we can actually use today

Verified free/no-auth sources (see `docs/DATA_SOURCES.md`):

- **openFDA drug labels** — real approved source text. The `adverse_reactions` and
  `warnings_and_cautions` sections give us genuine rash/AE language to build blocks from.
  This is a real approved source doc, which is exactly what prompt 5 asks for.
- **ClinicalTrials.gov v2** — trial context, endpoints, status.
- **Europe PMC / PubMed** — published abstracts for KOL-facing evidence blocks.
- **Congress agendas** — ASCO/ESMO/AAD abstract titles and session listings are public.

Everything the demo shows can be grounded in real documents. No fabricated clinical data
anywhere in the demo — in this industry that is a credibility requirement, not a nicety.

---

## 8. Scope discipline — what we are NOT building today

Cut, explicitly, and say so on stage if asked:

- Team staffing/headcount optimization (interesting, not demoable in a day)
- A real native mobile app (responsive web pretending to be mobile is fine)
- Auth, multi-tenancy, real MLR workflow
- Any content generation that isn't assembly from approved blocks
- Post-event survey tooling

---

## 9. Open questions for Pranay

1. ~~**Therapeutic area to anchor on.**~~ **RESOLVED 2026-08-13.** ESMO Congress 2026
   (Madrid, 23–27 Oct — still in the future), anti-EGFR dermatologic toxicity, with a
   verified two-label pair: RYBREVANT has an approved prophylaxis regimen on-label,
   VECTIBIX has none. See `docs/DEMO_FIXTURE.md`. Supersedes the AAD 2026 sketch in §5.
2. **Who's on the team and what can they build?** Scope depends entirely on headcount.
3. **AWS requirement.** Are we required to run on AWS/Bedrock to be eligible? We have an
   OpenAI key working; if judging requires AWS we need Bedrock access early.
4. **Convoke contact.** Get five minutes with them at the event before we hard-commit to
   the integration story.

---

## 10. Risks, ranked

| Risk | Severity | Mitigation |
|---|---|---|
| Reads as conference-ops, not content | High | Lead every screen with the content object and its source anchor |
| Building Convoke's product in front of Convoke | High | Assembly-only; generation stays theirs |
| Scope explosion across pre/during/post | High | Build the single narrative in §5, nothing else |
| Demo data looks fake to a pharma judge | Medium | Ground everything in openFDA/PubMed real text |
| "Veeva already does this" | Medium | §6 table, delivered proactively |
| No Convoke API available | Low | Adapter interface + fixtures; show the seam |
