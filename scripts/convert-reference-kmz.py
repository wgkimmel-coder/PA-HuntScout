"""Convert the four original KMZs into viewport-addressable map assets."""
import collections
import datetime
import html
import json
import math
from pathlib import Path
import re
import sys
import xml.etree.ElementTree as ET
import zipfile

source, range_page, target = map(Path, sys.argv[1:])
target.mkdir(parents=True, exist_ok=True)
sources = {
    'streams': 'BestFishingWaters_Streams202411.kmz',
    'ranges': 'PGC_PublicShootingRange2021.kmz',
    'trail': 'AppalachianTrail.kmz',
    'shelters': 'AT_ShelterLoactions.kmz',
}
def plain(value):
    return re.sub(r'\s+', ' ', html.unescape(re.sub('<[^>]*>', ' ', value))).strip()

def save(name, data):
    (target / (name + '.json')).write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')))

def coordinates(element):
    points = [[float(value) for value in pair.split(',')] for pair in element.findtext('coordinates').split()]
    assert all(len(point) in (2, 3) and all(map(math.isfinite, point))
               and abs(point[0]) <= 180 and abs(point[1]) <= 90 for point in points)
    return points

heading = re.compile(r'<span class="cmp-accordion__title">\s*SGL\s+(\d+)\s+([^<]+)</span>', re.I)
official = {}
range_html = range_page.read_text()
for match in heading.finditer(range_html):
    tail = range_html[match.end():].split('<span class="cmp-accordion__title">', 1)[0]
    body = html.unescape(tail)
    status = re.search(r'Status\s*:\s*(OPEN|CLOSED|TEMPORARILY CLOSED)\b', plain(body), re.I)
    coords = re.search(r'maps\?q=(-?\d+\.\d+),(-?\d+\.\d+)', body)
    facilities = re.findall(r'((?:Rifle|Handgun|Archery|Shotgun[\w ]*?) Range)\s*:\s*Yes\b', plain(body), re.I)
    official[match[1]] = {
        'county': plain(match[2]), 'status': status[1].upper() if status else '',
        'facilities': list(dict.fromkeys(facilities)),
        'location': [float(coords[2]), float(coords[1])] if coords else None,
    }

manifest = {'rangeCheckDate': datetime.date.today().isoformat(), 'chunks': {}}
for key, filename in sources.items():
    with zipfile.ZipFile(source / filename) as kmz:
        member = kmz.getinfo('doc.kml')
        assert member.file_size < 25_000_000
        data = kmz.read(member)
        assert not re.search(rb'<!\s*(DOCTYPE|ENTITY)\b', data, re.I)
        root = ET.fromstring(data)
    for element in root.iter():
        element.tag = element.tag.rsplit('}', 1)[-1]
    chunks = collections.defaultdict(list)
    for placemark in root.iter('Placemark'):
        attrs = {plain(k): plain(v) for k, v in re.findall(
            r'<tr[^>]*>\s*<td[^>]*>([^<]{1,60})</td>\s*<td[^>]*>(.*?)</td>\s*</tr>',
            placemark.findtext('description') or '', re.I | re.S)}
        attrs = {name: value for name, value in attrs.items() if value and name != 'DIRECTIONS'}
        name = (placemark.findtext('name') or '').strip()
        if key == 'ranges':
            name = ('SGL ' + attrs['SGL'] + ' public shooting range' if attrs['SGL'] in official else 'PGC range record ' + attrs['SGL'])
            if attrs['SGL'] in official:
                attrs['current'] = official[attrs['SGL']]
        lines = list(placemark.iter('LineString'))
        points = list(placemark.iter('Point'))
        if lines:
            paths = [coordinates(element) for element in lines]
            assert all(len(path) >= 2 for path in paths)
            geometry = {'type': 'LineString' if len(paths) == 1 else 'MultiLineString',
                        'coordinates': paths[0] if len(paths) == 1 else paths}
            vertices = [point for path in paths for point in path]
        else:
            assert len(points) == 1
            vertices = coordinates(points[0])
            assert len(vertices) == 1
            geometry = {'type': 'Point', 'coordinates': vertices[0]}
        first = vertices[0]
        grid = (math.floor(first[0] * 2), math.floor(first[1] * 2)) if key in ('trail', 'streams') else (0,0)
        xs, ys = zip(*[point[:2] for point in vertices])
        bounds = [min(xs), min(ys), max(xs), max(ys)]
        chunks[grid].append(({'type': 'Feature', 'bbox': bounds, 'geometry': geometry,
                              'properties': {'name': name, **attrs}}, vertices))
    files = []
    for i, records in enumerate(chunks.values()):
        vertices = [point for _, points in records for point in points]
        coords = list(zip(*[point[:2] for point in vertices]))
        bounds = [min(coords[0]), min(coords[1]), max(coords[0]), max(coords[1])]
        slug = key + '-' + str(i)
        save(slug, {'type': 'FeatureCollection', 'features': [feature for feature, _ in records]})
        files.append([slug, bounds])
    manifest['chunks'][key] = files
    print(key, sum(map(len, chunks.values())), 'features;', len(files), 'chunks')
    if key=='ranges':
        print('Range listing missing:', sorted({f['properties']['SGL'] for pairs in chunks.values()
            for f, _ in pairs if 'current' not in f['properties']}))
save('index', manifest)
