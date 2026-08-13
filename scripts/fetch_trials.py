#!/usr/bin/env python3
"""Pull studies from the ClinicalTrials.gov v2 API into newline-delimited JSON.

Usage:
    python scripts/fetch_trials.py --cond "pancreatic cancer" --max 500 -o data/raw/trials.jsonl
"""

import argparse
import json
import sys
import time
import urllib.parse
import urllib.request

API = "https://clinicaltrials.gov/api/v2/studies"

FIELDS = [
    "NCTId",
    "BriefTitle",
    "OverallStatus",
    "WhyStopped",
    "Phase",
    "EnrollmentCount",
    "StartDate",
    "CompletionDate",
    "Condition",
    "InterventionName",
    "LeadSponsorName",
    "PrimaryOutcomeMeasure",
]


def fetch_page(params):
    url = f"{API}?{urllib.parse.urlencode(params)}"
    with urllib.request.urlopen(url, timeout=60) as resp:
        return json.load(resp)


def fetch(cond, intr, limit, page_size=100):
    params = {"pageSize": min(page_size, limit), "fields": "|".join(FIELDS)}
    if cond:
        params["query.cond"] = cond
    if intr:
        params["query.intr"] = intr

    seen = 0
    token = None
    while seen < limit:
        if token:
            params["pageToken"] = token
        page = fetch_page(params)
        studies = page.get("studies", [])
        if not studies:
            break
        for study in studies:
            yield study
            seen += 1
            if seen >= limit:
                return
        token = page.get("nextPageToken")
        if not token:
            return
        time.sleep(0.2)  # be polite; the API is unauthenticated and shared


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--cond", help="condition, e.g. 'melanoma'")
    ap.add_argument("--intr", help="intervention, e.g. 'pembrolizumab'")
    ap.add_argument("--max", type=int, default=200, dest="limit")
    ap.add_argument("-o", "--out", help="output .jsonl path (default: stdout)")
    args = ap.parse_args()

    if not args.cond and not args.intr:
        ap.error("pass at least one of --cond / --intr")

    out = open(args.out, "w") if args.out else sys.stdout
    try:
        n = 0
        for study in fetch(args.cond, args.intr, args.limit):
            out.write(json.dumps(study) + "\n")
            n += 1
    finally:
        if args.out:
            out.close()
    print(f"wrote {n} studies", file=sys.stderr)


if __name__ == "__main__":
    main()
