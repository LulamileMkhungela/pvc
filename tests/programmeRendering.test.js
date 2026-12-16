import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

// Render real route components, not just their data: catches missing JSX references.
test('programme details and contact form render the requested content', async () => {
  const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
  try {
    const { SchoolProgrammeDetail } = await vite.ssrLoadModule('/src/pages/SchoolProgrammes.jsx');
    const { default: Contact } = await vite.ssrLoadModule('/src/pages/Contact.jsx');
    const { SchoolProvider } = await vite.ssrLoadModule('/src/context/SchoolContext.jsx');
    const { MemoryRouter, Routes, Route } = await import('react-router-dom');
    const render = (path, element, route) => renderToStaticMarkup(React.createElement(MemoryRouter, { initialEntries: [path] }, React.createElement(SchoolProvider, null, React.createElement(Routes, null, React.createElement(Route, { path: route, element: React.createElement(element) })))));
    const detail = render('/school/programmes/grade-8', SchoolProgrammeDetail, '/school/programmes/:slug');
    assert.match(detail, /Programme brochure/);
    assert.match(detail, /Example monthly fee/);
    assert.match(detail, /grade=Grade%208/);
    assert.doesNotMatch(detail, /Concept only:|Example information:/);
    const rewrite = render('/school/programmes/matric-rewrite-nsc', SchoolProgrammeDetail, '/school/programmes/:slug');
    assert.match(rewrite, /Availability is not confirmed/);
    const contact = render('/contact', Contact, '/contact');
    assert.match(contact, /Request a callback/);
    assert.match(contact, /<textarea[^>]*required/);
    assert.doesNotMatch(contact, /Quick actions/);
  } finally {
    await vite.close();
  }
});
