/**
 * Schema-driven page content (see admin/src/lib/pageSchemas.ts). Patches
 * specific text/image/link elements in place from a page's pages.content
 * row, rather than rendering the whole section from scratch — the static
 * HTML in each page stays as both the default/fallback copy and the thing
 * an admin is implicitly editing a copy of, so a failed fetch (or a field
 * nobody has edited yet) just leaves the existing good copy on screen.
 *
 * Elements opt in with one of:
 *   data-edit="sectionKey.fieldKey"            → sets its content (innerHTML,
 *                                                 escaped, newlines as <br>)
 *   data-edit-href="sectionKey.fieldKey"        → sets its href attribute
 *   data-edit-src="sectionKey.fieldKey"         → sets its src attribute
 *   data-edit-bg="sectionKey.fieldKey"          → sets backgroundImage
 * A repeat field's items are addressed as "sectionKey.items.0.fieldKey".
 */
(async function () {
  'use strict';
  if (!window.NTX_DATA) return;
  const slug = document.body.dataset.pageSlug;
  if (!slug) return;

  const { data, error } = await window.NTX_DATA.getPageContent(slug);
  if (error || !data || !Array.isArray(data.content)) return;

  const sections = {};
  data.content.forEach((block) => { sections[block.id] = block; });

  function resolve(path) {
    const parts = path.split('.');
    let node = sections[parts[0]];
    for (let i = 1; i < parts.length && node != null; i++) {
      node = Array.isArray(node) ? node[Number(parts[i])] : node[parts[i]];
    }
    return typeof node === 'string' ? node : null;
  }

  document.querySelectorAll('[data-edit]').forEach((el) => {
    const value = resolve(el.dataset.edit);
    if (value) el.innerHTML = escapeHtml(value).replace(/\n/g, '<br>');
  });
  document.querySelectorAll('[data-edit-href]').forEach((el) => {
    const value = resolve(el.dataset.editHref);
    if (value) el.setAttribute('href', value);
  });
  document.querySelectorAll('[data-edit-src]').forEach((el) => {
    const value = resolve(el.dataset.editSrc);
    if (value) el.setAttribute('src', value);
  });
  document.querySelectorAll('[data-edit-bg]').forEach((el) => {
    const value = resolve(el.dataset.editBg);
    if (value) el.style.backgroundImage = `url('${value}')`;
  });
})();
