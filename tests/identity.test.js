import test from 'node:test';
import assert from 'node:assert/strict';
import { saIdDobMatches } from '../src/utils/identity.js';

test('compares SA ID YYMMDD to a supplied date', () => {
  assert.equal(saIdDobMatches('000229 5000 080', '2000-02-29'), true);
  assert.equal(saIdDobMatches('0002295000080', '2000-03-01'), false);
  assert.equal(saIdDobMatches('0002295000080', '2000-02-30'), false);
  assert.equal(saIdDobMatches('9912315000080', '1999-12-31'), true);
});
test('does not infer DOB for passports, other documents or an omitted date', () => {
  assert.equal(saIdDobMatches('A12345678', '2001-03-01'), true);
  assert.equal(saIdDobMatches('0002295000080', ''), true);
});
