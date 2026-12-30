"""Build a Pennsylvania spring inventory using a Census state boundary GeoJSON."""
from collections import Counter
import json
import math
from pathlib import Path
import re
import sys
from urllib.parse import urlencode
from urllib.request import urlopen

STATE = 'https://gis.dcnr.pa.gov/agsprod/rest/services/GeologicalSurvey/BGS_PAGWISSprings/FeatureServer/0'
FEDERAL = 'https://hydro.nationalmap.gov/arcgis/rest/services/nhd/MapServer/0'


def get(url, **query):
    with urlopen(url + '/query?' + urlencode(query), timeout=30) as response:
        result = json.load(response)
    if result.get('error') or result.get('exceededTransferLimit'):
        raise ValueError('Incomplete source response: ' + url)
    return result


def records(url, fields, id_field, **query):
    total = get(url, f='json', where='1=1', returnCountOnly='true', **query)['count']
    result = []
    for offset in range(0, total, 1000):
        params = dict(f='geojson', where='1=1', orderByFields=id_field, outFields=fields,
                      outSR=4326, resultRecordCount=1000, resultOffset=offset, **query)
        with urlopen(url + '/query?' + urlencode(params), timeout=30) as response:
            result.extend(json.load(response)['features'])
    if len(result) != total or len({f['properties'][id_field] for f in result}) != total:
        raise ValueError('Incomplete or repeated source records: ' + url)
    return result


def inside(point, ring):
    x, y = point
    hit = False
    for (ax, ay), (bx, by) in zip(ring, ring[1:]):
        if (ay > y) != (by > y) and x < ax + (bx-ax)*(y-ay)/(by-ay):
            hit = not hit
    return hit


def clean(value):
    return str(value).strip() if value is not None else ''


def name_key(name):
    return re.sub(r'[^a-z0-9]', '', name.lower())


def merge_cross_source(grouped):
    by_state, by_nhd = {}, {}
    state = {p: rows for p, rows in grouped.items() if {r['agency'] for r in rows} == {'state'}}
    nhd = {p: rows for p, rows in grouped.items() if {r['agency'] for r in rows} == {'nhd'}}
    generic = {'', 'unnamed', 'unknown', 'spring', 'unnamedspring'}
    for a, rows in state.items():
        names = {name_key(row.get('name', '')) for row in rows} - generic
        for b, others in nhd.items():
            if abs(a[0]-b[0]) > .0004 or abs(a[1]-b[1]) > .0005:
                continue
            distance = math.hypot((a[0]-b[0])*111200,
                                  (a[1]-b[1])*111200*math.cos(math.radians(a[0])))
            if distance <= 1 or distance <= 35 and any(name_key(r.get('name','')) in names for r in others):
                by_state.setdefault(a, []).append(b)
                by_nhd.setdefault(b, []).append(a)
    count = 0
    for a, neighbors in by_state.items():
        if len(neighbors) == 1 and len(by_nhd[neighbors[0]]) == 1:
            grouped[a].extend(grouped.pop(neighbors[0]))
            count += 1
    return count


def main():
    boundary = json.loads(Path(sys.argv[1]).read_text())['features'][0]['geometry']
    polygons = boundary['coordinates'] if boundary['type'] == 'MultiPolygon' else [boundary['coordinates']]
    state = records(STATE, 'PASpringID,SpringName,County,Municipality,SpringImprovements,Uses', 'PASpringID')
    federal_url = FEDERAL + '/query?'
    # Use a single FCode query to select official NHD Spring/Seep records in the PA envelope.
    params = dict(f='geojson', where='FCode=45800', geometry='-80.53,39.71,-74.68,42.52',
                  geometryType='esriGeometryEnvelope', inSR=4326, outSR=4326, returnGeometry='true',
                  outFields='OBJECTID,PERMANENT_IDENTIFIER,GNIS_NAME,FDATE,FCODE')
    with urlopen(federal_url + urlencode(params), timeout=30) as response:
        fed_result = json.load(response)
    if fed_result.get('error') or fed_result.get('exceededTransferLimit'):
        raise ValueError('Incomplete NHD response')
    federal = fed_result['features']
    grouped = {}
    counts = Counter()
    for agency, items in [('state', state), ('nhd', federal)]:
        for feature in sorted(items, key=lambda f: f['properties'].get('PASpringID', f['properties'].get('OBJECTID'))):
            if feature['geometry'] is None or feature['geometry']['type'] != 'Point':
                counts[agency + '_missing_geometry'] += 1
                continue
            lon, lat = feature['geometry']['coordinates'][:2]
            if not (math.isfinite(lat) and math.isfinite(lon) and 39.70 <= lat <= 42.53 and -80.54 <= lon <= -74.67):
                counts[agency + '_outside'] += 1
                continue
            if agency == 'nhd' and not any(inside((lon,lat), p[0]) and not any(
                    inside((lon,lat), ring) for ring in p[1:]) for p in polygons):
                counts['nhd_outside'] += 1
                continue
            p = feature['properties']
            r = ({'id':str(p['PASpringID']), 'name':clean(p.get('SpringName')),
                  'county':clean(p.get('County')), 'municipality':clean(p.get('Municipality')),
                  'improvements':clean(p.get('SpringImprovements')), 'uses':clean(p.get('Uses'))}
                 if agency == 'state' else {'id':clean(p.get('PERMANENT_IDENTIFIER')) or str(p['OBJECTID']),
                                           'name':clean(p.get('GNIS_NAME')), 'edited':p.get('FDATE')})
            r = {k:v for k,v in r.items() if v not in ('',None)}
            r.update(agency=agency, lat=lat, lon=lon)
            grouped.setdefault((lat,lon),[]).append(r)
            counts[agency] += 1
    # Preserve source coordinates and provenance for every record, even when sharing a marker.
    counts['cross_source_merges'] = merge_cross_source(grouped)
    places = []
    for (lat,lon), entries in sorted(grouped.items()):
        name = next((r['name'] for r in entries if name_key(r.get('name','')) not in
                     ('','unnamed','unknown','spring','unnamedspring')), 'Unnamed spring or seep')
        places.append(dict(lat=lat,lon=lon,name=name,records=entries))
    out = Path(__file__).resolve().parent.parent / 'outdoor-springs.json'
    out.write_text(json.dumps(places,ensure_ascii=False,separators=(',',':'))+'\n')
    print(dict(counts), 'locations', len(places), 'source records returned', len(state), len(federal))


if __name__ == '__main__':
    main()
