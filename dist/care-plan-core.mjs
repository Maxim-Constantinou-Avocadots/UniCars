export function carePlanById(plans, id) {
  return plans.find(plan => plan.id === id) || plans[0];
}

export function carePlanRequest(plan, page) {
  return {
    message: plan ? `I’d like to request a service appointment and ask about the Unicars Care Plan ${plan.title.toLowerCase()}. Please confirm the appropriate package for my vehicle.` : 'I’d like to request a service appointment and ask about Unicars Care Plan. Please confirm the appropriate package for my vehicle.',
    page
  };
}

export function nextCarePlanId(plans, selected, key) {
  const index=Math.max(0,plans.findIndex(plan => plan.id === selected));
  if(key==='Home')return plans[0].id;
  if(key==='End')return plans.at(-1).id;
  if(key==='ArrowRight')return plans[(index+1)%plans.length].id;
  if(key==='ArrowLeft')return plans[(index+plans.length-1)%plans.length].id;
  return selected;
}

export function escapeCarePlan(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
