(() => {
  // Info tips: long fine-print notes (sources, estimates, price qualifications) collapse into a small
  // "i" button that opens a popover. The note's full text and links stay in the page; nothing is removed.
  // Booking, enquiry and form notes are deliberately not listed here: they stay visible before submitting.
  const NOTES = {
    '.sp-source': 'Sources',
    '.bw-source-note': 'Sources',
    '.cp-source-note': 'Sources',
    '.uc-contact-source': 'Sources',
    '.loc-source': 'Sources',
    '.evo-note': 'About these estimates',
    '.cg-picker-note': 'About these estimates',
    '.cg-caveat': 'About charging times',
    '.brands-price-note': 'About prices',
    '.vl-source-note': 'About prices',
    '.pl-source-note': 'About prices',
    '.eh-collection-note': 'About prices',
    '.campaign-note': 'About this section',
    '.inline-note': 'About this page',
    '.smart-demo-note': 'About this demo'
  };
  const SELECTOR = Object.keys(NOTES).map(s => `${s}:not([data-info-tip])`).join(',');
  const icon = '<span class="info-tip-i" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6v.1"/></svg></span>';
  let uid = 0;

  function convert(el) {
    const label = NOTES[Object.keys(NOTES).find(s => el.matches(s))] || 'More information';
    const id = `infoTip${++uid}`;
    el.dataset.infoTip = '';
    el.classList.add('info-tip');
    el.innerHTML = `<button type="button" class="info-tip-btn" aria-expanded="false" aria-controls="${id}">${icon}<span>${label}</span></button><span class="info-tip-pop" id="${id}" role="note" hidden>${el.innerHTML}</span>`;
  }

  let queued = false;
  function scan() {
    queued = false;
    document.querySelectorAll(SELECTOR).forEach(convert);
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(scan); } }

  function close(btn, focus) {
    const pop = btn && document.getElementById(btn.getAttribute('aria-controls'));
    if (!pop || pop.hidden) return;
    pop.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
    if (focus) btn.focus({ preventScroll: true });
  }
  function closeAll(except) {
    document.querySelectorAll('.info-tip-btn[aria-expanded="true"]').forEach(b => { if (b !== except) close(b); });
  }
  function open(btn) {
    const pop = document.getElementById(btn.getAttribute('aria-controls'));
    if (!pop) return;
    closeAll(btn);
    pop.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    // Keep the popover inside the viewport: anchor it right when it would overflow.
    pop.classList.remove('is-right', 'is-up');
    const r = pop.getBoundingClientRect();
    if (r.right > innerWidth - 12) pop.classList.add('is-right');
    if (r.bottom > innerHeight - 12 && btn.getBoundingClientRect().top > r.height + 24) pop.classList.add('is-up');
  }

  document.addEventListener('click', e => {
    const btn = e.target.closest('.info-tip-btn');
    if (btn) { btn.getAttribute('aria-expanded') === 'true' ? close(btn) : open(btn); return; }
    if (!e.target.closest('.info-tip-pop')) closeAll();
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const btn = document.querySelector('.info-tip-btn[aria-expanded="true"]');
    if (btn) { e.preventDefault(); e.stopImmediatePropagation(); close(btn, true); }
  }, true);
  document.addEventListener('focusout', e => {
    const tip = e.target.closest?.('.info-tip');
    if (tip && !tip.contains(e.relatedTarget)) close(tip.querySelector('.info-tip-btn'));
  });

  new MutationObserver(queue).observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan); else scan();
  window.uniInfoTips = { NOTES, scan };
})();
