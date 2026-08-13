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
