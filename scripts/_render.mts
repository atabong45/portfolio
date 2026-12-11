import { createElement as h } from 'react';
import { renderToString } from 'react-dom/server';
const { default: Sections } = await import('../src/rime/ui/Sections.jsx');
const { default: Sheet } = await import('../src/rime/ui/ProjectSheet.jsx');
const { default: Assistant } = await import('../src/rime/ui/Assistant.jsx');
const { ui, bySlug } = await import('../src/rime/content.js');
for (const lang of ['fr', 'en']) {
  const t = ui[lang];
  console.log(lang, renderToString(h(Sections, { t, lang, onOpen() {} })).length);
  for (const s of Object.keys(bySlug)) renderToString(h(Sheet, { slug: s, t, lang, onClose() {} }));
  console.log(renderToString(h(Assistant, { t, lang, open: true, setOpen() {}, onAction() {}, section: 'hero' })).length);
}
