// Movement for the promotion landing page. Nothing here is needed to read or use the page:
// with reduced motion switched on, promo-page.mjs calls none of it.
export const OUT = 'cubic-bezier(.16,1,.3,1)', IN = 'cubic-bezier(.5,0,.8,.3)';
const clamp = n => Math.min(1, Math.max(0, n));

// Large headlines rise out of their own line, one line after the other.
export const words = html => html.split(/ +/).map(word => `<span class="lp-w"><span>${word}</span></span>`).join(' ');
export const hold = (...items) => items.forEach(x => x?.classList.add('is-held'));
export function rise(heading, delay = 0) {
  if (!heading) return;
  let line = -1, top = -Infinity;
  for (const word of heading.querySelectorAll('.lp-w')) {
    if (word.offsetTop > top + 4) { line++; top = word.offsetTop; }
    word.firstChild.animate([{transform: 'translateY(125%) rotate(3deg)'}, {transform: 'none'}], {duration: 1050, delay: delay + line * 110, easing: OUT, fill: 'backwards'});
  }
  heading.classList.remove('is-held');
}
export function appear(items, {delay = 0, gap = 70, x = 0, y = 16, duration = 750} = {}) {
  [...items].filter(Boolean).forEach((item, i) => {
    item.animate([{opacity: 0, transform: `translate(${x}px,${y}px)`}, {opacity: 1, transform: 'none'}], {duration, delay: delay + i * gap, easing: OUT, fill: 'backwards'});
    item.classList.remove('is-held');
  });
}
// Runs once, when enough of the element is on screen.
export function whenSeen(element, run, share = .35) {
  if (!element) return;
  const watch = new IntersectionObserver(seen => { if (seen.some(x => x.isIntersecting)) { watch.disconnect(); run(); } }, {threshold: share});
  watch.observe(element);
}

// Ties movement to the scroll position. Each item gives a share from 0 to 1 and draws it;
// the drawing eases towards the scroll, so wheel steps never show.
export function follow(root, items) {
  let frame = 0, last = 0;
  items = items.filter(x => x.on).map(x => ({...x, now: null}));
  const step = time => {
    frame = 0;
    if (!root.isConnected) return stop();
    const ease = 1 - Math.exp(-Math.min(64, time - last || 16) / 90), goals = items.map(x => clamp(x.at(x.on.getBoundingClientRect(), innerHeight)));
    last = time;
    let moving = false;
    items.forEach((x, i) => {
      const next = x.now === null || Math.abs(goals[i] - x.now) < .0006 ? goals[i] : x.now + (goals[i] - x.now) * ease;
      if (next !== goals[i]) moving = true;
      if (next !== x.now) x.draw(x.now = next);
    });
    if (moving) frame = requestAnimationFrame(step);
  };
  const ask = () => { if (!frame) { last = performance.now() - 16; frame = requestAnimationFrame(step); } };
  const stop = () => { removeEventListener('scroll', ask); removeEventListener('resize', ask); };
  addEventListener('scroll', ask, {passive: true}); addEventListener('resize', ask);
  ask();
}
export const entering = (box, height) => (height - box.top) / height;
export const passing = (box, height) => (height - box.top) / (height + box.height);

// The price behind the car turns digit by digit, like a counter.
export const digits = text => [...text].map(x => `<span class="lp-w"><span>${x}</span></span>`).join('');
export function turn(holder, text, still) {
  const slots = [...holder.children];
  if (still || slots.length !== text.length) return void (holder.innerHTML = digits(text));
  let order = 0;
  [...text].forEach((next, i) => {
    const slot = slots[i], old = slot.lastElementChild;
    if (old.textContent === next) return;
    const up = next > old.textContent ? 1 : -1, delay = order++ * 55, fresh = document.createElement('span');
    [...slot.children].slice(0, -1).forEach(x => x.remove());
    fresh.textContent = next; old.classList.add('is-old'); slot.append(fresh);
    old.animate([{transform: 'none'}, {transform: `translateY(${-150 * up}%)`}], {duration: 700, delay, easing: OUT, fill: 'both'}).onfinish = () => old.remove();
    fresh.animate([{transform: `translateY(${150 * up}%)`}, {transform: 'none'}], {duration: 700, delay, easing: OUT, fill: 'backwards'});
  });
}

// The car on show leaves and the next one drives in. The old photo stays until the new one is ready.
let latest = 0;
export async function swapCar(bay, markup, still) {
  const turnNo = ++latest, box = document.createElement('div');
  box.innerHTML = markup;
  const next = box.firstElementChild;
  if (!next) return;
  next.loading = 'eager'; next.sizes = bay.querySelector('img')?.sizes || next.sizes;
  await Promise.race([next.decode().catch(() => {}), new Promise(done => setTimeout(done, 1500))]);
  if (turnNo !== latest || !bay.isConnected) return;
  const old = [...bay.children];
  bay.append(next);
  if (still) return old.forEach(x => x.remove());
  old.forEach(x => { x.animate([{transform: 'none', opacity: 1}, {transform: 'translateX(-14%)', opacity: 0}], {duration: 320, easing: IN, fill: 'forwards'}).onfinish = () => x.remove(); });
  next.animate([{transform: 'translateX(20%)', opacity: 0}, {opacity: 1, offset: .35}, {transform: 'none', opacity: 1}], {duration: 950, delay: 180, easing: OUT, fill: 'backwards'});
}

// Questions open and close at their real height.
export function unfold(list) {
  list?.addEventListener('click', event => {
    const summary = event.target.closest('summary');
    if (!summary) return;
    event.preventDefault();
    const item = summary.parentElement, from = item.offsetHeight, opening = !item.open || item.classList.contains('is-closing');
    item.getAnimations().forEach(x => x.cancel());
    item.open = true;
    item.classList.toggle('is-closing', !opening);
    const to = opening ? item.offsetHeight : summary.offsetHeight + 1;
    const move = item.animate([{height: from + 'px'}, {height: to + 'px'}], {duration: opening ? 480 : 320, easing: OUT});
    move.onfinish = () => { if (!opening) { item.open = false; item.classList.remove('is-closing'); } };
  });
}

// The photo strip can be pulled with the mouse and glides on after letting go. Touch already does this.
export function drag(strip) {
  if (!strip) return;
  let x = 0, speed = 0, time = 0, held = false, glide = 0;
  strip.addEventListener('dragstart', event => event.preventDefault());
  strip.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse' || event.button) return;
    cancelAnimationFrame(glide); held = true; x = event.clientX; speed = 0; time = event.timeStamp;
    strip.setPointerCapture(event.pointerId); strip.classList.add('is-pulled');
  });
  strip.addEventListener('pointermove', event => {
    if (!held) return;
    const by = event.clientX - x, span = Math.max(1, event.timeStamp - time);
    strip.scrollLeft -= by; speed = speed * .6 + by / span * .4; x = event.clientX; time = event.timeStamp;
  });
  const drop = event => {
    if (!held) return;
    held = false; speed = event.timeStamp - time > 90 ? 0 : Math.max(-2.4, Math.min(2.4, speed));
    let before = performance.now();
    const run = now => {
      const span = Math.min(40, now - before); before = now;
      strip.scrollLeft -= speed * span; speed *= Math.exp(-span / 260);
      if (Math.abs(speed) > .03 && !held) glide = requestAnimationFrame(run); else if (!held) strip.classList.remove('is-pulled');
    };
    glide = requestAnimationFrame(run);
  };
  strip.addEventListener('pointerup', drop); strip.addEventListener('pointercancel', drop);
}

// The form grows out of the button that was pressed, and goes back the same way.
const small = () => innerWidth <= 760;
function away(dialog, from) {
  if (small()) return {transform: 'translateY(100%)', opacity: 1};
  const box = dialog.getBoundingClientRect(), a = from?.isConnected && from.getBoundingClientRect();
  const x = a ? (a.left + a.width / 2 - box.left - box.width / 2) * .22 : 0, y = a ? (a.top + a.height / 2 - box.top - box.height / 2) * .22 : 24;
  return {transform: `translate(${x}px,${y}px) scale(.9)`, opacity: 0};
}
export function openDialog(dialog, from) {
  dialog.animate([away(dialog, from), {opacity: 1, offset: .45}, {transform: 'none', opacity: 1}], {duration: 620, easing: OUT});
  dialog.querySelector('.lp-side-photo img')?.animate([{transform: 'scale(1.2)'}, {transform: 'none'}], {duration: 1500, easing: OUT});
}
export async function closeDialog(dialog, from) {
  if (dialog.classList.contains('is-closing')) return;
  dialog.classList.add('is-closing');
  await dialog.animate([{transform: 'none', opacity: 1}, away(dialog, from)], {duration: 240, easing: IN, fill: 'forwards'}).finished.catch(() => {});
  dialog.close();
  dialog.getAnimations().forEach(x => x.cancel());
  dialog.classList.remove('is-closing');
}
