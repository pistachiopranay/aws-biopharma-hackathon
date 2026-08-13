# Convoke MCP — verified live, 2026-08-13

**Convoke runs a real, spec-compliant MCP server at `https://mcp.convoke.bio/mcp`.**

This supersedes the earlier conclusion in `docs/CONCEPT_CONGRESS_ENGINE.md` §4 that no
integration surface exists. That conclusion was drawn from the marketing site, which
documents nothing — the server is simply undocumented, not absent. Pranay was right.

We need no sponsor paperwork to integrate. The server supports **open Dynamic Client
Registration**, so any MCP client can register itself. The only missing input is a
Convoke account to complete the browser sign-in.

---

## What was verified

| Check | Result |
|---|---|
| `POST /mcp` unauthenticated | `401` + `WWW-Authenticate: Bearer … resource_metadata=…` — correct MCP auth challenge |
| `GET /.well-known/oauth-protected-resource/mcp` | `200` — resource `https://mcp.convoke.bio/mcp`, auth server `https://mcp.convoke.bio/` |
| `GET /.well-known/oauth-authorization-server` | `200` — full AS metadata |
| `POST /register` (Dynamic Client Registration) | **`201`** — client_id issued, `token_endpoint_auth_method: none`, no approval step |
| `GET /authorize?…&code_challenge_method=S256` | `302` → `clerk.convoke.bio`, PKCE preserved |

Authorization server metadata:

```json
{
  "issuer": "https://mcp.convoke.bio/",
  "authorization_endpoint": "https://mcp.convoke.bio/authorize",
  "token_endpoint": "https://mcp.convoke.bio/token",
  "registration_endpoint": "https://mcp.convoke.bio/register",
  "scopes_supported": ["openid","email","profile","offline_access","user:org:read"],
  "response_types_supported": ["code"],
  "grant_types_supported": ["authorization_code","refresh_token"],
  "code_challenge_methods_supported": ["S256"],
  "client_id_metadata_document_supported": true
}
```

Identity is **Clerk** (`clerk.convoke.bio`), consistent with `platform.convoke.bio`
redirecting to a Clerk sign-in.

Re-verify at any time:

```bash
python3 scripts/convoke_mcp_connect.py --probe
```

---

## What is still unknown — do not assert these

Everything above is transport and auth. **We have not seen a single tool.** Unknown until
someone signs in:

- the tool catalogue (`tools/list`) — names, arguments, response shapes
- whether tools are read-only retrieval or include writes (workflow execution, insight
  writeback)
- whether outputs carry source citations in a structured field or only as prose
- whether access is scoped to an org's private workspace or to public data only
- rate limits

The `user:org:read` scope is the strongest available hint, and it points at
**read-oriented, org-scoped access**. Plan for read-only. Treat writeback as a bonus.

---

## The one action that unblocks everything

**Sign in with any Convoke account:**

```bash
python3 scripts/convoke_mcp_connect.py
```

It performs DCR, opens the browser for the Clerk login, exchanges the code with PKCE,
saves refreshable tokens to `.convoke_tokens.json` (gitignored, mode 600), calls
`initialize` and `tools/list`, and writes the catalogue to `docs/convoke_mcp_tools.json`.

Sixty seconds, and the adapter contract below stops being guesswork.

---

## Adapter contract — written so the unknowns cannot hurt us

Per Fizz: define the boundary around what is *likely* available and never claim tools we
have not seen. The app codes against this interface; two implementations sit behind it.

```python
class EvidenceSource(Protocol):
    """Everything the Mission Compiler needs from the outside world."""

    def find_evidence(self, question: str, *, drug: str | None,
                      indication: str | None) -> list[EvidenceBlock]: ...

    def get_label_section(self, brand: str, section: str) -> EvidenceBlock | None: ...

    def find_congress_items(self, topic: str, *,
                            congress: str) -> list[ProgrammeItem]: ...

    def find_experts(self, topic: str) -> list[Expert]: ...


@dataclass(frozen=True)
class EvidenceBlock:
    text: str
    source_id: str          # SPL id, DOI, NCT id, or Convoke document id
    source_label: str       # human-readable, rendered in the UI next to the claim
    section: str | None     # e.g. "Warnings and Precautions"
    provenance: str         # "convoke" | "openfda" | "esmo_export"
    approved: bool          # False => assessable evidence, never citable to an HCP
```

Two implementations:

1. **`LocalEvidenceSource`** — openFDA labels + the ESMO 2026 export + Europe PMC.
   Real data, no credentials, works offline. **Build against this first.** The demo must
   run start to finish on this alone, because a sponsor's undocumented server going down
   at 4pm cannot be allowed to end our day.
2. **`ConvokeMcpEvidenceSource`** — same interface over `mcp.convoke.bio`. Written once
   the catalogue is known.

Because `provenance` is on every block and rendered in the UI, a mixed run is honest by
construction: the judges see exactly which claims came from Convoke and which from public
data. No labelling discipline required at demo time — the data structure enforces it.

**Rule: never mock a Convoke response.** Either a block comes from the live server with
`provenance="convoke"`, or it comes from public data and says so. A fabricated Convoke
response in front of Convoke is the single worst outcome available to us.
