import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { products } from '../server/products.js';
import { productImagesForColor } from '../src/utils/productImages.js';

test('each multi-colour product has a distinct local preview for every choice', () => {
  const multi = products.filter(p => p.colors?.length > 1);
  assert.ok(multi.length > 0);
  for (const product of multi) {
    const paths = product.colors.map(color => {
      const result = productImagesForColor(product, color);
      assert.equal(result.matched, true, `${product.id}: ${color}`);
      assert.ok(existsSync(`public${result.images[0]}`), `${product.id}: image exists`);
      return result.images[0];
    });
    assert.equal(new Set(paths).size, paths.length, product.id);
    assert.notEqual(readFileSync(`public${paths[0]}`, 'utf8'), readFileSync(`public${paths[1]}`, 'utf8'));
  }
});

test('unavailable colour falls back without claiming it matches', () => {
  const product = { image: '/original.svg', colors: ['Red', 'Blue'] };
  assert.deepEqual(productImagesForColor(product, 'Blue'), { images: ['/original.svg'], matched: false });
  assert.deepEqual(productImagesForColor(product, ''), { images: ['/original.svg'], matched: true });
});
