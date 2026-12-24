/* Loads the Promotions collection once, connects the homepage banner and offers to their landing pages,
   and hands #promo-… routes to promo-page.mjs. */
(() => {
  const baseTitle = document.title;
  let page;
  window.uniPromotions = import('./promo-data.mjs').then(m => m.loadPromotions());
  window.uniPromotions.then(list => window.uniConnectPromotions?.(list)).catch(() => {});
  window.renderUniPromo = id => {
    const slug = id.slice(6).split('?')[0];
    (page ||= import('./promo-page.mjs')).then(m => m.mountPromo(document.getElementById('promoRoot'), slug)).catch(() => {
      page = null;
      const root = document.getElementById('promoRoot');
      if (root) root.innerHTML = '<div class="lp-wrap lp-state"><h1>This page didn’t load.</h1><p>Please refresh, or call us on <a href="tel:+35722204222">22 204 222</a>.</p></div>';
    });
    return '<div class="lp" id="promoRoot"><p class="lp-wrap lp-wait" role="status">Loading…</p></div>';
  };
  window.addEventListener('hashchange', () => { if (!location.hash.startsWith('#promo-')) document.title = baseTitle; });
})();
