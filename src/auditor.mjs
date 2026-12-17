import { detectTechStack } from './signatures.mjs';

export const AI_CRAWLERS = [
  { agent: 'GPTBot', owner: 'OpenAI', role: 'training', label: 'OpenAI Training Crawler' },
  { agent: 'OAI-SearchBot', owner: 'OpenAI', role: 'search', label: 'ChatGPT Search & Citations' },
  { agent: 'ChatGPT-User', owner: 'OpenAI', role: 'search', label: 'ChatGPT Live Browsing' },
  { agent: 'ClaudeBot', owner: 'Anthropic', role: 'search', label: 'Anthropic / Claude Search & Fetch' },
  { agent: 'Claude-Web', owner: 'Anthropic', role: 'search', label: 'Claude Web Citations' },
  { agent: 'anthropic-ai', owner: 'Anthropic', role: 'training', label: 'Anthropic Bulk Training' },
  { agent: 'PerplexityBot', owner: 'Perplexity', role: 'search', label: 'Perplexity AI Search Index' },
  { agent: 'Google-Extended', owner: 'Google', role: 'training', label: 'Gemini Grounding / Training Control' },
  { agent: 'Applebot-Extended', owner: 'Apple', role: 'training', label: 'Apple Intelligence Training' },
  { agent: 'CCBot', owner: 'Common Crawl', role: 'training', label: 'Common Crawl Dataset' },
  { agent: 'Meta-ExternalAgent', owner: 'Meta', role: 'training', label: 'Meta AI Web Index' },
  { agent: 'Bytespider', owner: 'ByteDance', role: 'training', label: 'ByteDance LLM Crawler' },
];

export function normalizeUrl(rawUrl) {
  let u = String(rawUrl || '').trim();
  if (!u) throw new Error('URL is required');
  if (/^(javascript|data|vbscript|file):/i.test(u)) {
    throw new Error('Unsupported URL scheme');
  }
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(u)) u = `https://${u}`;
  const parsed = new URL(u);
  return parsed.toString();
}

export function assertSafePublicUrl(rawUrl) {
  const normalized = normalizeUrl(rawUrl);
  const parsed = new URL(normalized);
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only http and https URLs are supported');
  }
  const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (
    !host ||
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host === '::1' ||
    host.startsWith('fe80:') ||
    host.startsWith('fc') ||
    host.startsWith('fd')
  ) {
    throw new Error('Private or local hostnames are blocked');
  }
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) {
    const [a, b] = host.split('.').map(Number);
    if (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168)
    ) {
      throw new Error('Private or loopback IP addresses are blocked');
    }
  }
  return normalized;
}

export function parseRobotsTxt(content = '') {
  const lines = String(content).split(/\r?\n/);
  const groups = [];
  let current = null;
  const sitemaps = [];

  for (const rawLine of lines) {
    const line = rawLine.replace(/#.*$/, '').trim();
    if (!line) continue;
    const colon = line.indexOf(':');
    if (colon === -1) continue;
    const field = line.slice(0, colon).trim().toLowerCase();
    const value = line.slice(colon + 1).trim();

    if (field === 'sitemap' && value) {
      sitemaps.push(value);
      continue;
    }

    if (field === 'user-agent') {
      if (!current || current.rules.length > 0) {
        current = { agents: [], rules: [] };
        groups.push(current);
      }
      current.agents.push(value.toLowerCase());
    } else if ((field === 'disallow' || field === 'allow') && current) {
      current.rules.push({ type: field, path: value });
    }
  }

  function evaluateAgent(agentName) {
    const target = agentName.toLowerCase();
    const exactGroups = groups.filter((g) => g.agents.includes(target));
    const wildcardGroups = groups.filter((g) => g.agents.includes('*'));
    const applicable = exactGroups.length > 0 ? exactGroups : wildcardGroups;
    const matchedBy = exactGroups.length > 0 ? 'explicit' : (wildcardGroups.length > 0 ? 'wildcard' : 'none');

    if (applicable.length === 0) return { allowed: true, matchedBy, rule: null };

    // Longest-match specificity for root path '/'
    let bestRule = null;
    let bestLen = -1;
    for (const g of applicable) {
      for (const r of g.rules) {
        if (r.type === 'disallow' && r.path === '') continue; // empty Disallow means allow all
        if (r.path === '/' || r.path === '/*') {
          const len = r.path.length;
          // Allow wins ties per RFC 9309
          if (len > bestLen || (len === bestLen && r.type === 'allow')) {
            bestLen = len;
            bestRule = r;
          }
        }
      }
    }
    if (!bestRule) return { allowed: true, matchedBy, rule: null };
    return {
      allowed: bestRule.type === 'allow',
      matchedBy,
      rule: `${bestRule.type}: ${bestRule.path}`,
    };
  }

  const crawlers = {};
  for (const bot of AI_CRAWLERS) {
    crawlers[bot.agent] = {
      ...bot,
      ...evaluateAgent(bot.agent),
    };
  }

  return { crawlers, sitemaps, rawGroupCount: groups.length };
}

function decodeBasicEntities(s = '') {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;|&#x27;/g, "'")
    .replace(/&nbsp;/g, ' ');
}

function extractMetaTag(html, attrName, attrVal) {
  const rx1 = new RegExp(`<meta[^>]+${attrName}=["']${attrVal}["'][^>]+content=["']([^"']*)["']`, 'i');
  const rx2 = new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]+${attrName}=["']${attrVal}["']`, 'i');
  const m = html.match(rx1) || html.match(rx2);
  return m ? decodeBasicEntities(m[1].trim()) : null;
}

export function extractHtmlMetadata(html = '') {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? decodeBasicEntities(titleMatch[1].replace(/\s+/g, ' ').trim()) : null;

  const description = extractMetaTag(html, 'name', 'description');
  const ogTitle = extractMetaTag(html, 'property', 'og:title');
  const ogDescription = extractMetaTag(html, 'property', 'og:description');
  const ogImage = extractMetaTag(html, 'property', 'og:image');
  const twitterCard = extractMetaTag(html, 'name', 'twitter:card');

  const canonicalMatch =
    html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i) ||
    html.match(/<link[^>]+href=["']([^"']+)["'][^>]+rel=["']canonical["']/i);
  const canonical = canonicalMatch ? canonicalMatch[1].trim() : null;

  const h1Matches = Array.from(html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi))
    .map((m) => decodeBasicEntities(m[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()))
    .filter(Boolean);

  // Extract JSON-LD blocks
  const jsonLdTypes = [];
  let jsonLdValidCount = 0;
  let jsonLdInvalidCount = 0;
  for (const m of html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const parsed = JSON.parse(m[1].trim());
      jsonLdValidCount++;
      const items = Array.isArray(parsed) ? parsed : (Array.isArray(parsed['@graph']) ? parsed['@graph'] : [parsed]);
      for (const item of items) {
        if (item?.['@type']) {
          if (Array.isArray(item['@type'])) jsonLdTypes.push(...item['@type']);
          else jsonLdTypes.push(item['@type']);
        }
      }
    } catch {
      jsonLdInvalidCount++;
    }
  }

  // Visible text vs JS hydration shell check
  const visibleText = decodeBasicEntities(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
  );

  const scriptTags = (html.match(/<script\b/gi) || []).length;
  const isLikelyHydrationShell = visibleText.length < 300 && scriptTags >= 2;

  // Discover up to 12 internal navigation links for Fix Pack generation
  const navLinks = [];
  const seenHrefs = new Set();
  for (const m of html.matchAll(/<a[^>]+href=["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    const href = m[1].trim();
    const label = decodeBasicEntities(m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
    if (!href || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) continue;
    if (seenHrefs.has(href) || label.length < 2 || label.length > 60) continue;
    seenHrefs.add(href);
    navLinks.push({ href, label });
    if (navLinks.length >= 12) break;
  }

  return {
    title,
    description,
    canonical,
    ogTitle,
    ogDescription,
    ogImage,
    twitterCard,
    h1Count: h1Matches.length,
    h1Sample: h1Matches[0] || null,
    jsonLdCount: jsonLdValidCount,
    jsonLdInvalidCount,
    jsonLdTypes: Array.from(new Set(jsonLdTypes)),
    visibleTextChars: visibleText.length,
    htmlBytes: new TextEncoder().encode(html).length,
    scriptTagCount: scriptTags,
    isLikelyHydrationShell,
    navLinks,
  };
}

async function safeFetch(url, { timeoutMs = 10000 } = {}) {
  const start = Date.now();
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      headers: {
        'User-Agent': 'SitePulse-GEO-Auditor/1.0 (+https://sitepulse-geo.dev)',
        Accept: 'text/html,application/xhtml+xml,text/plain,application/xml;q=0.9,*/*;q=0.8',
      },
      signal: AbortSignal.timeout(timeoutMs),
    });
    const text = await res.text();
    const headers = {};
    res.headers.forEach((v, k) => {
      headers[k.toLowerCase()] = v;
    });
    return {
      ok: res.ok,
      status: res.status,
      finalUrl: res.url || url,
      headers,
      text,
      timingMs: Date.now() - start,
      error: null,
    };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      finalUrl: url,
      headers: {},
      text: '',
      timingMs: Date.now() - start,
      error: err?.message || 'Network error',
    };
  }
}

async function queryDoh(name, type, timeoutMs = 5000) {
  try {
    const url = `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${encodeURIComponent(type)}`;
    const res = await fetch(url, {
      headers: { Accept: 'application/dns-json' },
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data?.Answer) ? data.Answer : [];
  } catch {
    return [];
  }
}

async function checkEmailDns(hostname) {
  const result = { mxPresent: false, mxHosts: [], spfPresent: false, dmarcPresent: false };
  const [mxAnswers, txtAnswers, dmarcAnswers] = await Promise.all([
    queryDoh(hostname, 'MX'),
    queryDoh(hostname, 'TXT'),
    queryDoh(`_dmarc.${hostname}`, 'TXT'),
  ]);

  if (mxAnswers.length > 0) {
    result.mxPresent = true;
    result.mxHosts = mxAnswers
      .map((a) => String(a.data || '').trim().split(/\s+/).pop()?.replace(/\.$/, ''))
      .filter(Boolean)
      .slice(0, 5);
  }
  result.spfPresent = txtAnswers.some((a) => /v=spf1\b/i.test(String(a.data || '')));
  result.dmarcPresent = dmarcAnswers.some((a) => /v=DMARC1\b/i.test(String(a.data || '')));
  return result;
}

export function computeScoreAndIssues(data) {
  const issues = [];
  const addIssue = (severity, pillar, title, detail, fix, estimatedLift) => {
    issues.push({ severity, pillar, title, detail, fix, estimatedLift });
  };

  // Pillar 1: AI Crawler Access (25 pts)
  let aiAccessScore = 25;
  const searchBots = Object.values(data.aiCrawlers.crawlers).filter((c) => c.role === 'search');
  const blockedSearchBots = searchBots.filter((c) => !c.allowed).map((c) => c.agent);
  const blockedTrainingBots = Object.values(data.aiCrawlers.crawlers)
    .filter((c) => c.role === 'training' && !c.allowed)
    .map((c) => c.agent);

  if (!data.robots.found) {
    aiAccessScore -= 5;
    addIssue('medium', 'ai_crawler_access', 'Missing /robots.txt', 'No robots.txt found at root; AI search crawlers have no explicit crawl policy or sitemap pointer.', 'Create /robots.txt explicitly allowing OAI-SearchBot, PerplexityBot, and ClaudeBot while pointing to /sitemap.xml.', 5);
  }
  if (blockedSearchBots.length > 0) {
    const penalty = Math.min(20, blockedSearchBots.length * 5);
    aiAccessScore -= penalty;
    addIssue('critical', 'ai_crawler_access', `Blocking ${blockedSearchBots.length} AI Search Bot(s)`, `Blocked: ${blockedSearchBots.join(', ')}. Blocking search/citation bots removes your brand from ChatGPT Search, Perplexity, and Claude answers.`, 'Explicitly Allow OAI-SearchBot, ChatGPT-User, PerplexityBot, and ClaudeBot in /robots.txt.', penalty);
  }

  // Pillar 2: llms.txt & Agent Readability (20 pts)
  let llmsScore = 0;
  if (data.llmsTxt.found && data.llmsTxt.length >= 80) {
    llmsScore += 12;
  } else if (data.llmsTxt.found) {
    llmsScore += 5;
    addIssue('medium', 'llms_readability', '/llms.txt is too sparse', `Found /llms.txt (${data.llmsTxt.length} bytes), but it lacks structured links and product summary.`, 'Expand /llms.txt using the standard markdown spec (H1 title, blockquote summary, H2 sections with canonical links).', 7);
  } else {
    addIssue('high', 'llms_readability', 'Missing /llms.txt', 'No /llms.txt file found. LLM coding agents, ChatGPT, and RAG pipelines look for /llms.txt to ingest accurate product & pricing facts.', 'Publish a curated /llms.txt at site root describing your product, pricing, docs, and key pages.', 12);
  }

  if (!data.seoMeta.isLikelyHydrationShell && data.seoMeta.visibleTextChars >= 300) {
    llmsScore += 8;
  } else {
    addIssue('high', 'llms_readability', 'Thin or JS-only HTML body (Hydration Shell Risk)', `Initial HTML contains only ${data.seoMeta.visibleTextChars} visible characters across ${data.seoMeta.scriptTagCount} scripts. Non-JS AI fetchers see almost nothing.`, 'Enable SSR/SSG pre-rendering for landing & docs pages or expose clean static markdown via /llms.txt.', 8);
  }

  // Pillar 3: Structured Data & GEO/SEO Metadata (25 pts)
  let seoScore = 0;
  if (data.seoMeta.title && data.seoMeta.title.length >= 10) seoScore += 4;
  else addIssue('high', 'seo_schema', 'Missing or weak <title> tag', 'Title tag is missing or shorter than 10 characters.', 'Add a descriptive 45–65 character <title> targeting primary category + brand.', 4);

  if (data.seoMeta.description && data.seoMeta.description.length >= 40) seoScore += 4;
  else addIssue('medium', 'seo_schema', 'Missing or short meta description', 'Meta description is missing or under 40 chars.', 'Write a 120–155 char meta description summarizing problem solved + target buyer.', 4);

  if (data.seoMeta.canonical) seoScore += 3;
  else addIssue('low', 'seo_schema', 'Missing <link rel="canonical">', 'No canonical tag found, risking duplicate URL indexing across query params.', 'Add <link rel="canonical" href="..."> on all indexable pages.', 3);

  if (data.seoMeta.ogTitle && data.seoMeta.ogDescription && data.seoMeta.ogImage) seoScore += 4;
  else addIssue('medium', 'seo_schema', 'Incomplete OpenGraph social tags', `Missing: ${[!data.seoMeta.ogTitle && 'og:title', !data.seoMeta.ogDescription && 'og:description', !data.seoMeta.ogImage && 'og:image'].filter(Boolean).join(', ')}.`, 'Add complete og:title, og:description, og:image, and twitter:card tags for social/Slack/Discord unfurls.', 4);

  if (data.seoMeta.h1Count === 1) seoScore += 2;
  else addIssue('low', 'seo_schema', data.seoMeta.h1Count === 0 ? 'Missing <h1> heading' : `Multiple <h1> tags (${data.seoMeta.h1Count})`, 'Clean semantic hierarchy uses exactly one <h1> per page for AI & search summarization.', 'Use one clear <h1> matching primary search intent.', 2);

  if (data.seoMeta.jsonLdCount > 0) seoScore += 5;
  else addIssue('high', 'seo_schema', 'No JSON-LD structured schema found', 'Missing schema.org JSON-LD (Organization, WebSite, SoftwareApplication, FAQPage) weakens entity recognition in AI answers.', 'Embed valid <script type="application/ld+json"> Organization + SoftwareApplication/Product schema in <head>.', 5);

  if (data.sitemap.found) seoScore += 3;
  else addIssue('medium', 'seo_schema', 'Missing /sitemap.xml', 'No accessible sitemap.xml detected at root or in robots.txt.', 'Generate and serve /sitemap.xml and reference it in /robots.txt.', 3);

  // Pillar 4: Security Headers & Email Deliverability (15 pts)
  let secScore = 0;
  if (data.isHttps) secScore += 3;
  else addIssue('critical', 'security_email', 'Site not served over HTTPS', 'Final URL does not use HTTPS.', 'Enforce HTTPS redirects with valid TLS certificate.', 3);

  if (data.securityHeaders.hsts) secScore += 2;
  else addIssue('medium', 'security_email', 'Missing Strict-Transport-Security (HSTS)', 'HSTS header is missing.', 'Add Strict-Transport-Security: max-age=31536000; includeSubDomains', 2);

  if (data.securityHeaders.csp) secScore += 2;
  else addIssue('medium', 'security_email', 'Missing Content-Security-Policy (CSP)', 'CSP header is absent, increasing XSS blast radius.', 'Add a baseline Content-Security-Policy header.', 2);

  if (data.securityHeaders.xContentTypeOptions) secScore += 2;
  else addIssue('low', 'security_email', 'Missing X-Content-Type-Options: nosniff', 'MIME sniffing protection header missing.', 'Set X-Content-Type-Options: nosniff.', 2);

  if (data.securityHeaders.xFrameOptions || (data.securityHeaders.csp && /frame-ancestors/i.test(data.securityHeaders.csp))) secScore += 1;
  else addIssue('low', 'security_email', 'Missing clickjacking defense (X-Frame-Options / frame-ancestors)', 'Page may be frameable in third-party iframes.', 'Set X-Frame-Options: SAMEORIGIN or CSP frame-ancestors.', 1);

  if (data.emailAuth.spfPresent) secScore += 2;
  else addIssue('medium', 'security_email', 'Missing DNS SPF record', 'No v=spf1 TXT record found on apex domain; outbound emails risk spam filtering.', 'Publish a DNS TXT SPF record authorizing your mail provider.', 2);

  if (data.emailAuth.dmarcPresent) secScore += 3;
  else addIssue('medium', 'security_email', 'Missing DNS DMARC record (_dmarc)', 'No _dmarc TXT record found; domain is vulnerable to spoofing and lower inbox placement.', 'Add _dmarc TXT record (starting with v=DMARC1; p=quarantine;).', 3);

  // Pillar 5: Tech Stack & Platform Risk + Speed (15 pts)
  let perfRiskScore = 15;
  if (!data.mainOk) {
    perfRiskScore -= 10;
    addIssue('critical', 'reliability_risk', `HTTP ${data.status || 'Error'} on primary URL`, `Primary fetch failed or returned non-2xx status (${data.error || data.status}).`, 'Fix origin server response so crawlers and users receive HTTP 200.', 10);
  } else if (data.timingMs > 2500) {
    perfRiskScore -= 5;
    addIssue('medium', 'reliability_risk', `Slow initial HTML TTFB (${data.timingMs}ms)`, 'HTML response exceeded 2,500ms, which can cause AI fetch timeouts.', 'Enable edge caching / CDN for public marketing & docs pages.', 5);
  } else if (data.timingMs > 1000) {
    perfRiskScore -= 2;
  }

  for (const alert of data.riskAlerts) {
    perfRiskScore = Math.max(0, perfRiskScore - 5);
    addIssue('critical', 'reliability_risk', alert.title, alert.message, 'Begin payment processor migration plan immediately (Polar.sh / Stripe Managed Payments / Paddle).', 5);
  }

  const clamp = (n, max) => Math.max(0, Math.min(max, Math.round(n)));
  const pillarScores = {
    aiCrawlerAccess: clamp(aiAccessScore, 25),
    llmsReadability: clamp(llmsScore, 20),
    seoSchema: clamp(seoScore, 25),
    securityEmail: clamp(secScore, 15),
    reliabilityRisk: clamp(perfRiskScore, 15),
  };
  const overallScore =
    pillarScores.aiCrawlerAccess +
    pillarScores.llmsReadability +
    pillarScores.seoSchema +
    pillarScores.securityEmail +
    pillarScores.reliabilityRisk;

  const grade =
    overallScore >= 90 ? 'A' :
    overallScore >= 80 ? 'B' :
    overallScore >= 70 ? 'C' :
    overallScore >= 60 ? 'D' : 'F';

  const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
  issues.sort((a, b) => (severityOrder[a.severity] ?? 9) - (severityOrder[b.severity] ?? 9));

  return {
    overallScore,
    grade,
    pillarScores,
    blockedSearchBots,
    blockedTrainingBots,
    issues,
  };
}

export async function auditSite(rawUrl, options = {}) {
  const timeoutMs = options.timeoutMs || 10000;
  const targetUrl = normalizeUrl(rawUrl);
  const mainRes = await safeFetch(targetUrl, { timeoutMs });

  const finalParsed = new URL(mainRes.finalUrl || targetUrl);
  const origin = `${finalParsed.protocol}//${finalParsed.host}`;
  const apexHost = finalParsed.hostname.replace(/^www\./i, '');

  const [robotsRes, llmsRes, llmsFullRes, emailAuth] = await Promise.all([
    safeFetch(`${origin}/robots.txt`, { timeoutMs }),
    safeFetch(`${origin}/llms.txt`, { timeoutMs }),
    safeFetch(`${origin}/llms-full.txt`, { timeoutMs }),
    options.skipDns ? Promise.resolve({ mxPresent: false, mxHosts: [], spfPresent: false, dmarcPresent: false }) : checkEmailDns(apexHost),
  ]);

  const robotsParsed = robotsRes.ok && !/<html/i.test(robotsRes.text.slice(0, 200))
    ? parseRobotsTxt(robotsRes.text)
    : parseRobotsTxt('');

  const sitemapCandidate = robotsParsed.sitemaps[0] || `${origin}/sitemap.xml`;
  const sitemapRes = await safeFetch(sitemapCandidate, { timeoutMs });
  const sitemapFound = sitemapRes.ok && (/<urlset|<sitemapindex/i.test(sitemapRes.text.slice(0, 800)) || /xml/i.test(sitemapRes.headers['content-type'] || ''));

  const seoMeta = extractHtmlMetadata(mainRes.text);
  const { detected: techStack, riskAlerts } = detectTechStack(mainRes.text, mainRes.headers);

  const securityHeaders = {
    hsts: mainRes.headers['strict-transport-security'] || null,
    csp: mainRes.headers['content-security-policy'] || null,
    xContentTypeOptions: mainRes.headers['x-content-type-options'] || null,
    xFrameOptions: mainRes.headers['x-frame-options'] || null,
    referrerPolicy: mainRes.headers['referrer-policy'] || null,
  };

  const llmsIsText = llmsRes.ok && !/<!doctype html|<html/i.test(llmsRes.text.slice(0, 200));
  const llmsFullIsText = llmsFullRes.ok && !/<!doctype html|<html/i.test(llmsFullRes.text.slice(0, 200));

  const rawData = {
    inputUrl: rawUrl,
    finalUrl: mainRes.finalUrl,
    origin,
    hostname: apexHost,
    mainOk: mainRes.ok,
    status: mainRes.status,
    error: mainRes.error,
    timingMs: mainRes.timingMs,
    isHttps: finalParsed.protocol === 'https:',
    robots: {
      found: robotsRes.ok && !/<html/i.test(robotsRes.text.slice(0, 200)),
      url: `${origin}/robots.txt`,
      sitemapsDeclared: robotsParsed.sitemaps,
    },
    aiCrawlers: robotsParsed,
    llmsTxt: {
      found: llmsIsText,
      url: `${origin}/llms.txt`,
      length: llmsIsText ? llmsRes.text.trim().length : 0,
      hasFullVersion: llmsFullIsText,
      preview: llmsIsText ? llmsRes.text.trim().slice(0, 300) : null,
    },
    sitemap: {
      found: sitemapFound,
      url: sitemapCandidate,
    },
    seoMeta,
    techStack,
    riskAlerts,
    securityHeaders,
    emailAuth,
    auditedAt: new Date().toISOString(),
  };

  const scored = computeScoreAndIssues(rawData);
  return {
    ...rawData,
    ...scored,
  };
}
