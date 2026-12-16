import test from 'node:test';
import assert from 'node:assert/strict';
import { schoolProgrammes } from '../src/utils/schoolProgrammes.js';
import { gradeFromSearch, schoolGrades } from '../src/utils/schoolGrade.js';
test('grade links preselect supported editable values', () => {
  for (const grade of schoolGrades) assert.equal(gradeFromSearch(`?grade=${encodeURIComponent(grade)}`), grade);
  assert.equal(gradeFromSearch('?grade=Grade%207'), '');
  assert.equal(gradeFromSearch('?grade=Grade%205'), '');
  assert.equal(gradeFromSearch(''), '');
});

test('every grade detail has its own supported application selection', () => {
  assert.deepEqual(schoolProgrammes.map(item => item.grade), schoolGrades);
  for (const item of schoolProgrammes) assert.equal(gradeFromSearch(`?grade=${encodeURIComponent(item.grade)}`), item.grade);
});
