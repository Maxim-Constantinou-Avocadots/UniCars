export const priceListBrands = [
  ['Volkswagen', 'volkswagen'], ['Audi', 'audi'], ['Škoda', 'skoda'], ['CUPRA', 'cupra'], ['SEAT', 'seat']
];
export const defaultPriceListFilters = {brand:'all', query:'', category:'all', budget:0, sort:'range'};
export const escapePriceList = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const normalise = value => String(value).normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '');

export function filterPriceLists(models, input = {}) {
  const state = {...defaultPriceListFilters, ...input}, query = normalise(state.query);
  return models.filter(model =>
    (state.brand === 'all' || model.brand === state.brand) &&
    (state.category === 'all' || model.category === state.category) &&
    (!state.budget || (model.price !== null && model.price <= Number(state.budget))) &&
    (!query || normalise(`${model.brand} ${model.model} ${model.sourceTitle}`).includes(query))
  ).sort((a,b) => state.sort === 'price-low' ? (a.price ?? Infinity) - (b.price ?? Infinity) || a.order - b.order :
    state.sort === 'price-high' ? (b.price ?? -Infinity) - (a.price ?? -Infinity) || a.order - b.order :
    state.sort === 'name' ? `${a.brand} ${a.model}`.localeCompare(`${b.brand} ${b.model}`) : a.order - b.order);
}

// The CMS decides which models are listed and their price and PDF. The stored list adds the issue
// date and file size, but only while the CMS still points at that same PDF. After a new PDF is
// picked, the date comes from the car's Price note, for example "December 2026 Unicars prices…".
const noteDate = note => String(note || '').match(/\b(January|February|March|April|May|June|July|August|September|October|November|December) 20\d\d\b/)?.[0] || '';
export function livePriceLists(stored, cars) {
  const asset = path => globalThis.window?.uniAsset?.(path) || path;
  return cars.map((car, index) => {
    const known = stored.find(model => model.id === car.id) || {};
    const same = known.document && asset(known.document) === car.document;
    return {
      ...known, id:car.id, brand:car.brand, model:car.model, body:car.body, price:car.price,
      category:/^(van|mpv|pick-up)$/i.test(car.body) ? 'vans' : 'cars', sourceTitle:car.title,
      image:car.images[0].src, document:car.document, order:index,
      issued:same ? known.issued : noteDate(car.priceNote), documentBytes:same ? known.documentBytes : null,
      dateNeedsConfirmation:!!(same && known.dateNeedsConfirmation)
    };
  });
}
