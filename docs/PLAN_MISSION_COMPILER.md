# Plan: Congress Mission Compiler

Planning only. No build until Pranay green-lights one. Supersedes the framing in
`CONCEPT_CONGRESS_ENGINE.md`; that document's compliance and Veeva material still stands.

---

## 1. The reframe

The content-reuse loop is table stakes — several teams will build a RAG-over-labels demo
today. It stays, but as the **safety substrate**, not the product.

The product is a **compiler**:

> **Objectives are the source. The mission plan is the build output. Reality is a stream
> of diffs that trigger a recompile.**

A medical congress is a constrained allocation problem that nobody models. ESMO 2026 is
6,804 programme items across 5 days and multiple venues, against a handful of objectives,
a fixed headcount, and a content library with known holes. Today this is planned in
spreadsheets and institutional memory. We compile it, and we recompile it live.

---

## 2. Define coverage precisely, or the twin is vibes

This is the part that has to be nailed down before anything else, because every claim in
the demo rests on it.

**The atomic unit is a triple:** `(objective, target person, required evidence block)`.

**Coverage** = the fraction of triples that have a *feasible* assignment in the schedule.

Feasible carries real constraints, and the ESMO export supplies every one of them as
actual data rather than simulation:

- **Time-space conflict.** Every programme item has room, date, and start/end time. One
  person cannot cover two overlapping items in different venues. This is what makes it a
  genuine scheduling problem instead of a ranked list.
- **Person-topic fit.** From the 54,225 person-role rows: who chairs, who presents, who
  is where.
- **Evidence readiness.** Does an approved block exist for the claim this triple needs?
  If not, the triple is *uncoverable at any headcount* — the constraint is content, not
  people. That is the moment the content problem and the staffing problem become the same
  problem, which is the intellectual core of the whole pitch.

Once coverage is a computed number, "drop the team from 4 to 3" produces a real answer
instead of a hand-wave.

---

## 3. The hero interaction

Not chat. One lever, one number, one consequence.

**Move the headcount slider from 4 to 3.**

The plan recompiles and the system does not say "coverage fell 12%." It says:

> **You just gave up Objective 3.** Covering it needed someone in Tarragona Auditorium
> Saturday 14:00 while Objective 1 needed the same person in a parallel session. The
> cheapest repair is one additional day from a single person on Saturday — not a fourth
> full attendee.

That is a conversation no VP of Medical Affairs can have today, and it lands in fifteen
seconds.

**Then inject a live event.** An MSL logs a KOL question about prophylactic rash
management. The twin:

1. Searches the approved library. **Finds nothing** on the panitumumab asset — verified,
   the label's entire preventive guidance is "Limit sun exposure."
2. Refuses to invent a claim, and says so.
3. Surfaces that adjacent evidence is being presented *at this congress*: poster **2700P**
   (COCOON cohort, prevention of dermatologic AEs), Monday 26.10 12:00.
4. Reroutes one MSL to 2700P, opens a content brief to the writer who owns the derm
   asset, **and explains which task it abandoned to do so and why that trade was right.**

Step 4 is the whole product in one screen.

---

## 4. Why this is an agent and not a solver

A technical judge will ask. Answer first, unprompted:

The assignment step is a small optimisation. The hard parts are all language:

- Reading 6,804 free-text titles and judging which bear on "EGFR-inhibitor rash
  management" — 56 match on keywords, but relevance is a judgement call.
- Deciding which of 54,225 named people matter for a given objective.
- Matching an unstructured field message to an approved evidence block, or correctly
  concluding that none exists.
- Turning "the KOL pushed back on the safety profile" into a state change in the model.

The solver is a component in the middle. The compiler is the agent.

---

## 5. The Convoke extension angle — and it is real

`docs/CONVOKE_MCP.md` has the verification. Summary: **Convoke runs a live, spec-compliant
MCP server at `https://mcp.convoke.bio/mcp` with open Dynamic Client Registration.** No
paperwork needed; a Convoke account and sixty seconds is the whole integration cost.

Two directions, and the second is the differentiator:

**Downstream — we consume their MCP** as an evidence source, alongside openFDA and the
ESMO export.

**Upstream — we expose our own MCP server** so Convoke's agents can call the twin:

| Tool | Purpose |
|---|---|
| `get_congress_coverage` | current coverage by objective |
| `simulate_team_change` | counterfactual: headcount, availability, budget |
| `report_field_signal` | push a question or interaction into the twin |
| `list_content_gaps` | ranked, with demand evidence attached |

That last one is the payload that makes a sponsor lean forward: a content brief with
demand evidence attached is the highest-quality possible input to a generation engine.

**Bidirectional MCP is the uniqueness Pranay asked for.** It is architectural, not
narrative. Almost nobody at a hackathon ships a server as well as a client, and it makes
"Convoke extension" literally true rather than a positioning claim.

---

## 6. The ROI answer

Pranay's original instinct — congress spend has no measurable ROI — falls out of the
model for free once coverage is computable.

Attach a cost per person-day to the assignment plan and every objective gets a price:

> Objective 3 costs $47k of field time to cover. Here is the $31k plan that reaches 85%.
> Here is what the last 15% costs and what it buys.

That is the CFO conversation, and no congress tool has the data model to have it.

---

## 7. What would make this fail

| Risk | Antidote |
|---|---|
| Becomes a dashboard tour | **One screen, one lever, one clock.** Everything on a single congress-timeline canvas. |
| Coverage is hand-waved | Ship the §2 definition and show the constraint that binds. |
| Twin complexity eats the day | Coverage + time-space conflicts + one counterfactual. Nothing else. |
| Convoke server is down or thin at 4pm | Demo must run end to end on public data alone. Convoke is an upgrade, never a dependency. |
| Faking a Convoke response | Never. `provenance` on every evidence block, rendered in the UI. A fabricated sponsor response in front of the sponsor is the worst available outcome. |
| "This is just conference planning" | Lead with the uncoverable-triple case: the binding constraint is *content*, not people. |

---

## 8. Open questions

1. **Team size and skills.** Still unanswered, and it sets the build boundary.
2. **Is AWS/Bedrock required for eligibility, or encouraged?** We have OpenAI working.
3. **Does anyone have a Convoke account?** One sign-in converts the integration from
   planned to real. This is the highest-leverage five minutes available today.
4. **Objectives — real or invented?** Invented is fine and honest, but they must be
   measurable within a 5-day congress. "Improve KOL confidence" is not. "Engage 12 target
   derm KOLs with an approved block on rash management" is.

---

## 9. Review of Fizz's PressureTest plan — the sharpest objection

Ref: `PLANS/AWS_BIOPHARMA_HACKATHON_SOLID_PLAN_2026_08_13.md`. The plan is sound. One
thing is wrong, and it is the hero interaction.

### The 4→3 headcount lever is not a decision a real user makes

Congress headcount is set in the budget cycle, months out. No VP cuts an MSL three days
before ESMO. A domain-expert judge will nod politely and quietly discount the demo.

Worse, it tests the wrong variable. **4→3 tests capacity. The thing that actually breaks
congress plans is surprise.** The product is called PressureTest — the pressure should be
*information*, not headcount.

### The programme proves the point in our own data

The ESMO export was taken 2026-07-28, three months before the congress. It contains
**zero late-breaking abstracts** — and it contains literal placeholder rows:

> "Invited Discussant **one LBA TBC** and 790RO" — Rapid oral: Gastrointestinal tumours,
> lower digestive · Almeria Auditorium, Hall 9 · Sat 24.10.2026, 14:45–16:15

The official programme openly admits an unknown slot that will be filled by a late-breaker
weeks before the event. Every congress plan is built against incomplete information and
must be recompiled when the LBAs drop. That is the premise, and it is verifiable rather
than asserted.

### Real competitor shocks are already on the programme

For an anti-EGFR franchise in colorectal cancer, these are genuine threats and both are
real records:

- **790RO** — QTX3034, oral G12D-preferring KRAS inhibitor + cetuximab ± mFOLFOX6 in
  KRAS-G12D CRC · Ignacio Garrido-Laguna (Salt Lake City) · Sat 24.10, 14:45–16:15,
  Almeria Auditorium Hall 9
- **1007RO** — INCB161734, oral KRAS G12D inhibitor ± cetuximab in advanced CRC ·
  Jayesh Desai (Melbourne) · Sun 25.10, 08:30–10:00, Cordoba Auditorium Hall 4

### And the binding constraint is already real, not simulated

**790RO (Sat 14:45–16:15, Almeria Hall 9) overlaps the J&J EONS dermatologic-care session
(Sat 14:00–15:30, Tarragona Auditorium, Palacio Municipal).** Different buildings,
overlapping 14:45–15:30. One person cannot do both. The conflict that drives the demo is
in the source data — we invent nothing.

**Recommended swap:** keep the counterfactual engine exactly as designed, but make the
hero lever the competitor readout, not headcount. Demote 4→3 to a secondary slider.

### The missing beat: rejection has to teach

The plan has "a human accepts or rejects the replan," but rejection is a dead end. The
strongest possible trust beat is a rejection that *sticks*:

> The congress lead rejects the reroute — "that KOL is on a competitor's advisory board" —
> and that becomes a durable constraint. Recompile, and the system never proposes it again.

Ten seconds of demo. It converts the system from a recommender into something that
accumulates institutional judgement, and it answers "can this be trusted?" better than any
citation panel.

### Minor: don't let attainment become activity

"Objective attainment based on completed missions" is measuring activity as outcome — the
exact criticism medical affairs already faces. Say plainly that we measure coverage and
evidence capture, which are leading indicators, and that we deliberately do not claim
behaviour change.
