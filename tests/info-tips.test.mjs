import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import vm from 'node:vm';

function load(){
 const window={};
 const document={readyState:'complete',documentElement:{},addEventListener(){},querySelectorAll:()=>[]};
 const context={window,document,MutationObserver:class{observe(){}},requestAnimationFrame(){},innerWidth:1440,innerHeight:900};
 vm.createContext(context);
 vm.runInContext(readFileSync('dist/info-tips.js','utf8'),context);
 return window.uniInfoTips;
}

test('Info tips load on every page',()=>{
 const html=readFileSync('dist/index.html','utf8');
 assert.match(html,/<link rel="stylesheet" href="info-tips\.css">/);
 assert.match(html,/<script src="info-tips\.js"><\/script>/);
});

test('Only fine print collapses; booking and form notes stay visible',()=>{
 const {NOTES}=load();
 for(const s of ['.sp-price-note','.evo-note','.cg-picker-note','.vl-source-note','.pl-source-note'])assert.ok(NOTES[s],s);
 for(const s of ['.td-page-note','.td-story-note','.eh-enquiry-note','.uf-data-note','.cp-check-note','.vl-card-note'])assert.equal(NOTES[s],undefined,s);
 for(const label of Object.values(NOTES))assert.ok(label.length>3&&label.length<26,label);
});

test('Popover is accessible and keeps the note text',()=>{
 const js=readFileSync('dist/info-tips.js','utf8');
 assert.match(js,/aria-expanded="false" aria-controls=/);
 assert.match(js,/role="note" hidden>\$\{el\.innerHTML\}/);
 assert.match(js,/e\.key !== 'Escape'/);
 assert.match(readFileSync('dist/info-tips.css','utf8'),/prefers-reduced-motion:reduce/);
});

test('Visitors never see notes about where content came from or when it was checked',()=>{
 const pages=readdirSync('dist').filter(f=>/\.(js|mjs|html)$/.test(f)).map(f=>'dist/'+f).concat('dist/charging-map/app.js','dist/charging-map.html');
 const banned=/checked (?:against|on \d|\d{1,2} \w+ 20\d\d)|as published by Unicars|Sources: |Source (?:checked|date|PDF)|published snapshot|artwork sourced|needs? operator verification/i;
 for(const file of pages){
  const visible=readFileSync(file,'utf8').replace(/^\s*\/\/.*$/gm,'').replace(/\/\*[\s\S]*?\*\//g,'');
  assert.equal(visible.match(banned)?.[0],undefined,file);
 }
});
