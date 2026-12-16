import test from 'node:test';
import assert from 'node:assert/strict';
import { programmeCourses, applicationLink, selectionFromSearch } from '../src/utils/programmeSelection.js';

test('every selectable course round trips through its application link', () => {
  for (const [category, courses] of Object.entries(programmeCourses)) {
    for (const course of courses) {
      const link = applicationLink(category, course.replace(' (N4–N6)', ''));
      const { search } = new URL(link, 'https://example.invalid');
      assert.deepEqual(selectionFromSearch(search), { programmeCategory: category, course });
    }
  }
});
test('category links and invalid selections are safe', () => {
  assert.deepEqual(selectionFromSearch(new URL(applicationLink('business'), 'https://example.invalid').search), { programmeCategory: 'Business Studies', course: '' });
  assert.deepEqual(selectionFromSearch('?category=toString&course=bad'), { programmeCategory: '', course: '' });
  assert.deepEqual(selectionFromSearch('?category=IT+%2F+Online&course=bad'), { programmeCategory: 'IT / Online', course: '' });
  assert.equal(applicationLink('not-real', 'fake'), '/contact');
});
