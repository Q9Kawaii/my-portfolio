import { MAIN_LINKS, PRODUCT_LINKS, SITE_URL } from "@/lib/footer-links";

/**
 * Embeddable footer. Other yashdingar.in apps add one line:
 *   <script src="https://www.yashdingar.in/footer.js" defer></script>
 * and get the same footer as the main site, because it is built from lib/footer-links.ts.
 * It renders inside a shadow root, so the host page's CSS can't change it, except for its colours:
 * set --yd-footer-bg, --yd-footer-text, --yd-footer-muted and --yd-footer-line.
 */
const abs = (href: string) => (href.startsWith("http") ? href : `${SITE_URL}${href}`);

export function GET() {
  const data = {
    year: "%YEAR%",
    main: MAIN_LINKS.map((l) => ({ label: l.label, href: abs(l.href) })),
    products: PRODUCT_LINKS.map((l) => ({ label: l.label, href: abs(l.href) })),
    stats: `${SITE_URL}/api/links/stats`,
    home: SITE_URL,
  };

  const js = `(() => {
  if (document.getElementById("yd-footer")) return;
  var d = ${JSON.stringify(data)};
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); };
  var link = function (l) { return '<a href="' + esc(l.href) + '">' + esc(l.label) + "</a>"; };
  var host = document.createElement("div");
  host.id = "yd-footer";
  var root = host.attachShadow({ mode: "open" });
  root.innerHTML =
    '<style>' +
    ':host{display:block;clear:both}' +
    'footer{--bg:#f3eee3;--text:#111;--muted:#6b665c;--line:#d9d2c3;background:var(--yd-footer-bg,var(--bg));color:var(--yd-footer-muted,var(--muted));border-top:1px solid var(--yd-footer-line,var(--line));font:0.68rem/1.4 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;text-transform:uppercase;letter-spacing:.12em}' +
    '@media (prefers-color-scheme:dark){footer{--bg:#1b1b1d;--text:#eee;--muted:#9a9a9a;--line:#333}}' +
    '.w{max-width:1200px;margin:0 auto;padding:0 20px}' +
    '.row{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;padding-top:32px;padding-bottom:12px}' +
    '.links{display:flex;flex-wrap:wrap;gap:8px;margin-left:-8px}' +
    'a{color:inherit;text-decoration:none;padding:10px 8px;display:inline-block}a:hover{color:var(--yd-footer-text,var(--text))}' +
    'h2{display:inline-block;margin:0;font:inherit;font-weight:600;color:var(--yd-footer-text,var(--text));border-bottom:1px solid var(--yd-footer-text,var(--text));padding-bottom:2px}' +
    'ul{list-style:none;margin:4px 0 0 -8px;padding:0;display:flex;flex-direction:column}li a{padding:8px}' +
    '.stats{padding-top:8px;padding-bottom:32px;display:flex;flex-wrap:wrap;gap:12px}.stats b{color:var(--yd-footer-text,var(--text));font-weight:600}' +
    '</style><footer><div class="w"><div class="row"><p style="margin:0">© ' + new Date().getFullYear() + ' Yash Dingar / End of file</p>' +
    '<div class="links">' + d.main.map(link).join("") + '<a href="#top">Back to top ↑</a></div></div>' +
    '<nav aria-label="Products"><h2>Products</h2><ul>' + d.products.map(function (l) { return "<li>" + link(l) + "</li>"; }).join("") + '</ul></nav>' +
    // Visit counts hidden for now. To bring them back, uncomment this line and the fetch below, and remove the line after this one.
    // '<div class="stats" id="s"></div></div></footer>';
    '</div></footer>';
  document.body.appendChild(host);
  // var sc = /^\\/(news|design|notes|testperipherals)(\\/|$)/.exec(location.pathname); fetch(d.stats + "?scope=" + (sc ? sc[1] : "home")).then(function (r) { return r.ok ? r.json() : null; }).then(function (s) {
  //   if (!s) return;
  //   var n = function (v, l) { return "<span><b>" + v + "</b> " + l + "</span>"; };
  //   root.getElementById("s").innerHTML = n(s.live, "live") + n(s.week, "7 days") + n(s.month, "month") + n(s.year, "year") + n(s.unique, "unique");
  // }).catch(function () {});
})();
`.replace("%YEAR%", "");

  return new Response(js, {
    headers: {
      "Content-Type": "text/javascript; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=300, stale-while-revalidate=3600",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
