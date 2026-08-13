# Data Sources

Verified 2026-08-13. Every call marked ✅ was run from this machine and returned data.

## ✅ ClinicalTrials.gov API v2 — no auth, no key

Base: `https://clinicaltrials.gov/api/v2/studies`

```bash
curl -s "https://clinicaltrials.gov/api/v2/studies?query.cond=melanoma&pageSize=1&fields=NCTId,BriefTitle,OverallStatus,Phase"
```

Returns nested JSON under `protocolSection`. Pagination is cursor-based via
`nextPageToken` (pass back as `pageToken`), **not** offset.

Useful query params: `query.cond` (condition), `query.intr` (intervention),
`query.term`, `filter.overallStatus`, `filter.geo`, `fields`, `pageSize` (max 1000).

Relevant fields for our prompts:
- `statusModule.whyStopped` — free-text reason a trial halted. Gold for prompt 1.
- `designModule.enrollmentInfo`, `designModule.phases`
- `eligibilityModule.eligibilityCriteria` — free text, good LLM parsing target (prompt 3)
- `contactsLocationsModule.locations` — per-site geo for patient matching (prompt 3)
- `outcomesModule` — primary/secondary endpoints

## ✅ openFDA — no auth (key optional, raises rate limit)

```bash
curl -s "https://api.fda.gov/drug/label.json?search=openfda.brand_name:keytruda&limit=1"
```

Endpoints: `/drug/label.json` (structured product labels — the approved source doc for
prompt 5), `/drug/event.json` (adverse events), `/drug/ndc.json`, `/drug/drugsfda.json`
(approval history).

Rate limit without a key: 240 req/min, 1000/day per IP. With a free key: 240/min,
120k/day. Get one at open.fda.gov/apis/authentication — worth doing early.

## ✅ Open Targets Platform — GraphQL, no auth

```bash
curl -s -X POST https://api.platform.opentargets.org/api/v4/graphql \
  -H 'Content-Type: application/json' \
  -d '{"query":"{target(ensemblId:\"ENSG00000141510\"){approvedSymbol biotype}}"}'
```

Target–disease association scores, known drugs per target, mechanism of action.
This is the backbone for prompt 2 (repurposing): pull drugs sharing a target, then
diff which indications each has been trialed in.

## Not yet verified — needs setup

- **AACT (CTTI)** — full ClinicalTrials.gov relational Postgres mirror.
  `aact-db.ctti-clinicaltrials.org:5432`. Requires a **free account registration**
  for credentials. Far better than the REST API for aggregate/statistical questions
  (prompt 1) because you can write real SQL joins across all ~500k studies.
  Register at aact.ctti-clinicaltrials.org — do this first if we pick prompt 1.
- **ChEMBL** — bioactivity + drug mechanism. Public REST at `www.ebi.ac.uk/chembl/api/data`.
- **AWS Registry of Open Data** — check for hosted life-sciences buckets to avoid
  re-downloading bulk data; may score points for using AWS-native sourcing.

## AWS services likely in play

Bedrock (Claude models) for reasoning over trial/label text; S3 for the corpus;
OpenSearch Serverless or Bedrock Knowledge Bases for retrieval; Lambda + API Gateway
for the demo backend. Judging at AWS events usually rewards visible AWS-native
architecture — worth confirming with organizers.

## Open questions for organizers

- Are we required to deploy on AWS, or is AWS usage just encouraged?
- Is there a provided dataset / AWS account with credits?
- Judging criteria weighting and demo format/time?
