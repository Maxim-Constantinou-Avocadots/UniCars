import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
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
 for(const s of ['.sp-source','.evo-note','.cg-picker-note','.vl-source-note','.pl-source-note'])assert.ok(NOTES[s],s);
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
