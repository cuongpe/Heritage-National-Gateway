import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { elevation, tileURL, verticalScale, pitch } from '../src/lib/atlas-terrain.ts';
import { hubIds, itineraries, itineraryHub } from '../src/data/national/itineraries.ts';
import { destinationSearchIndex } from '../src/data/destinations/search-index.ts';
import { searchDestinations } from '../src/lib/destination-search.ts';
import { hubHref } from '../src/lib/destination-routes.ts';

test('Every regional stop has a searchable geographic anchor, distinct from the route registry', () => {
  for (const hub of hubIds) {
    assert.equal(itineraries[hub][0], hub);
    assert.ok(itineraries[hub].length > 6);
    for (const id of itineraries[hub]) {
      const entry = destinationSearchIndex.find((e) => e.id === id)!;
      assert.ok(entry, id);
      assert.equal(itineraryHub(id, 'hanoi'), hub);
      assert.equal(searchDestinations(destinationSearchIndex, entry.nameVi)[0].id, id);
      assert.ok(
        entry.coordinates[0] > 8 &&
          entry.coordinates[0] < 24 &&
          entry.coordinates[1] > 102 &&
          entry.coordinates[1] < 110
      );
    }
  }
  assert.equal(hubHref('hoi-an'), undefined);
  assert.equal(hubHref('phong-nha'), undefined);
});
test('Travel hubs are independent of administrative ownership', () => {
  for (const [q, parent] of Object.entries({
    'ha giang': 'tuyen-quang',
    'cat ba': 'hai-phong',
    'hoi an': 'da-nang',
    'phong nha': 'quang-tri',
    'quy nhon': 'gia-lai',
    'da lat': 'lam-dong',
    'mui ne': 'lam-dong',
    'phu quoc': 'an-giang',
    'vung tau': 'ho-chi-minh',
    'thanh dia my son': 'da-nang',
    sapa: 'lao-cai',
    'moc chau': 'son-la',
    'ly son': 'quang-ngai',
  }))
    assert.equal(searchDestinations(destinationSearchIndex, q)[0].provinceId, parent, q);
  assert.equal(itineraryHub('da-lat', 'da-nang'), 'ho-chi-minh');
});
test('Terrarium heights, coastal clamp, real projection and imagery tile ordering', () => {
  assert.equal(elevation(128, 0, 0), 0);
  assert.equal(elevation(127, 240, 200), 0);
  assert.equal(elevation(140, 71, 128), 3143.5);
  assert.ok(pitch > (40 * Math.PI) / 180 && pitch < (55 * Math.PI) / 180);
  assert.ok(verticalScale(12, 22) * 2000 > 40);
  assert.match(tileURL(11, 1620, 900, false), /terrarium\/11\/1620\/900.png$/);
  assert.match(tileURL(11, 1620, 900, true), /WELD.*\/11\/900\/1620.jpeg$/);
});
test('Both local layers cover every stop at national and regional zooms', () => {
  const checked = new Set<string>();
  for (const {
    coordinates: [lat, lng],
  } of destinationSearchIndex)
    for (const z of [5, 6, 7]) {
      const x = Math.floor(((lng + 180) / 360) * 2 ** z),
        y = Math.floor((1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) * 2 ** (z - 1));
      for (const sat of [true, false]) {
        const path = tileURL(z, x, y, sat);
        if (checked.has(path)) continue;
        const bytes = readFileSync('public' + path);
        assert.equal(bytes.readUInt16BE(0), sat ? 0xffd8 : 0x8950);
        checked.add(path);
      }
    }
});
