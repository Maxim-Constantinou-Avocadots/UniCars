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
