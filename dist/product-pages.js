/* Which product page a car opens is decided by its CMS collection:
     Car Pages  (+ Car Versions)  → Product Page A   #range-… , #smart-vehicle-…
     e-Hub Cars                   → Product Page B   #ehub-car-…
   Product Page B has not been designed yet. Until it is, e-Hub cars borrow the Page A layout.
   To launch it, replace the body of renderProductPageB; nothing else needs to change. */
(() => {
  window.isEhubRoute = route => /^(ehub-car-|smart-vehicle-ehub-)/.test(route);
  window.renderProductPageA = (route, quote) => window.renderCarPage(route, quote);
  window.renderProductPageB = (route, quote) => window.renderCarPage(route, quote);
  window.renderProductPage = (route, quote) =>
    window.isEhubRoute(route) ? window.renderProductPageB(route, quote) : window.renderProductPageA(route, quote);
})();
