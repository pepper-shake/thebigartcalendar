import Script from "next/script";
import { CONSENT_KEY } from "@/lib/consent";

/**
 * Google Analytics (gtag.js) loader.
 *
 * Uses `next/script` with the `afterInteractive` strategy so the tag loads
 * after hydration without blocking content — keeping the SEO-first, fast
 * first paint intact. The measurement ID can be overridden via the
 * `NEXT_PUBLIC_GA_ID` env var; it falls back to the production property.
 *
 * Runs in Google Consent Mode: analytics cookies are denied by default and
 * only granted once the visitor accepts the banner (see Consent.tsx, which
 * sends the update; a stored choice is applied here on page load).
 *
 * Internal traffic: a browser that arrives from a local dev server
 * (referrer on localhost / 127.0.0.1), runs on localhost itself, or opens any
 * page with `?internal=1` is remembered in localStorage and its hits carry
 * `traffic_type: 'internal'`, which GA4's active "Internal Traffic" data
 * filter drops. `?internal=0` clears it. See docs/references/analytics.md.
 */
const INTERNAL_KEY = "bac-internal-traffic";
const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? "G-HVVFL89D97";

export default function GoogleAnalytics() {
  if (!GA_ID) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          var granted = false;
          try { granted = localStorage.getItem('${CONSENT_KEY}') === 'granted'; } catch (e) {}
          gtag('consent', 'default', {
            ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
            analytics_storage: granted ? 'granted' : 'denied',
          });
          var internal = false;
          try {
            var local = /^https?:\\/\\/(localhost|127\\.0\\.0\\.1)(:|\\/|$)/;
            var flag = new URLSearchParams(location.search).get('internal');
            if (flag === '0') localStorage.removeItem('${INTERNAL_KEY}');
            else if (flag === '1' || local.test(document.referrer) || local.test(location.origin))
              localStorage.setItem('${INTERNAL_KEY}', '1');
            internal = localStorage.getItem('${INTERNAL_KEY}') === '1';
          } catch (e) {}
          gtag('js', new Date());
          gtag('config', '${GA_ID}', internal ? { traffic_type: 'internal' } : {});
        `}
      </Script>
    </>
  );
}
