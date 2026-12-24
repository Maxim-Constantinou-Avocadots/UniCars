import {wixRequest} from './js/wix/client.js';
import {promotions} from './promo-core.mjs';

let pending;
export function loadPromotions() {
  return pending ||= wixRequest('/wix-data/v2/items/query', {body: {
    dataCollectionId: 'Promotions', query: {filter: {published: true}, sort: [{fieldName: '_id', order: 'ASC'}], paging: {limit: 100}}
  }}).then(({dataItems}) => promotions(dataItems.map(x => x.data))).catch(error => { pending = null; throw error; });
}
