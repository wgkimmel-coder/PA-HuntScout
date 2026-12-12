"""Development-only feasibility probe. Read local KML/KMZ; emit counts only."""
import argparse
import io
import json
import math
import xml.etree.ElementTree as ET
import zipfile

MAX_BYTES = 10 * 1024 * 1024
MAX_PLACEMARKS = 5000
MAX_ZIP_ENTRIES = 32
KML = "{http://www.opengis.net/kml/2.2}"


def kml_text(data):
    if len(data) > MAX_BYTES:
        raise ValueError("Input exceeds size limit")
    if data.startswith(b"PK"):
        with zipfile.ZipFile(io.BytesIO(data)) as archive:
            entries = archive.infolist()
            candidates = [entry for entry in entries if not entry.is_dir()
                          and entry.filename.lower().endswith(".kml")]
            if len(entries) > MAX_ZIP_ENTRIES or len(candidates) != 1:
                raise ValueError("Expected a single KML document in a bounded archive")
            selected = candidates[0]
            if selected.file_size > MAX_BYTES:
                raise ValueError("KML exceeds decompression limit")
            with archive.open(selected) as member:
                data = member.read(MAX_BYTES + 1)
    if len(data) > MAX_BYTES:
        raise ValueError("KML exceeds decompression limit")
    text = data.decode("utf-8-sig")
    if "<!DOCTYPE" in text.upper() or "<!ENTITY" in text.upper():
        raise ValueError("KML document types and entities are unsupported")
    return text


def inspect(data):
    document = ET.fromstring(kml_text(data))
    if document.tag != KML + "kml":
        raise ValueError("Expected KML 2.2")
    counts = {"placemarks": 0, "points": 0, "skipped": 0, "duplicateCoordinates": 0}
    coordinates = set()
    for mark in document.iter(KML + "Placemark"):
        counts["placemarks"] += 1
        if counts["placemarks"] > MAX_PLACEMARKS:
            raise ValueError("Placemark limit exceeded")
        geometry = [child for child in mark if child.tag in {
            KML + kind for kind in ("Point", "LineString", "LinearRing", "Polygon", "MultiGeometry", "Model")
        }]
        if len(geometry) != 1 or geometry[0].tag != KML + "Point":
            counts["skipped"] += 1
            continue
        value = geometry[0].findtext(KML + "coordinates") or ""
        parts = value.strip().split(",")
        try:
            if len(parts) not in (2, 3):
                raise ValueError
            x, y, *_ = map(float, parts)
            if not math.isfinite(x) or not math.isfinite(y) or not (-180 <= x <= 180 and -90 <= y <= 90):
                raise ValueError
        except ValueError:
            counts["skipped"] += 1
            continue
        if (x, y) in coordinates:
            counts["duplicateCoordinates"] += 1
        coordinates.add((x, y))
        counts["points"] += 1
    return counts


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("file")
    with open(parser.parse_args().file, "rb") as file:
        print(json.dumps(inspect(file.read(MAX_BYTES + 1))))
