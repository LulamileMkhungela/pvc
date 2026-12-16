import test from 'node:test';
import assert from 'node:assert/strict';
import { schoolProgrammes, rewriteProgrammes } from '../src/utils/schoolProgrammes.js';
import { schoolDocument } from '../src/utils/schoolDownloads.js';

test('each programme has a labelled brochure and fee guide', () => {
  for (const item of [...schoolProgrammes, ...rewriteProgrammes]) {
    for (const type of ['fees', 'brochure']) {
      const html = schoolDocument(item, { label: 'Mthatha' }, type);
      assert.match(html, /Example only/);
      assert.match(html, /illustrative/);
      assert.ok(html.includes(`R${item.price.toLocaleString('en-ZA')}`));
      assert.match(html, /not an official offer or quote/);
    }
  }
});
test('document text is escaped', () => {
  const html = schoolDocument({ ...schoolProgrammes[0], name: '<script>', subjects: ['<img>'] }, { label: 'Mthatha' }, 'brochure');
  assert.ok(!html.includes('<script>'));
  assert.ok(html.includes('&lt;img&gt;'));
});
