/* Mount the retained product interface inside the shared site shell. */
(() => {
  let generation = 0, reactRoot, observers = [], product;
  const sections = new Set(['overview', 'versions', 'ownership', 'decision-hub', 'decision-details', 'charging', 'features', 'gallery', 'warranty', 'faqs']);
  let modules;
  function load() {
    return modules ||= Promise.all([
      import('./car-data.mjs'),
      import('./id3-product/assets/index-Cur0LnY2.js'),
      import('./car-view.mjs'),
      import('./id3-product/enhance.js')
    ]).catch(error => { modules = null; throw error; });
  }
  window.uniID3Scroll = function (section) {
    if (!sections.has(section) || !product?.isConnected) return;
    window.dispatchEvent(new CustomEvent('unicars:id3-section', { detail: section }));
    const target = product.querySelector('#' + (['versions', 'ownership'].includes(section) ? 'decision-hub' : section));
    if (!target) return;
    // The header slides away on the way down and returns on the way up, so leave room for what will be there on arrival.
    const heights = ['.prototype-bar', '.header'].map(selector => document.querySelector(selector)?.offsetHeight || 0);
    const distance = target.getBoundingClientRect().top - heights[0] - 78;
    window.scrollTo({ top: window.scrollY + (distance > 0 ? distance : distance - heights[1]), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  };
  window.unmountUniID3 = function () {
    generation++;
    reactRoot?.unmount(); reactRoot = null;
    observers.forEach(observer => observer.disconnect()); observers = [];
    product = null;
    window.uniID3Selection = null;
    document.body.classList.remove('has-id3-product');
  };
  window.renderCarPage = function (route, quote) {
    document.body.classList.add('has-id3-product');
    document.querySelector('.header')?.classList.remove('is-scrolled', 'is-on-dark');
    const request = generation;
    queueMicrotask(async () => {
      const root = document.getElementById('id3ProductRoot');
      if (!root) return;
      try {
        const [core, runtime, page] = await load();
        const car = await core.getCar(route);
        if (!car) {
          root.innerHTML='<div class="id3-load-state"><h1>This vehicle is no longer listed.</h1><a href="'+(/ehub-/.test(route)?'#available':'#cars')+'">Browse vehicles</a></div>';
          return;
        }
        if (request !== generation || !root.isConnected) return;
        product = root;
        const headers = ['.prototype-bar', '.header'].map(selector => document.querySelector(selector)).filter(Boolean);
        const resize = () => root.style.setProperty('--id3-shell-height', headers.reduce((height, element) => height + (element.matches('.header.is-hidden') ? 0 : (parseFloat(getComputedStyle(element).getPropertyValue('--nav-h')) || element.getBoundingClientRect().height)), 0) + 'px');
        const sizeObserver = new ResizeObserver(resize), stateObserver = new MutationObserver(resize);
        headers.forEach(header => { sizeObserver.observe(header); stateObserver.observe(header, { attributes: true, attributeFilter: ['class'] }); });
        observers.push(sizeObserver, stateObserver); resize();
        root.addEventListener('click', event => {
          const anchor = event.target.closest('a');
          if (!anchor || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          if (anchor.getAttribute('href')?.startsWith('#') && sections.has(anchor.hash.slice(1))) {
            event.preventDefault(); window.uniID3Scroll(anchor.hash.slice(1));
          }
        });
        const React = runtime.r();
        reactRoot = runtime.productReactDOM.createRoot(root);
        let selected = car.selected
        function notify(v,kind){
          if(!root.isConnected)return
          selected=v
          if(kind==='select'){
            if(!car.offer)history.replaceState(history.state,'','#range-'+car.id+'?version='+encodeURIComponent(v.id))
            return
          }
          const label=[car.brand,car.model,v.trim,car.offer&&car.reference!=='Not stated'?car.reference:''].filter(Boolean).join(' · ')
          if(kind==='testdrive')window.startUniTestDrive(car.offer?'ehub-car-'+car.id:'smart-vehicle-'+v.id,{page:location.href,notes:'I’m interested in '+label+'.'})
          else quote(label)
        }
        root.cpTest=()=>notify(selected,'testdrive')
        reactRoot.render(React.createElement(page.createPage(car,notify)));
      } catch (error) {console.error(error);
        if (request === generation && root.isConnected) root.innerHTML = '<div class="id3-load-state"><h1>The vehicle page couldn’t load.</h1><p>Please refresh, or explore the model range.</p><a class="button secondary" href="#cars">Explore vehicles</a></div>';
      }
    });
    return '<div id="id3ProductRoot" class="id3-product"><div class="id3-load-state" role="status">Loading vehicle details…</div></div>';
  };
})();
