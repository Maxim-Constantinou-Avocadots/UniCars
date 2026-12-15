// Finance planner maths (#finance). Unicars doesn't publish rates, deposits or terms, so nothing here
// assumes one: the visitor enters the rate their bank quotes, and without it no monthly figure is shown.
export const YEARS = [2, 3, 4, 5, 6, 7];
export const DEFAULT_YEARS = 5;
export const MAX_RATE = 30;

// "5,5", "5.5 %" and "5.5" all mean 5.5. Empty is null (not given); anything unusable is NaN.
export function parseRate(value) {
  const text = String(value ?? '').replace(/[%\s]/g, '').replace(',', '.');
  if (!text) return null;
  if (!/^(\d+\.?\d*|\.\d+)$/.test(text)) return NaN;
  const rate = Number(text);
  return rate <= MAX_RATE ? rate : NaN;
}

// Whole euros; "8,000", "8.000" and "€8 000" are all eight thousand. Cents are dropped only after a complete
// number, so deleting a digit from "5,500" reads as 550 and not as 5.
export function parseEuro(value) {
  const digits = String(value ?? '').replace(/^(\D*(?:\d{4,}|\d{1,3}(?:,\d{3})+))[.,]\d{1,2}$/, '$1').replace(/\D/g, '');
  return digits ? Number(digits) : 0;
}

export const clampDeposit = (deposit, price) => Math.min(Math.max(0, Math.round(deposit) || 0), Math.round(price));
// A starting point for the slider only, shown as an example the visitor changes.
export const exampleDeposit = price => Math.round(price * .2 / 100) * 100;

// Equal monthly payments on a reducing balance, the standard instalment formula.
export function plan({ price, deposit = 0, years = DEFAULT_YEARS, rate = null }) {
  const paid = clampDeposit(deposit, price);
  const amount = Math.round(price) - paid;
  const months = years * 12;
  const result = { price: Math.round(price), deposit: paid, amount, months, years, rate: null, monthly: null, interest: null, total: null };
  if (!amount || rate === null || !Number.isFinite(rate) || rate < 0) return result;
  const r = rate / 1200;
  const monthly = r ? amount * r / (1 - (1 + r) ** -months) : amount / months;
  return { ...result, rate, monthly, interest: monthly * months - amount, total: paid + monthly * months };
}

export const euro = n => '€' + Math.round(n).toLocaleString('en-IE');

// CMS version names usually repeat the model ("Golf GTE DSG 272 PS"), so it isn't said twice.
export function vehicleName(car, version) {
  const words = String(car.model).toLowerCase().split(/\s+/);
  const repeats = version.title.toLowerCase().split(/\s+/).some(w => words.includes(w));
  return repeats ? `${car.brand} ${version.title}` : `${car.title} ${version.title}`;
}

// What the Unicars team receives. The planner's figures go in only if the visitor used it.
export function financeRequest(selection, page) {
  if (!selection) return { message: 'I’d like to ask about finance for a new car. Please tell me which programmes are available.', page };
  const { car, version, result } = selection;
  const vehicle = vehicleName(car, version);
  const figures = result.amount
    ? `I’m planning a deposit of ${euro(result.deposit)} and ${result.years} years to repay, which leaves about ${euro(result.amount)} to finance.`
    : 'I haven’t decided how much to finance yet.';
  return { vehicle, page, message: `I’d like to ask about finance for the ${vehicle}, listed at ${euro(result.price)}. ${figures} Please tell me which programmes are available.` };
}
