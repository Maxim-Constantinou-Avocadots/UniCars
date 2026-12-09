import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {rangeCategories,scopeModels,scopedFilters,filterModels,defaultFilters} from '../dist/vehicle-library-core.mjs';

const {models}=JSON.parse(readFileSync('dist/data/vehicle-library.json','utf8'));
const names=list=>list.map(m=>`${m.brand} ${m.model}`);
const run=(key,state={})=>filterModels(scopeModels(models,rangeCategories[key]),scopedFilters({...defaultFilters,...state},rangeCategories[key]));

test('Electric cars lists only models with an electric version',()=>{
 const found=run('electric');
 assert.ok(found.length>=20);
 assert.ok(names(found).includes('Volkswagen ID.4'));
 assert.ok(!names(found).includes('Volkswagen Golf'));
 for(const m of found)assert.equal(m.matchingVersion.powertrain,'electric',m.model);
});

test('Hybrid cars are priced from their hybrid versions',()=>{
 const golf=run('hybrid').find(m=>m.model==='Golf');
 assert.ok(golf);
 assert.match(golf.matchingVersion.powertrain,/hybrid/);
 assert.ok(!names(run('hybrid')).includes('Volkswagen ID.4'));
});

test('SUVs and commercial vehicles follow body type',()=>{
 for(const m of run('suv'))assert.equal(m.body,'SUV');
 const commercial=names(run('commercial'));
 for(const model of ['Volkswagen Crafter','Volkswagen Amarok','Volkswagen Caddy Cargo'])assert.ok(commercial.includes(model),model);
 assert.ok(!commercial.includes('Volkswagen Golf'));
});

test('Visitors can narrow within a category but never leave it',()=>{
 const plugIn=run('hybrid',{engines:['plug_in_hybrid']});
 assert.ok(plugIn.length&&plugIn.length<run('hybrid').length);
 assert.deepEqual(names(run('electric',{engines:['diesel']})),names(run('electric')));
});

test('Every Explore the range menu link routes to a model list',()=>{
 const app=readFileSync('dist/app.js','utf8');
 for(const route of ['electric','hybrid','suv','commercial','virtual-showroom'])assert.match(app,new RegExp(`${route.includes('-')?`'${route}'`:route}:\\{eyebrow:`));
 assert.match(app,/else if\(rangePages\[id\]\)\{html=window\.renderUniPrices/);
 assert.doesNotMatch(app,/proposed virtual-showroom journey/);
});
