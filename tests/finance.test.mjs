import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import * as core from '../dist/finance-core.mjs';

const golf={id:'volkswagen-golf',title:'Volkswagen Golf',brand:'Volkswagen',model:'Golf'};
const life={title:'Golf 1.5 eTSI DSG 116 PS Life',price:27500};

test('Payments follow the standard instalment formula and add up',()=>{
  const p=core.plan({price:27500,deposit:5500,years:5,rate:6});
  assert.equal(p.amount,22000);assert.equal(p.months,60);
  assert.ok(Math.abs(p.monthly-425.32)<.01,String(p.monthly));
  let balance=p.amount;for(let i=0;i<p.months;i++)balance=balance*(1+.06/12)-p.monthly;
  assert.ok(Math.abs(balance)<1e-6,'balance is cleared by the last payment');
  assert.ok(Math.abs(p.total-(p.price+p.interest))<1e-6,'price plus interest equals the total');
  const free=core.plan({price:24000,deposit:0,years:4,rate:0});
  assert.equal(free.monthly,500);assert.equal(free.interest,0);
});

test('No monthly figure is shown without a rate from the visitor',()=>{
  for(const rate of [null,NaN,undefined,-1]){const p=core.plan({price:27500,deposit:5500,years:5,rate});assert.equal(p.monthly,null);assert.equal(p.total,null);assert.equal(p.amount,22000);}
  assert.equal(core.plan({price:20000,deposit:50000,years:5,rate:5}).amount,0);
  assert.equal(core.plan({price:20000,deposit:20000,years:5,rate:5}).monthly,null);
});

test('Typed values accept Cypriot and English number formats',()=>{
  for(const [v,n] of [['5,5',5.5],['5.5 %',5.5],['0',0],['',null],['30',30]])assert.equal(core.parseRate(v),n);
  for(const v of ['abc','-2','31','5.5.5'])assert.ok(Number.isNaN(core.parseRate(v)),v);
  for(const [v,n] of [['8,000',8000],['8.000',8000],['€8 000',8000],['5,50',550],['5500.50',5500],['5,500.5',5500],['',0]])assert.equal(core.parseEuro(v),n,v);
  assert.equal(core.clampDeposit(-5,20000),0);assert.equal(core.clampDeposit(25000,20000),20000);
});

test('The enquiry names the car once and passes on the visitor’s plan without inventing one',()=>{
  const page='https://example.com/#finance',r=core.financeRequest({car:golf,version:life,result:core.plan({price:life.price,deposit:5500,years:5})},page);
  assert.equal(r.vehicle,'Volkswagen Golf 1.5 eTSI DSG 116 PS Life');assert.equal(r.page,page);
  assert.match(r.message,/€27,500/);assert.match(r.message,/€5,500 and 5 years/);assert.match(r.message,/€22,000 to finance/);
  const general=core.financeRequest(null,page);assert.ok(!general.vehicle);assert.ok(!/€|\d/.test(general.message));
  assert.equal(core.vehicleName({title:'Škoda Kamiq',brand:'Škoda',model:'Kamiq'},{title:'Selection'}),'Škoda Kamiq Selection');
});

test('The page states only published finance facts and never quotes a rate or a bank',()=>{
  const script=fs.readFileSync('dist/finance.js','utf8');
  const window={addEventListener(){},dispatchEvent(){}};
  vm.runInNewContext(script,{window,document:{addEventListener(){},getElementById:()=>null},queueMicrotask(){}});
  const html=window.renderUniFinance();
  assert.match(html,/Volkswagen, Audi, SEAT, CUPRA and Škoda/);assert.match(html,/subject to the bank’s approval/);assert.match(html,/not a finance offer/);
  const text=html.replace(/<svg.*?<\/svg>/gs,'').replace(/<[^>]+>/g,' ');
  assert.ok(!/\d+([.,]\d+)?\s?%/.test(text),'no percentage in the static copy');
  assert.ok(!/€\s?\d/.test(text),'no price in the static copy');
  assert.ok(!/Bank of Cyprus|Alpha Bank|Volkswagen Bank/i.test(text));assert.ok(!html.includes('undefined'));
});

test('The finance route is wired and its prices come from the CMS',()=>{
  const app=fs.readFileSync('dist/app.js','utf8'),index=fs.readFileSync('dist/index.html','utf8'),script=fs.readFileSync('dist/finance.js','utf8');
  assert.match(app,/else if\(id==='finance'\)\{html=window\.renderUniFinance\(\);\}/);
  assert.match(app,/addEventListener\('unicars:finance-enquiry'/);assert.ok(!app.includes('Explore your finance options'));
  assert.match(index,/finance\.css/);assert.ok(index.indexOf('src="finance.js"')<index.indexOf('src="app.js"'));
  assert.match(script,/import\('\.\/car-data\.mjs'\)/);
});
