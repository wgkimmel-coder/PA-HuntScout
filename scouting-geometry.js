(function (root) {
  function turn(a, b, c) {
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  }

  function onSegment(a, b, p) {
    return Math.abs(turn(a, b, p)) <= 1e-8 &&
      p[0] >= Math.min(a[0], b[0]) && p[0] <= Math.max(a[0], b[0]) &&
      p[1] >= Math.min(a[1], b[1]) && p[1] <= Math.max(a[1], b[1]);
  }

  function segmentsIntersect(a, b, c, d) {
    if (onSegment(a, b, c) || onSegment(a, b, d) || onSegment(c, d, a) || onSegment(c, d, b)) return true;
    return turn(a, b, c) * turn(a, b, d) < 0 && turn(c, d, a) * turn(c, d, b) < 0;
  }

  function validHuntRing(ring, minimumArea = 100) {
    if (ring.length < 3 || new Set(ring.map(point => point.join(','))).size !== ring.length) return false;
    let doubleArea = 0;
    for (let i = 0; i < ring.length; i++) {
      const next = (i + 1) % ring.length;
      doubleArea += turn(ring[0], ring[i], ring[next]);
      for (let j = i + 2; j < ring.length; j++) {
        const end = (j + 1) % ring.length;
        if (end !== i && segmentsIntersect(ring[i], ring[next], ring[j], ring[end])) return false;
      }
    }
    return Math.abs(doubleArea) >= minimumArea * 2;
  }

  function ringContains(ring, x, y) {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [a, b] = ring[i], [c, d] = ring[j];
      if (onSegment(ring[i], ring[j], [x, y])) return true;
      if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) inside = !inside;
    }
    return inside;
  }

  // Find the middle of a visible interior span, excluding holes.
  function visiblePolygonLabel(polygons, [west, south, east, north]) {
    let best;
    for (const rings of polygons) {
      let minLatitude = Infinity, maxLatitude = -Infinity;
      for (const [, latitude] of rings[0] ?? []) {
        minLatitude = Math.min(minLatitude, latitude);
        maxLatitude = Math.max(maxLatitude, latitude);
      }
      const bottom = Math.max(south, minLatitude);
      const top = Math.min(north, maxLatitude);
      if (top <= bottom) continue;
      for (const fraction of [.5, .25, .75, .125, .875]) {
        const y = bottom + (top - bottom) * fraction;
        const crossings = [];
        for (const ring of rings) {
          for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
            const [ax, ay] = ring[j], [bx, by] = ring[i];
            if ((ay > y) !== (by > y)) crossings.push(ax + (bx - ax) * (y - ay) / (by - ay));
          }
        }
        crossings.sort((a, b) => a - b);
        for (let i = 0; i + 1 < crossings.length; i += 2) {
          const left = Math.max(west, crossings[i]), right = Math.min(east, crossings[i + 1]);
          const score = (right - left) * (1 - Math.abs(fraction - .5));
          if (score > (best?.score ?? 0)) best = {point:[(left + right) / 2, y],score};
        }
      }
    }
    return best?.point;
  }

  const geometry = {validHuntRing, ringContains, visiblePolygonLabel};
  if (typeof module === 'object' && module.exports) module.exports = geometry;
  else root.scoutingGeometry = geometry;
})(globalThis);
