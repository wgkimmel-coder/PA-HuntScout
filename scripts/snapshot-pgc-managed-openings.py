"""Capture publicly mapped PGC historical habitat polygons without generalizing coordinates."""
import concurrent.futures
from collections import Counter, defaultdict
import json
import math
from pathlib import Path
import urllib.parse
import urllib.request

SOURCE = 'https://pgcmaps.pa.gov/arcgis/rest/services/PGC/Kiosk2/MapServer/3'
MANAGED = ('WSG', 'CSM', 'G', 'WSF', 'CSP', 'L', 'R', 'S')
FIELDS = 'OBJECTID,SGL,HO_TYPE,CURRENT_,MOD_DATE,last_edited_date'
OUTPUT = Path(__file__).resolve().parent.parent / 'map-references-v1'


def fetch(**params):
    url = SOURCE + '/query?' + urllib.parse.urlencode(dict(params, f='json'))
    with urllib.request.urlopen(url, timeout=25) as response:
        data = json.load(response)
    if data.get('error') or data.get('exceededTransferLimit'):
        raise ValueError(data.get('error') or 'Incomplete PGC response')
    return data


def contains(ring, point):
    x, y = point
    inside = False
    for (ax, ay), (bx, by) in zip(ring, ring[1:]):
        if (ay > y) != (by > y) and x < ax + (bx - ax) * (y - ay) / (by - ay):
            inside = not inside
    return inside


def polygon_geometry(rings):
    polygons, holes = [], []
    for ring in rings:
        if len(ring) < 4 or ring[0] != ring[-1]:
            raise ValueError('Unclosed or incomplete PGC ring')
        if not all(-81 <= x <= -74 and 39 <= y <= 43 for x, y in ring):
            raise ValueError('Unexpected PGC coordinates')
        area = math.fsum((b[0] - a[0]) * (a[1] + b[1]) for a, b in zip(ring, ring[1:]))
        if not area:
            raise ValueError('Degenerate PGC ring')
        if area > 0:  # ArcGIS exterior rings are clockwise.
            polygons.append(([ring[::-1]],area))
        else:
            holes.append(ring)
    for hole in holes:
        parents = [(area, polygon) for polygon, area in polygons if contains(polygon[0], hole[0])]
        if not parents:
            raise ValueError('PGC hole without an exterior')
        min(parents, key=lambda item: item[0])[1].append(hole[::-1])
    parts = [polygon for polygon, _ in polygons]
    if not parts:
        raise ValueError('PGC polygon without an exterior')
    return {'type': 'Polygon', 'coordinates': parts[0]} if len(parts) == 1 else {
        'type': 'MultiPolygon', 'coordinates': parts}


def signature(rings):
    def canonical(ring):
        points = tuple(map(tuple, ring[:-1]))
        variants = []
        for order in (points, points[::-1]):
            start = order.index(min(order))
            variants.append(order[start:] + order[:start])
        return min(variants)
    return tuple(sorted(canonical(ring) for ring in rings))


def batch(ids):
    data = fetch(objectIds=','.join(map(str, ids)), outFields=FIELDS, returnGeometry='true', outSR=4326)
    if data['spatialReference']['wkid'] != 4326 or {
        feature['attributes']['OBJECTID'] for feature in data['features']
    } != set(ids):
        raise ValueError('PGC batch is incomplete or outside the requested projection')
    return data['features']


def envelope(rows):
    return [min(row[0] for row in rows), min(row[1] for row in rows),
            max(row[2] for row in rows), max(row[3] for row in rows)]


def write(path, data):
    path.write_text(json.dumps(data, separators=(',', ':')) + '\n')


def main():
    plots = set(fetch(where="HO_TYPE IN ('F','FH')", returnIdsOnly='true')['objectIds'])
    managed = fetch(where=f"CURRENT_='Y' AND HO_TYPE IN {MANAGED!r}", returnIdsOnly='true')['objectIds']
    local = set(fetch(where='SGL=229', returnIdsOnly='true')['objectIds'])
    if len(plots) != 101 or len(local) != 20 or not local <= set(managed):
        raise ValueError('PGC source inventory changed. Review the published scope before replacing it.')
    ids = sorted(plots.union(managed))
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as executor:
        records = [record for group in executor.map(batch, [ids[i:i+150] for i in range(0, len(ids), 150)])
                   for record in group]
    seen, cells, counts = set(), defaultdict(list), Counter()
    included = set()
    dates = []
    for record in sorted(records, key=lambda r: (r['attributes']['OBJECTID'] not in plots, r['attributes']['OBJECTID'])):
        p = record['attributes']
        oid = p['OBJECTID']
        rings = record['geometry']['rings']
        key = signature(rings)
        if key in seen:
            continue
        seen.add(key)
        included.add(oid)
        geometry = polygon_geometry(rings)
        bbox = envelope([(x, y, x, y) for ring in rings for x, y in ring])
        cell = tuple(math.floor(coord * 4) for coord in bbox[:2])
        counts[p['HO_TYPE']] += 1
        date = p['last_edited_date'] if p['last_edited_date'] is not None else p['MOD_DATE']
        if date is not None:
            dates.append(date)
        cells[cell].append({'type': 'Feature', 'id': oid, 'bbox': bbox, 'geometry': geometry,
                            'properties': {'code': p['HO_TYPE'], 'sgl': p['SGL'], 'date': date}})
    if not plots.union(local) <= included:
        raise ValueError('A required PGC feature was excluded')
    catalog = json.loads((OUTPUT / 'index.json').read_text())
    chunks = []
    for index, (_, features) in enumerate(sorted(cells.items())):
        name = f'pgc-habitat-{index}'
        chunks.append([name, envelope([feature['bbox'] for feature in features])])
        write(OUTPUT / (name + '.json'), {'type': 'FeatureCollection', 'features': features})
    catalog['chunks']['pgcHabitat'] = chunks
    write(OUTPUT / 'index.json', catalog)
    print(dict(counts), 'chunks', len(chunks), 'duplicate geometries', len(ids)-len(included),
          'dated features', len(dates), 'date bounds', min(dates), max(dates))


if __name__ == '__main__':
    main()
