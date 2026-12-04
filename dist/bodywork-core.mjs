export function bodyworkRequest(data, concernId, page) {
  const concern=data.concerns.find(item=>item.id===concernId);
  return {
    message:`Body & Paint repair assessment. ${concern ? 'I need help with '+concern.request+'.' : 'I’d like advice about damage to my vehicle.'} Please advise on an assessment, the work required and a quote.`,
    page
  };
}

export function bodyworkDirections(workshop) {
  return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(`Unicars Body and Paint, ${workshop.address}, ${workshop.locality}, Cyprus`);
}

export function escapeBodywork(value) {
  return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
