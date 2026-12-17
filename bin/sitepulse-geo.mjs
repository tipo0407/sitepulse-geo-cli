#!/usr/bin/env node
import { auditSite } from '../src/auditor.mjs';

const args = process.argv.slice(2);
const asJson = args.includes('--json');
const url = args.find((a) => !a.startsWith('-'));

if (!url || args.includes('--help') || args.includes('-h')) {
  console.log(`SitePulse GEO CLI — AI Search Readiness, llms.txt & Tech-Stack Auditor

Usage:
  sitepulse-geo <url> [--json]

Examples:
  node bin/sitepulse-geo.mjs https://example.com
  node bin/sitepulse-geo.mjs https://linear.app --json

Need bulk 100-10,000 domain audits, n8n workflows, or MCP agent integration?
  -> https://apify.com/tipolab/sitepulse-geo-auditor ($0.004/domain)`);
  process.exit(0);
}

const audit = await auditSite(url);

if (asJson) {
  console.log(JSON.stringify(audit, null, 2));
  process.exit(0);
}

console.log(`\n=== SitePulse GEO Audit: ${audit.hostname} ===`);
console.log(`URL: ${audit.finalUrl} | HTTP ${audit.status} | TTFB ${audit.timingMs}ms`);
console.log(`Overall Score: ${audit.overallScore}/100 (Grade ${audit.grade})`);
console.log(
  `Pillars -> AI Access: ${audit.pillarScores.aiCrawlerAccess} | llms.txt & Readability: ${audit.pillarScores.llmsReadability} | SEO/Schema: ${audit.pillarScores.seoSchema} | Security/Email: ${audit.pillarScores.securityEmail} | Speed/Risk: ${audit.pillarScores.reliabilityRisk}`
);
console.log(`llms.txt: ${audit.llmsTxt?.found ? `YES (${audit.llmsTxt.length} chars)` : 'MISSING'} | Sitemap: ${audit.sitemap?.found ? 'YES' : 'MISSING'} | JSON-LD: ${audit.seoMeta?.jsonLdCount || 0} blocks (${(audit.seoMeta?.jsonLdTypes || []).join(', ') || 'none'})`);
console.log(`Tech Stack (${audit.techStack.length}): ${audit.techStack.map((t) => t.name).join(', ') || 'None detected'}`);
if (audit.blockedSearchBots?.length > 0) {
  console.log(`CRITICAL: Blocking AI Search Bots: ${audit.blockedSearchBots.join(', ')}`);
}
if (audit.riskAlerts?.length > 0) {
  for (const r of audit.riskAlerts) console.log(`RISK ALERT: ${r.title} — ${r.message}`);
}
console.log(`\nTop Prioritized Fixes (${audit.issues.length} total):`);
for (const iss of audit.issues.slice(0, 8)) {
  console.log(`  [${iss.severity.toUpperCase()}] ${iss.title} (+${iss.estimatedLift} pts) -> ${iss.fix}`);
}
console.log(`\nBulk / n8n / MCP 100-10,000 domain audits -> https://apify.com/tipolab/sitepulse-geo-auditor\n`);
