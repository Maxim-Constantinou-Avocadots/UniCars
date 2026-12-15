import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import * as core from '../dist/finance-core.mjs';
import { contextPrefills, fieldMarkup } from '../dist/wix-forms-ui.mjs';
import { createFormStore } from '../dist/js/wix/form-store.js';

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

test('The pop-up starts with the visitor’s plan, one value per Wix field, and invents nothing',()=>{
  const page='https://example.com/#finance',plan=core.plan({price:life.price,deposit:5500,years:5});
  const c=core.financeContext({car:golf,version:life,result:plan,rate:5.5},page);
  assert.deepEqual(c,{page,applicant:'Myself',planned:true,vehicle:'Volkswagen Golf 1.5 eTSI DSG 116 PS Life',deposit:5500,years:'5 years',plan:'Listed price €27,500 · Interest rate entered: 5.5%'});
  assert.equal(core.financeContext({car:golf,version:life,result:plan,rate:null},page).plan,'Listed price €27,500');
  assert.deepEqual(core.financeContext(null,page),{page,applicant:'Myself'});
  assert.equal(core.vehicleName({title:'Škoda Kamiq',brand:'Škoda',model:'Kamiq'},{title:'Selection'}),'Škoda Kamiq Selection');
});

test('Planner values fill the Wix finance form, and the visitor only answers what is left',()=>{
  const definition=JSON.parse(fs.readFileSync('dist/data/wix-forms.json')).finance,form=JSON.parse(fs.readFileSync('tests/fixtures/wix-form-schemas.json')).finance;
  const t=role=>Object.keys(definition.hints).find(k=>definition.hints[k].role===role);
  assert.deepEqual(Object.keys(definition.hints).sort(),form.fields.map(f=>f.target).sort(),'every Wix field has a role');
  const years=form.fields.find(f=>f.target===t('years')).choices.map(c=>c.value);
  for(const y of core.YEARS)assert.ok(years.includes(`${y} years`));
  const context=core.financeContext({car:golf,version:life,result:core.plan({price:life.price,deposit:0,years:7}),rate:null},'https://example.com/#finance');
  const values=contextPrefills(form,definition,context,[]);
  assert.equal(values[t('deposit')],0);assert.equal(values[t('years')],'7 years');assert.equal(values[t('vehicle')],context.vehicle);assert.equal(values[t('applicant')],'Myself');
  const ui=planned=>({id:'x',root:{dataset:{wixForm:'finance'}},definition,models:[],search:{},month:{},context:{planned}});
  const car=form.fields.find(f=>f.target===t('vehicle')),details=form.fields.find(f=>f.target===t('plan'));
  assert.match(fieldMarkup(car,{form,values},ui(true)),/type="hidden"/);assert.match(fieldMarkup(car,{form,values:{}},ui(undefined)),/type="text"/);
  assert.match(fieldMarkup(details,{form,values},ui(true)),/type="hidden"/);
  const s=createFormStore({formId:definition.formId,initialForm:structuredClone(form)});
  s.setValues({...s.getState().values,...values});assert.equal(s.validate(),false);
  assert.deepEqual(Object.keys(s.getState().errors).sort(),[t('name'),t('email'),t('consent')].sort(),'only name, email and consent are still needed');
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
  assert.match(script,/data-wix-form="finance"/);assert.ok(!app.includes('Explore your finance options'));
  assert.match(index,/finance\.css/);assert.ok(index.indexOf('src="finance.js"')<index.indexOf('src="app.js"'));
  assert.match(script,/import\('\.\/car-data\.mjs'\)/);
});
