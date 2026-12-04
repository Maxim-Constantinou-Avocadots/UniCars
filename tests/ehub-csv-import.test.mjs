import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {filterEhub} from '../dist/ehub-core.mjs';

const read = name => JSON.parse(fs.readFileSync(`dist/data/${name}`));
const stock = read('ehub.json'), search = read('vehicles.json'), report = read('ehub-import.json');
const source = execFileSync('python3', ['-c', `import csv,json; print(json.dumps(list(csv.DictReader(open('data-imports/ehub-catalogue.csv',encoding='utf-8-sig')))))`], {encoding:'utf8'});
const rows = JSON.parse(source), products = rows.filter(r => r.Title);

test('CSV import includes every supplied car exactly once, with ordered gallery images and exact prices', () => {
  assert.equal(products.length, 54);
  assert.equal(rows.length, 97);
  assert.deepEqual(stock.models.map(m => m.id), products.map(r => r.Handle));
  assert.equal(new Set(stock.models.map(m => m.id)).size, products.length);
  for (const row of products) {
    const m = stock.models.find(m => m.id === row.Handle);
    assert.equal(m.title, row.Title);
    assert.equal(m.price, Number(row['Variant Price']));
    assert.equal(m.comparePrice, row['Variant Compare At Price'] ? Number(row['Variant Compare At Price']) : null);
    assert.equal(m.sku, row['Variant SKU'] || null);
    assert.equal(m.sourceProduct.body_html.trim(), row['Body (HTML)'].trim());
    const photos = rows.filter(r => r.Handle === row.Handle && r['Image Src']).sort((a,b) => Number(a['Image Position']) - Number(b['Image Position']));
    assert.deepEqual(m.images.map(im => im.source), photos.map(r => r['Image Src']));
    for (const image of m.images) assert.ok(fs.existsSync(`dist/${image.src}`));
    const v = search.vehicles.find(v => v.listingId === m.id);
    assert.ok(v);
    assert.equal(v.price, m.price);
    assert.deepEqual(v.csvAttributes, m.csvAttributes);
    assert.deepEqual(v.images.map(im => im.src), m.images.map(im => im.src));
  }
});

test('CSV attributes preserve condition and drive metadata without converting untracked zero inventory to sold out', () => {
  assert.equal(filterEhub(stock.models, {}).length, products.length);
  assert.equal(stock.models.filter(m => m.csvAttributes.driveType).length, 27);
  assert.equal(stock.models.filter(m => m.csvAttributes.itemCondition === 'test-drive-car').length, 23);
  assert.equal(stock.models.filter(m => m.csvAttributes.itemCondition === 'demo').length, 4);
  assert.equal(stock.models.filter(m => !m.sku).length, 1);
  for (const row of products) {
    assert.equal(row['Variant Inventory Qty'], '0');
    assert.equal(row['Variant Inventory Tracker'], '');
  }
});

test('Import evidence is reproducible and is separate from the historical website verification date', () => {
  assert.equal(report.sha256, crypto.createHash('sha256').update(fs.readFileSync(report.sourceFile)).digest('hex'));
  assert.equal(report.cars, 54);
  assert.equal(report.images, 97);
  assert.equal(stock.imported, '2026-12-04');
  assert.equal(stock.checked, '2026-11-20');
  assert.equal(search.ehubListingCount, report.cars);
  assert.match(fs.readFileSync('dist/ehub.js', 'utf8'), /Included in supplied catalogue · confirmation required/);
});
