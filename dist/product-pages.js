/* Which product page a car opens is decided by its CMS collection:
     Car Pages  (+ Car Versions)  → Product Page A   #range-… , #smart-vehicle-…
     e-Hub Cars                   → Product Page B   #ehub-car-…
   Both are mounted by id3-product.js; Product Page B's layout is ehub-page.mjs. */
(() => {
  window.isEhubRoute = route => /^(ehub-car-|smart-vehicle-ehub-)/.test(route);
  window.renderProductPageA = (route, quote) => window.renderCarPage(route, quote);
  window.renderProductPageB = (route, quote) => window.renderCarPage(route, quote);
  window.renderProductPage = (route, quote) =>
    window.isEhubRoute(route) ? window.renderProductPageB(route, quote) : window.renderProductPageA(route, quote);
})();

/* Gallery photos can be real scenes or cars cut out on white. Scenes fill their frame and
   cut-outs are shown whole, whatever the mix an editor adds. The top photo follows the
   car's Image Fit field instead. */
(() => {
  const MEDIA = 'https://static.wixstatic.com/media/';
  const known = new Map();
  // All four corners are white or clear. One may hold the red "Audi Approved :plus" badge.
  window.isCutout = pixels => {
    const marked = [...pixels].filter(([r, g, b, a = 255]) => a >= 20 && Math.min(r, g, b) < 240);
    return pixels.length >= 4 && (!marked.length || (marked.length === 1 && marked[0][0] - Math.max(marked[0][1], marked[0][2]) > 30));
  };
  const corners = async src => {
    const response = await fetch(MEDIA + src.slice(MEDIA.length).split('/')[0] + '/v1/fit/w_60,h_60/photo.png');
    if (!response.ok) throw Error(response.status);
    const image = await createImageBitmap(await response.blob());
    const canvas = document.createElement('canvas');
    canvas.width = image.width; canvas.height = image.height;
    const context = canvas.getContext('2d');
    context.drawImage(image, 0, 0);
    const x = image.width - 2, y = image.height - 2;
    return [[1, 1], [x, 1], [1, y], [x, y]].map(point => [...context.getImageData(...point, 1, 1).data]);
  };
  window.photoIsCutout = async src => {
    if (!src.startsWith(MEDIA)) return null;
    if (!known.has(src)) known.set(src, corners(src).then(window.isCutout).catch(() => null));
    return known.get(src);
  };
  globalThis.document?.addEventListener?.('load', async event => {
    const photo = event.target, src = photo.currentSrc || photo.src || '';
    if (photo.tagName !== 'IMG' || !src.startsWith(MEDIA) || !photo.closest('#id3ProductRoot') || photo.closest('#overview,[role=dialog]')) return;
    const cutout = await window.photoIsCutout(src);
    if (cutout === null || (photo.currentSrc || photo.src) !== src) return;
    Object.assign(photo.style, cutout
      ? { objectFit: 'contain', background: '#fff' }
      : { objectFit: 'cover', padding: '0', mixBlendMode: 'normal' });
  }, true);
})();
