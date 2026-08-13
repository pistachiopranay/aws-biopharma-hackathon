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

---

## 10. Two surfaces — and the loop finally closes (Pranay, 17:57)

Pranay's shape: a **leadership console** (set objectives, monitor progress, approve
suggested tasks, disseminate) and a **field view** (my tasks, the resources behind them,
and voice capture on the go — "attended this talk, here's what I heard; talked to this
HCP, he wants X").

This is right, and it fixes a real hole in §1–§9. Everything above is a **planning**
system: it compiles a plan, stress-tests it, replans on a shock. But every shock in the
plan so far arrives from outside — a competitor readout, an LBA drop. That makes the twin
a very good pre-congress tool that goes stale the moment the congress actually starts.

**The field view is the sensor network.** Voice capture is not a convenience feature; it is
the twin's *input edge*. Without it there is no twin — there is a plan. With it, the model
of the congress updates from the congress.

### 10.1 One state object, two lenses — not two apps

The failure mode is building two apps in a hackathon day and demoing a tour of features.
There is exactly one twin. The console and the field view are two projections of the same
state, and they must be visibly wired: an action on one changes the other **while the judge
is watching**. If a judge could believe these are two screens that don't talk, we have
built the wrong thing.

Practical consequence: shared state, one store, no per-surface logic. The field view is a
phone-width web page, not a native app. Two browser windows side by side, or laptop +
phone if we can get both on the same network.

### 10.2 What the voice note has to do (and what it must not)

Transcription is not the product. Everyone has Whisper. The product is **typing the
utterance into the model**:

| Utterance | Typed as | Effect on the twin |
|---|---|---|
| "Attended the KRAS G12D rapid oral" | mission completion + evidence capture | that triple flips covered; coverage recomputes |
| "The KOL wants prophylactic rash data for Vectibix" | **unmet evidence demand** | no approved block exists → content gap opens on the console |
| "He's on a competitor advisory board" | durable constraint (§9) | recompile; never proposed again |
| "The session ran long, I missed the 15:00" | schedule deviation | downstream assignments re-checked |

The demo moment is: **a voice note from the floor changes a number on the leadership
dashboard.** That is the digital-twin claim proven live rather than asserted. Nobody at
this hackathon will show a closed loop.

Three hard rules on the extraction:

1. **Structured extraction with confidence, and it shows its work.** The MSL sees what the
   system understood before it commits — utterance → extracted objects → state change. On
   low confidence it asks *one* clarifying question rather than guessing. A twin that
   silently mis-parses the field is worse than no twin.
2. **The field view never renders generated claims.** What an MSL sees as "resources" is
   approved content only — this is the natural, honest home for Convoke: their material,
   surfaced by our targeting, at the point of need. A gap renders as a gap, never as prose.
3. **Voice is one-directional (field → twin).** No conversational assistant, no voice
   output. That is a different product and a whole extra day.

### 10.3 Approval: a policy, not a rubber stamp

"Leadership approves suggested tasks" is the right instinct but the wrong default. No VP
approves every task; a queue of 40 pending items is exactly the workflow medical affairs
already hates. Make approval **thresholded**:

- Auto-dispatch when the replan stays inside an already-approved objective and uses
  already-approved evidence.
- **Escalate** only when it crosses a line worth a human: new content is required,
  the evidence is adjacent rather than on-label, a restricted-list KOL is involved, or the
  cost of the change exceeds a set number of person-days.

This is better product *and* better demo. A system that shows judgement about what deserves
a human beats one that asks permission for everything — and the escalation is a far more
interesting thing to put on screen than an inbox.

Note on "disseminate": keep dissemination inside our system (task dispatch to the field
view). Pushing content *into* Convoke is writeback, and we still have no evidence writeback
exists (§5). Do not design a demo beat that depends on it.

### 10.4 What this does to the demo — the full circuit, ~2 minutes

Same fire drill as §9, now with three actors in one unbroken loop:

1. **Console.** Leadership objective on screen, plan compiled, coverage at N%.
2. **Shock.** Competitive alert elevates real session `790RO`. Twin recompiles, finds the
   real 790RO ↔ EONS derm-session time-space conflict, proposes a reroute.
3. **Escalation, not a queue.** It crosses a threshold (adjacent evidence), so it lands in
   front of the congress lead — who **rejects** it: the KOL sits on a competitor's board.
   That becomes a durable constraint. Recompile.
4. **Field.** Second window: the MSL's phone. The revised task appears, with the approved
   resource attached.
5. **Voice from the floor.** MSL speaks: *"Just came out of the rapid oral — the KOL asked
   for prophylactic rash data on Vectibix and we have nothing."*
6. **Back to the console.** Mission completes, coverage ticks, and a **content gap opens
   with demand evidence attached** — which is precisely the payload `list_content_gaps`
   hands back to Convoke (§5).

The loop closes on stage. Objective → constraint → evidence → action → field → objective.

### 10.5 Cuts this forces

Adding a second surface has to be paid for. Cut: auth and roles (two windows, no login),
notifications infrastructure (poll), any native mobile, offline capture, multi-congress,
and any field-view feature beyond *my tasks / the evidence behind them / capture*.

**And one non-negotiable operational hedge:** a live mic on a conference floor will fail.
Have a pre-recorded audio file that goes through the **identical** pipeline as a fallback.
We play a real recording through the real extractor — we never fake a transcript, for the
same reason we never mock a Convoke response.

### 10.6 New open questions

- Can we demo on **two devices** (laptop console + phone field view) on venue wifi, or do
  we need two browser windows on one machine? Decides how the field view is styled and
  whether the loop needs any network beyond localhost.
- Still open from §8: does anyone on site have a **Convoke login**? One sign-in turns the
  adapter contract from assumption into fact.

---

## 11. Weaving in Bright Data, AWS, Convoke, and KOL-Copilot (Pranay, 18:05)

Four things to place. The test for each is the same: **does it occupy a distinct layer, or
is it a logo bolted on?** A judge who counts sponsor integrations is unimpressed; a judge
who sees each one doing work that nothing else could do is convinced.

### 11.1 The layer map — the answer to "why these four?"

| Layer | Component | Why it can't be anything else |
|---|---|---|
| Outside-world sensor | **Bright Data** | the congress and its competitors are public; the shock has to arrive from the open web or it's scripted |
| Field sensor | **Voice / LiveKit** | only the person in the room knows what the KOL actually asked |
| Evidence plane | **Convoke** | what is *approved* is not on the open web; it's the regulated corpus |
| Reasoning | **AWS Bedrock** | extraction, compilation, explanation |
| The twin | **ours** | coverage, constraints, replan, opportunity cost — plus our own MCP server |

Two independent real signal sources (open web + field voice), one regulated corpus, one
model of the world. That's a coherent system, not an integration checklist.

### 11.2 Bright Data — it makes our weakest beat real

The weakest sentence in §9/§10 is *"a **simulated** competitive-intelligence alert elevates
`790RO`."* Simulated is the word a judge hears. Bright Data removes it: the shock is
discovered live from public sources on stage. **"We didn't script this alert — it's on the
wire."** That is worth more than any feature.

Three uses, in priority order:

1. **The shock is real.** Monitor ESMO daily-reporter, press releases, ClinicalTrials.gov
   for the competitor readout that elevates `790RO`. Verified working — see
   `docs/BRIGHTDATA_MCP.md`; a single live query already returned a real ESMO GI 2026
   article on cetuximab-combination data in KRAS-mutant CRC.
2. **Entity resolution.** Our ESMO export has 54,225 person-rows and essentially no
   context — a name, a role, a session. Which of them matter for a given objective, where
   do they work, what have they published? That judgement (§4) is exactly the language
   problem the agent exists to solve, and Bright Data supplies its input.
3. **The durable constraint gets evidence.** "This KOL sits on a competitor's advisory
   board" (§9) is currently the congress lead's unsupported assertion. Disclosure and
   transparency records are public. The rejection becomes evidence-backed rather than
   anecdotal — and it shows the system can *corroborate* a human's judgement, not just
   store it.

**Verified operational facts** (full detail in `docs/BRIGHTDATA_MCP.md`): the token is live
but the account had **zero zones**, so the KOL-Copilot `/request` code path fails hard
(`zone "serp" not found`). The **MCP endpoint works on the token alone** and auto-provisions
its own zones. Use MCP.

That has a pleasing architectural consequence: **we are an MCP client to Bright Data, an
MCP client to Convoke, and an MCP server to everyone else.** MCP is the bus for the whole
system rather than a sponsor tick-box.

### 11.3 KOL-Copilot — take the plumbing, refuse the product

The repo is a **Moss.dev reference demo** (Moss + Bright Data + LiveKit + OpenAI Agents
SDK). Its domain is Medical Affairs KOL identification: parse a Phase 3 protocol → research
experts → rank with citations → draft an MSL pre-call brief.

**Two things follow, and they pull in opposite directions.**

**Take the plumbing.** `agent-py` is a working LiveKit voice agent — STT, turn detection,
endpointing, agent dispatch, and a Next.js frontend already wired to it. Voice was the
single riskiest thing in §10 and this is it, pre-solved. Also worth lifting: the
`Citation` / `ComplianceNote` schema shape and the evidence-backed card UI, which match our
provenance rule already.

**Refuse the product.** Two reasons, and the second is the important one.

*First:* its voice loop points the wrong way. KOL Copilot's voice is a **query** interface —
you ask the agent to find you KOLs. Ours is a **report** interface — the field states what
happened and the twin updates. Same transport, opposite direction. §10 already ruled out
the conversational assistant; adopting its agent design would smuggle it back in.

*Second, and this is the real risk:* **the organizers shared this with everyone.** Its
domain is adjacent to ours. Some number of teams will demo a variation of protocol → KOL
ranking → brief. If we build on its product logic we compete on execution of an idea the
room already has. Everything that makes us different is what it structurally lacks: it has
no schedule, no coverage metric, no constraints, no counterfactual, no replan, and no loop
back to a leadership plan. It ranks and drafts. It does not compile a mission or feel a
shock. Keep that gap wide and visible.

**One warning in its config:** the default stack is OpenAI + Deepgram + Cartesia + Moss.
That is **zero AWS**. Inheriting it wholesale means arriving at an AWS hackathon with no
AWS in the stack.

### 11.4 AWS — decide it deliberately, don't bolt it on

The honest read: nothing in §1–§10 *needs* AWS, and inventing a use to score points is the
kind of thing judges see through immediately. The one integration that is both real and
cheap is **Bedrock as the model behind the extraction and the compiler** — those inference
calls are ours regardless, LiveKit's agent framework supports a Bedrock plugin, and it is a
config swap rather than an architecture change.

Everything else (Transcribe for STT, hosting, storage) is available but is decoration
unless required.

**This stays blocked on the question asked twice already and still unanswered: is AWS
required for eligibility, or encouraged?** If required, Bedrock is the default path and we
wire it first, before anything else, because a late model swap on demo day is how teams
lose. If encouraged, it's a swap we make once the loop is closed.

### 11.5 Credential handling

The Bright Data token was pasted into the Buzz channel, so it is in relay history and
should be considered compromised — rotate it. It is stored in `.env`, which is gitignored
(verified), and is not in any commit. For anything else with a secret, the non-chat path is
to write it straight into `.env` on this machine rather than sending it.
