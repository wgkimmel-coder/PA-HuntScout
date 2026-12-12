import io
import unittest
import zipfile

from bigfoot_kml_probe import MAX_BYTES, inspect


def doc(body):
    return f'<kml xmlns="http://www.opengis.net/kml/2.2"><Document>{body}</Document></kml>'.encode()


def mark(value):
    return f'<Placemark><Point><coordinates>{value}</coordinates></Point></Placemark>'


class KmlProbeTests(unittest.TestCase):
    def test_keeps_duplicate_counts_and_ignores_remote_links_or_descriptions(self):
        body = ('<NetworkLink><Link><href>https://example.invalid/data</href></Link></NetworkLink>'
                '<Placemark><description><![CDATA[<img src="https://example.invalid/track">]]>'
                '</description><Point><coordinates>-77,40</coordinates></Point></Placemark>'
                + mark("-77,40,0") + mark("NaN,40") + mark("-77,91")
                + '<Placemark><LineString/></Placemark>')
        self.assertEqual(inspect(doc(body)), {
            "placemarks": 5, "points": 2, "skipped": 3, "duplicateCoordinates": 1,
        })

    def test_accepts_a_single_kmz_document(self):
        archive = io.BytesIO()
        with zipfile.ZipFile(archive, "w", zipfile.ZIP_DEFLATED) as file:
            file.writestr("doc.kml", doc(mark("0,0")))
        self.assertEqual(inspect(archive.getvalue())["points"], 1)

    def test_rejects_entities_and_oversized_files(self):
        with self.assertRaisesRegex(ValueError, "entities"):
            inspect(b'<!DOCTYPE kml [<!ENTITY x SYSTEM "file:///ignored">]>' + doc(""))
        with self.assertRaisesRegex(ValueError, "size limit"):
            inspect(b"x" * (MAX_BYTES + 1))

    def test_rejects_multiple_kmz_documents(self):
        archive = io.BytesIO()
        with zipfile.ZipFile(archive, "w") as file:
            file.writestr("doc.kml", doc(""))
            file.writestr("alternate.kml", doc(""))
        with self.assertRaisesRegex(ValueError, "single KML"):
            inspect(archive.getvalue())
