#!/usr/bin/env python3
"""Reconcile the supplied eHub CSV with the mapped, fully extracted catalogue.

Run from any directory. New handles, photos or changed description HTML stop the
import: extract their structured details and map original media before retrying.
No live stock is inferred from Shopify's untracked inventory quantity of zero.
"""
import csv
import hashlib
import json
from collections import Counter, OrderedDict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'data-imports/ehub-catalogue.csv'
DIST = ROOT / 'dist/data'
IMPORTED = '2026-12-04'


def read(name):
    return json.loads((DIST / name).read_text())


def write(name, value):
    (DIST / name).write_text(json.dumps(value, ensure_ascii=False, indent=2) + '\n')


def amount(value):
    number = float(value)
    return int(number) if number.is_integer() else number


def reconcile():
    rows = list(csv.DictReader(SOURCE.open(encoding='utf-8-sig', newline='')))
    groups = OrderedDict()
    for row in rows:
        if not row['Handle']:
            raise ValueError('Every CSV row must identify a vehicle handle')
        groups.setdefault(row['Handle'], []).append(row)
    catalogue = read('ehub.json')
    existing = {m['id']: m for m in catalogue['models']}
    models = []
    for handle, group in groups.items():
        primary = [r for r in group if r['Title']]
        if len(primary) != 1:
            raise ValueError(f'{handle}: expected exactly one product row')
        row = primary[0]
        if row['Status'] != 'active' or row['Published'].lower() != 'true':
            raise ValueError(f'{handle}: not an active, published listing')
        if handle not in existing:
            raise ValueError(f'{handle}: extract vehicle details and map original photos first')
        model = existing[handle]
        if row['Body (HTML)'].strip() != model['sourceProduct']['body_html'].strip():
            raise ValueError(f'{handle}: re-extract changed description before importing')
        images = sorted((r for r in group if r['Image Src']), key=lambda r: int(r['Image Position'] or 1))
        mapped = {im['source']: im for im in model['images']}
        if any(im['Image Src'] not in mapped for im in images):
            raise ValueError(f'{handle}: upload and map new original photos first')
        model['images'] = [dict(mapped[im['Image Src']], alt=im['Image Alt Text'] or mapped[im['Image Src']]['alt']) for im in images]
        model['title'] = row['Title']
        model['price'] = amount(row['Variant Price'])
        model['comparePrice'] = amount(row['Variant Compare At Price']) if row['Variant Compare At Price'] else None
        if model['price'] <= 0 or (model['comparePrice'] is not None and model['comparePrice'] < model['price']):
            raise ValueError(f'{handle}: invalid offer/reference price')
        model['saving'] = model['comparePrice'] - model['price'] if model['comparePrice'] else 0
        model['sku'] = row['Variant SKU'] or None
        model['reference'] = model['sku'] or 'Not stated'
        model['order'] = len(models)
        model['csvAttributes'] = {
            'vendor': row['Vendor'], 'type': row['Type'],
            'tags': [tag.strip() for tag in row['Tags'].split(',') if tag.strip()],
            'bodyColor': row['Body color (product.metafields.shopify.body-color)'],
            'driveType': row['Drive type (product.metafields.shopify.drive-type)'],
            'fuelSupply': row['Fuel supply (product.metafields.shopify.fuel-supply)'],
            'itemCondition': row['Item condition (product.metafields.shopify.item-condition)'],
            'transmissionType': row['Transmission type (product.metafields.shopify.transmission-type)'],
        }
        # Preserve the dated API evidence, separately from this client import.
        model['imported'] = IMPORTED
        models.append(model)
    report = {
        'source': 'Client-supplied eHub vehicle CSV', 'imported': IMPORTED,
        'sourceFile': 'data-imports/ehub-catalogue.csv',
        'sha256': hashlib.sha256(SOURCE.read_bytes()).hexdigest(),
        'csvRows': len(rows), 'cars': len(models),
        'images': sum(len(m['images']) for m in models),
        'brands': dict(Counter(m['brand'] for m in models)),
        'conditions': dict(Counter(m['condition'] for m in models)),
        'missingReferences': [m['id'] for m in models if not m['sku']],
        'availability': 'Requires confirmation; CSV inventory is untracked and does not establish live stock.',
    }
    catalogue['models'] = models
    catalogue['imported'] = IMPORTED
    catalogue['importSource'] = report['source']
    catalogue['inventoryNote'] = 'Catalogue reconciled with the client-supplied CSV on 4 December 2026. Prices, equipment and availability require confirmation.'
    search = read('vehicles.json')
    search_by_id = {v['listingId']: v for v in search['vehicles'] if v['kind'] == 'ehub_listing'}
    if set(search_by_id) != set(groups):
        raise ValueError('Reconcile Smart Search listing handles before importing')
    for m in models:
        v = search_by_id[m['id']]
        for key in ['price', 'comparePrice', 'saving', 'reference', 'color', 'condition', 'technical', 'equipment']:
            v[key] = m[key]
        v['image'] = m['images'][0]['src']
        v['images'] = [dict(src=im['src'], alt=im['alt'], fit='cover', caption=f"Indicative eHub listing image · {m['condition']}") for im in m['images']]
        v['csvAttributes'] = m['csvAttributes']
        v['imported'] = IMPORTED
    search['ehubImported'] = IMPORTED
    search['ehubListingCount'] = len(models)
    write('ehub.json', catalogue)
    write('vehicles.json', search)
    write('ehub-import.json', report)
    keys = list(dict.fromkeys(k for r in search['vehicles'] for k in r))
    with (DIST / 'vehicles.csv').open('w', newline='', encoding='utf-8-sig') as file:
        writer = csv.DictWriter(file, fieldnames=keys)
        writer.writeheader()
        for vehicle in search['vehicles']:
            writer.writerow({k: json.dumps(v, ensure_ascii=False) if isinstance(v, (dict, list)) else v for k, v in vehicle.items()})
    print(json.dumps(report, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    reconcile()
