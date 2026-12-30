const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');
const source = readFileSync(require('node:path').join(__dirname, '../index.html'), 'utf8');
const merge = runInNewContext(source.slice(source.indexOf('function favoriteNames'), source.indexOf('window.readLayerFavorites=')) + ';mergeFavoriteNames');
test('favorites merge independent edits and retain legacy-client compatibility', () => {
 assert.deepEqual([...merge(['Wind'], ['Slope Angle'], undefined)], ['Slope Angle', 'Wind']);
 assert.deepEqual([...merge([], ['Wind', 'Slope Angle'], ['Wind'])], ['Slope Angle']);
 assert.deepEqual([...merge(undefined, ['Wind', 'Slope Angle'], ['Wind'])], ['Slope Angle', 'Wind']);
 assert.deepEqual([...merge(['Wind'], [], ['Wind'])], []);
});
