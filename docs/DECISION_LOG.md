# Decision Log

Append-only. Newest at the bottom.

## 2026-08-13 — Repo scaffolded

Created `REPOS/aws-biopharma-hackathon`. Captured the five problem statements and
verified three no-auth public APIs (ClinicalTrials.gov v2, openFDA, Open Targets).

**Open:** which prompt we're attacking, and Pranay's own idea (not yet shared).

**Not yet known:** event agenda, judging criteria, whether an AWS account/credits are
provided. The Luma link is sign-in gated and no public page describes this event.

## 2026-08-13 — Prompt 5 selected; Convoke positioned downstream

- **Decision:** taking prompt **5 (Reducing Redundant Content Development at Scale)**,
  anchored on medical congresses. Concept in `docs/CONCEPT_CONGRESS_ENGINE.md`.
- **Convoke boundary:** Convoke = approved knowledge + generation layer. We = downstream
  congress execution, objective attribution, and content-gap feedback. We do **not**
  build content generation. Independently reached by both Opus and Fizz.
- **Convoke API:** none public as of 2026-08-13. `docs.convoke.bio` and `api.convoke.bio`
  do not resolve; `convoke.bio/docs` and `/api` 404; `platform.convoke.bio` 307-redirects
  to an auth-gated sign-in. Plan: `ContentSource` adapter + local fixtures; ask a Convoke
  rep at the event for sandbox access.
- **MLR constraint:** reuse-only assembly from pre-approved blocks. No free generation of
  clinical claims. "We don't have this" is a valid, desirable output.
- **OpenAI key:** working service-account key stored in gitignored `.env`. Available
  models are chat/reasoning only (gpt-5.x family) — **no embeddings model on this key**,
  so retrieval must be lexical/BM25 or use a separate embedding provider.

## 2026-08-13 — Demo fixture locked: ESMO 2026 + RYBREVANT/VECTIBIX pair

- **Congress:** ESMO Congress 2026 (Madrid, 23–27 Oct 2026), replacing the AAD 2026
  sketch. Proposed by Fizz; verified independently. Local export at
  `OUTBOX/ESMO_2026_PROGRAM_EXPORT/` — 6,804 items, 54,225 person-role rows, real named
  speakers, rooms, and times. Congress is still in the future, so pre-event planning in
  the demo is authentic rather than re-enacted.
- **Approved-source pair (both verified live from openFDA):**
  - RYBREVANT (amivantamab, eff. 2025-11-11) — label *does* carry a prophylaxis regimen
    (doxycycline/minocycline 100 mg BID × 12 wk, clindamycin 1% scalp lotion, 4%
    chlorhexidine). Cited answer path.
  - VECTIBIX (panitumumab, eff. 2026-06-23) — boxed warning, rash ×35, acneiform ×11, but
    **zero** occurrences of doxycycline/minocycline/tetracycline/clindamycin/prophylax*/
    antibiotic/emollient/topical steroid. Only preventive text is "Limit sun exposure."
    Gap path.
  - This corrects Fizz's earlier single-drug framing: the contrast between the two labels
    on the *same* clinical question is what proves real retrieval.
- **Gap routing target:** ESMO 2026 poster **2700P** (COCOON cohort, prevention of
  dermatologic AEs, presenter Byoung Chul Cho, Mon 26.10.2026 12:00) plus the J&J EONS
  satellite symposium talk on dermatological care in EGFR-mutated NSCLC (Sat 24.10.2026).
- **Compliance guardrail:** the demo must NOT imply the amivantamab regimen transfers to
  panitumumab — different agent and indication. Adjacency is labelled in the UI as
  "evidence to assess, not to cite."
- Detail and re-verification commands in `docs/DEMO_FIXTURE.md`.

## 2026-08-13 — Pivot to Congress Mission Compiler; Convoke MCP verified live

- **Pivot:** product is the **Congress Mission Compiler**, not a content engine. Content
  reuse becomes the safety substrate. Plan: `docs/PLAN_MISSION_COMPILER.md`.
- **Convoke MCP is real and reachable** — corrects the 17:24 entry which concluded from
  the marketing site that no integration surface exists. `https://mcp.convoke.bio/mcp`
  returns a spec-compliant 401 auth challenge; DCR at `/register` returns **201** with no
  approval step; `/authorize` 302s to Clerk with PKCE S256 intact. Only a Convoke account
  is missing. Evidence: `docs/CONVOKE_MCP.md`.
- **Tool catalogue still unseen.** Do not assert tool names, writeback, or citation
  structure. `user:org:read` is the only hint and points read-only.
- **Build status: paused at Pranay's request** (17:33 "just prepare"). A working OAuth +
  `tools/list` connector exists locally at `scripts/convoke_mcp_connect.py` but is
  deliberately **not committed** pending green-light.
