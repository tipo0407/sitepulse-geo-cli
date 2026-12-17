export const TECH_SIGNATURES = [
  // Frameworks & Site Builders
  { name: 'Next.js', category: 'Framework', html: [/_next\/static/i, /__NEXT_DATA__/i], headers: [['x-powered-by', /next\.js/i]] },
  { name: 'Nuxt', category: 'Framework', html: [/_nuxt\//i, /window\.__NUXT__/i] },
  { name: 'Astro', category: 'Framework', html: [/astro-island/i, /<meta[^>]+name=["']generator["'][^>]+astro/i] },
  { name: 'Remix', category: 'Framework', html: [/__remixContext/i] },
  { name: 'SvelteKit', category: 'Framework', html: [/__sveltekit_/i, /_app\/immutable\//i] },
  { name: 'Gatsby', category: 'Framework', html: [/___gatsby/i, /<meta[^>]+name=["']generator["'][^>]+gatsby/i] },
  { name: 'React', category: 'Frontend', html: [/data-reactroot/i, /react-dom/i] },
  { name: 'Vue.js', category: 'Frontend', html: [/data-v-[a-f0-9]{6}/i, /vue\.runtime/i] },
  { name: 'Tailwind CSS', category: 'CSS', html: [/cdn\.tailwindcss\.com/i, /tailwind(?:\.min)?\.css/i, /--tw-ring-/] },
  { name: 'Webflow', category: 'CMS / Builder', html: [/website-files\.com/i, /data-wf-domain/i, /<meta[^>]+content=["']Webflow["']/i] },
  { name: 'Framer', category: 'CMS / Builder', html: [/framerusercontent\.com/i, /<meta[^>]+name=["']generator["'][^>]+framer/i] },
  { name: 'WordPress', category: 'CMS / Builder', html: [/\/wp-content\//i, /\/wp-includes\//i, /<meta[^>]+name=["']generator["'][^>]+wordpress/i] },
  { name: 'Ghost', category: 'CMS / Builder', html: [/<meta[^>]+name=["']generator["'][^>]+ghost/i, /ghost\/content\/images/i] },
  { name: 'Shopify', category: 'Ecommerce', html: [/cdn\.shopify\.com/i, /Shopify\.theme/i], headers: [['x-shopify-stage', /.+/i]] },
  { name: 'WooCommerce', category: 'Ecommerce', html: [/\/wp-content\/plugins\/woocommerce/i, /woocommerce-no-js/i, /wc-ajax=/i] },
  { name: 'Bubble', category: 'No-Code', html: [/bubble\.io/i, /_bubble_/i] },
  { name: 'Squarespace', category: 'CMS / Builder', html: [/static1\.squarespace\.com/i] },
  { name: 'Wix', category: 'CMS / Builder', html: [/static\.wixstatic\.com/i] },

  // Hosting & CDN
  { name: 'Cloudflare', category: 'CDN / Hosting', headers: [['server', /cloudflare/i], ['cf-ray', /.+/i]], html: [/challenges\.cloudflare\.com/i] },
  { name: 'Vercel', category: 'CDN / Hosting', headers: [['server', /vercel/i], ['x-vercel-id', /.+/i]] },
  { name: 'Netlify', category: 'CDN / Hosting', headers: [['server', /netlify/i], ['x-nf-request-id', /.+/i]] },
  { name: 'AWS CloudFront', category: 'CDN / Hosting', headers: [['via', /cloudfront/i], ['x-amz-cf-id', /.+/i]] },
  { name: 'Fastly', category: 'CDN / Hosting', headers: [['x-served-by', /cache-/i], ['via', /varnish/i]] },
  { name: 'GitHub Pages', category: 'CDN / Hosting', headers: [['server', /github\.com/i], ['x-github-request-id', /.+/i]] },
  { name: 'Render', category: 'CDN / Hosting', headers: [['x-render-origin-server', /.+/i]] },
  { name: 'Railway', category: 'CDN / Hosting', headers: [['server', /railway/i]] },
  { name: 'Fly.io', category: 'CDN / Hosting', headers: [['fly-request-id', /.+/i], ['server', /fly\//i]] },

  // Analytics & Observability
  { name: 'Google Analytics 4', category: 'Analytics', html: [/gtag\(['"]config['"],\s*['"]G-/i, /googletagmanager\.com\/gtag\/js/i] },
  { name: 'Google Tag Manager', category: 'Analytics', html: [/googletagmanager\.com\/gtm\.js/i] },
  { name: 'PostHog', category: 'Analytics', html: [/app\.posthog\.com/i, /us\.i\.posthog\.com/i, /eu\.i\.posthog\.com/i, /posthog\.init/i] },
  { name: 'Plausible', category: 'Analytics', html: [/plausible\.io\/js\//i] },
  { name: 'Fathom', category: 'Analytics', html: [/cdn\.usefathom\.com/i] },
  { name: 'Mixpanel', category: 'Analytics', html: [/cdn\.mxpnl\.com/i, /mixpanel\.init/i] },
  { name: 'Segment', category: 'Analytics', html: [/cdn\.segment\.com\/analytics\.js/i] },
  { name: 'Amplitude', category: 'Analytics', html: [/cdn\.amplitude\.com/i] },
  { name: 'Hotjar', category: 'Analytics', html: [/static\.hotjar\.com/i] },
  { name: 'Microsoft Clarity', category: 'Analytics', html: [/clarity\.ms\/tag\//i] },
  { name: 'Sentry', category: 'Observability', html: [/browser\.sentry-cdn\.com/i, /ingest\.sentry\.io/i, /__SENTRY__/i] },
  { name: 'Datadog RUM', category: 'Observability', html: [/datadoghq-browser-agent/i] },

  // Payments & Merchant of Record
  { name: 'Stripe', category: 'Payments', html: [/js\.stripe\.com/i, /checkout\.stripe\.com/i, /buy\.stripe\.com/i] },
  { name: 'Polar.sh', category: 'Payments / MoR', html: [/checkout\.polar\.sh/i, /api\.polar\.sh/i, /buy\.polar\.sh/i] },
  { name: 'Paddle', category: 'Payments / MoR', html: [/cdn\.paddle\.com/i, /checkout\.paddle\.com/i] },
  { name: 'Gumroad', category: 'Payments / MoR', html: [/gumroad\.com\/js\/gumroad\.js/i, /gum\.co\//i] },
  {
    name: 'Lemon Squeezy',
    category: 'Payments / MoR',
    html: [/app\.lemonsqueezy\.com/i, /assets\.lemonsqueezy\.com/i, /lemonsqueezy\.com\/js\/lemon\.js/i, /\.lemonsqueezy\.com\/buy\//i],
    sunsetRisk: {
      severity: 'critical',
      deadline: '2027-03-31',
      title: 'Lemon Squeezy Sunset Dependency Detected',
      message: 'Lemon Squeezy announced permanent shutdown of payment processing on March 31, 2027 (recommended migration start: mid-January 2027). Plan migration to Polar.sh, Stripe Managed Payments, or Paddle.',
    },
  },
  { name: 'Braintree', category: 'Payments', html: [/js\.braintreegateway\.com/i] },

  // Support, CRM & Auth
  { name: 'Intercom', category: 'Support / CRM', html: [/widget\.intercom\.io/i, /intercomSettings/i] },
  { name: 'Crisp', category: 'Support / CRM', html: [/client\.crisp\.chat/i] },
  { name: 'HubSpot', category: 'Support / CRM', html: [/js\.hs-scripts\.com/i, /js\.hsforms\.net/i] },
  { name: 'Zendesk', category: 'Support / CRM', html: [/static\.zdassets\.com/i] },
  { name: 'Cal.com', category: 'Scheduling', html: [/app\.cal\.com/i, /cal\.com\/embed/i] },
  { name: 'Calendly', category: 'Scheduling', html: [/assets\.calendly\.com/i] },
  { name: 'Clerk', category: 'Auth', html: [/clerk\.browser\.js/i, /\.clerk\.accounts\.dev/i] },
  { name: 'Auth0', category: 'Auth', html: [/cdn\.auth0\.com/i] },
  { name: 'Supabase', category: 'Backend / Auth', html: [/\.supabase\.co/i] },
  { name: 'Firebase', category: 'Backend / Auth', html: [/firebaseapp\.com/i, /gstatic\.com\/firebasejs/i] },
  { name: 'Turnstile', category: 'Security', html: [/challenges\.cloudflare\.com\/turnstile/i] },
  { name: 'reCAPTCHA', category: 'Security', html: [/google\.com\/recaptcha/i] },
];

export function detectTechStack(html = '', headers = {}) {
  const lowerHeaders = {};
  for (const [k, v] of Object.entries(headers || {})) {
    lowerHeaders[k.toLowerCase()] = String(v);
  }

  const detected = [];
  const riskAlerts = [];

  for (const sig of TECH_SIGNATURES) {
    let matched = false;
    if (sig.html) {
      for (const rx of sig.html) {
        if (rx.test(html)) {
          matched = true;
          break;
        }
      }
    }
    if (!matched && sig.headers) {
      for (const [hdr, rx] of sig.headers) {
        const val = lowerHeaders[hdr.toLowerCase()];
        if (val && rx.test(val)) {
          matched = true;
          break;
        }
      }
    }
    if (matched) {
      detected.push({ name: sig.name, category: sig.category });
      if (sig.sunsetRisk) {
        riskAlerts.push({ technology: sig.name, ...sig.sunsetRisk });
      }
    }
  }

  return { detected, riskAlerts };
}
