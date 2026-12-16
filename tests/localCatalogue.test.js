import test from 'node:test';
import assert from 'node:assert/strict';
import { localCatalogue } from '../src/utils/localCatalogue.js';
import { checkExtractedDocument } from '../src/utils/documentRules.js';

test('local catalogue provides scoped featured items and product details', () => {
  const { products } = localCatalogue('/api/products?school=high-school&branch=mthatha&featured=true');
  assert.ok(products.length > 0);
  assert.ok(products.every(p => p.featured && (!p.branches || p.branches.includes('mthatha'))));
  assert.equal(localCatalogue(`/api/products/${products[0].slug}`).product.id, products[0].id);
  assert.ok(localCatalogue('/api/categories?branch=mthatha').categories.length);
});

test('screening does not pass unreadable ID content', () => {
  const result = checkExtractedDocument({ text: '', checks: [{label:'File type',ok:true},{label:'File size',ok:true},{label:'Document readable',ok:false}], docType:'id', fields:{}, mimeType:'image/jpeg', originalName:'id.jpg', size:5000 });
  assert.equal(result.verdict, 'fail');
});
