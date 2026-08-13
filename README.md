# AWS Biopharma Hack Day

Working repo for the AWS Biopharma Hack Day (Aug 2026).

## Layout

| Path | Purpose |
|------|---------|
| `docs/` | Problem statements, data source research, architecture notes |
| `src/` | Application code |
| `data/` | Local data (raw/interim are gitignored) |
| `notebooks/` | Exploration |
| `scripts/` | Data pulls, one-off jobs |
| `infra/` | AWS deployment config |

## Start here

- `docs/PROBLEM_STATEMENTS.md` — the five official prompts
- `docs/DATA_SOURCES.md` — verified public APIs, with working example calls
- `docs/DECISION_LOG.md` — what we picked and why

## Setup

```bash
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
```

## Environment

Copy `.env.example` to `.env`. Never commit `.env`.
