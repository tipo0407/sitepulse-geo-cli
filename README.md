# SitePulse GEO CLI

**Zero-dependency Node.js CLI to audit any website for AI Search Readiness (`llms.txt`, 12 AI crawlers, JSON-LD schema, JS hydration risk, 60+ tech stack signals, HTTP security headers & DNS SPF/DMARC).**

MIT licensed. Zero npm dependencies (`Node.js >= 20`). Instant local single-domain diagnostics — or scale cleanly to 100–10,000 domains via Apify Store / n8n / MCP.

---

## Quick Start

```bash
git clone https://github.com/tipo0407/sitepulse-geo-cli.git
cd sitepulse-geo-cli

# Human-readable terminal audit
node bin/sitepulse-geo.mjs https://example.com

# Machine-readable JSON output
node bin/sitepulse-geo.mjs https://linear.app --json
```

---

## What It Audits (5 Scoring Pillars, 0–100)

1. **AI Crawler Access (`aiCrawlerAccess`)**: Inspects `/robots.txt` rules across **12 AI & search bots** (`OAI-SearchBot`, `GPTBot`, `PerplexityBot`, `ClaudeBot`, `Google-Extended`, `CCBot`, `Bytespider`, `Applebot-Extended`, and more) and flags accidental search-bot blocks.
2. **`llms.txt` & Readability (`llmsReadability`)**: Checks `/llms.txt` presence, markdown clarity, JS-only hydration shell risk, and visible content density.
3. **SEO & Structured Schema (`seoSchema`)**: Validates meta title/description length, canonical links, OpenGraph/Twitter tags, `/sitemap.xml`, and JSON-LD schema blocks (`Organization`, `Product`, `SoftwareApplication`, `FAQPage`, etc.).
4. **Security & Email Trust (`securityEmail`)**: Checks `HSTS`, `CSP`, `X-Frame-Options`, `X-Content-Type-Options`, plus DNS `SPF` and `_dmarc` TXT records.
5. **Reliability & Tech Stack (`reliabilityRisk`)**: Measures TTFB, HTTP status/redirects, and extracts **60+ SaaS/infra tech-stack signatures** (`Cloudflare`, `Next.js`, `Stripe`, `PostHog`, `Segment`, `Vercel`, etc.).

---

## Sample Output

```text
$ node bin/sitepulse-geo.mjs https://example.com

=== SitePulse GEO Audit: example.com ===
URL: https://example.com/ | HTTP 200 | TTFB 139ms
Overall Score: 47/100 (Grade F)
Pillars -> AI Access: 20 | llms.txt & Readability: 0 | SEO/Schema: 4 | Security/Email: 8 | Speed/Risk: 15
llms.txt: MISSING | Sitemap: MISSING | JSON-LD: 0 blocks (none)
Tech Stack (1): Cloudflare

Top Prioritized Fixes (13 total):
  [HIGH] Missing /llms.txt (+12 pts) -> Publish a curated /llms.txt at site root describing your product, pricing, docs, and key pages.
  [HIGH] Thin or JS-only HTML body (Hydration Shell Risk) (+8 pts) -> Enable SSR/SSG pre-rendering for landing & docs pages or expose clean static markdown via /llms.txt.
  [HIGH] No JSON-LD structured schema found (+5 pts) -> Embed valid <script type="application/ld+json"> Organization + SoftwareApplication/Product schema in <head>.
```

---

## Bulk Audits (100–10,000 Domains), n8n & MCP

Need scheduled monitoring, CRM/agency prospecting, or bulk cloud execution via REST API, **n8n**, or **Apify MCP** (Claude Desktop / Cursor)?

- **Apify Actor (`$0.004` / domain):** [`tipolab/sitepulse-geo-auditor`](https://apify.com/tipolab/sitepulse-geo-auditor)
- **Open 300+ Company ATS Jobs Index (MIT, 6h refresh):** [`tipo0407/ats-jobs-open-index`](https://github.com/tipo0407/ats-jobs-open-index)
- **MCP & n8n Playbooks:** [`tipo0407/tipolab-mcp-n8n-playbooks`](https://github.com/tipo0407/tipolab-mcp-n8n-playbooks)

---

## License

MIT — see [`LICENSE`](LICENSE).
