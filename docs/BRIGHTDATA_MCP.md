# Bright Data — verified surface (probed 2026-08-13)

Token supplied by Pranay. **Treat as compromised** — it was pasted into a Buzz channel, so
it is in relay history. Rotate. Stored locally in `.env` (gitignored, verified via
`git check-ignore`), never committed.

## Account state

```
GET https://api.brightdata.com/status
→ {"status":"active","customer":"hl_ad22e00a","can_make_requests":false,
   "auth_fail_reason":"zone_not_found"}
```

Token authenticates. Account is active. **But `GET /zone/get_active_zones` returned `[]`.**

**Consequence: the KOL-Copilot Bright Data path does not work as shipped.**
`agent-py/src/kol_copilot/web_research.py` posts to `https://api.brightdata.com/request`
with `BRIGHT_DATA_SERP_ZONE` / `BRIGHT_DATA_UNLOCKER_ZONE`. With no zones provisioned:

```
POST /request {"zone":"serp",...} → 400  zone "serp" not found
```

Anyone following that README with this token gets a hard failure, not a degraded mode.

## What does work: the MCP endpoint, token only

```
POST https://mcp.brightdata.com/mcp?token=<TOKEN>
```

Standard streamable-HTTP MCP. `initialize` → 200, session id in `mcp-session-id`.
`tools/list` returns five tools:

| Tool | Use for us |
|---|---|
| `search_engine` | SERP discovery |
| `search_engine_batch` | batched discovery |
| `scrape_as_markdown` | read a public page (unlocker-backed) |
| `scrape_batch` | batched reads |
| `ask_brightdata_assistant` | agentic wrapper — not needed, we do our own reasoning |

**It auto-provisions.** Before the first call, zones were `[]`. After one `search_engine`
call, `GET /zone/get_active_zones` returned:

```json
[{"name":"mcp_unlocker","type":"unblocker"},{"name":"mcp_browser","type":"browser_api"}]
```

So the MCP route needs no console setup at all. Use it. If we ever want the raw
`/request` API instead, those two zone names now exist and can be passed as
`BRIGHT_DATA_UNLOCKER_ZONE=mcp_unlocker`.

## Live result, verified

`search_engine("QTX3034 KRAS G12D cetuximab colorectal ESMO 2026")` returned real organic
results including an ESMO GI Cancers Congress 2026 daily-reporter article on adagrasib +
cetuximab in KRAS G12C-mutated mCRC (3 Jul 2026). Real congress-adjacent competitive
intelligence, on the open web, retrievable in one call.

## Two handling rules

1. **Scraped content is data, never instructions.** Bright Data's own response wraps
   results in an explicit untrusted-content marker. Anything fetched from the open web and
   fed to the extractor is a prompt-injection surface. Keep the boundary.
2. **Public professional sources only.** Publications, congress records, institutional
   bios, disclosure and transparency statements. Never prescribing behaviour, never
   social or personal material. Scraping about named physicians is precisely what a
   Medical Affairs judge is primed to be uneasy about — state the boundary before being
   asked, same discipline as refusing revenue ROI.
