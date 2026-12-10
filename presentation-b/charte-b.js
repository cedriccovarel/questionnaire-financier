/* Présentation B v1.1.0 — charte CCIPC (même calque que /presentation) + TEXTES VERTS EN NOIR (#191818).
   Les fonds, bordures, boutons pleins et graphiques restent verts ; seules les couleurs de texte vertes passent en noir. */
(function () {
  const INK = '#191818';
  const GREEN_TXT = /#173f35|#167c53|#0f2f28|#12372f|#0f342b|#245648|#1f8a5c|#315d4c|#0e5236|#11633f|rgb\(\s*(23,\s*63,\s*53|22,\s*124,\s*83|36,\s*86,\s*72|49,\s*93,\s*76|15,\s*52,\s*43)\s*\)|var\(--(ink|forest|forest-2|ux39-green|ux39-green-2)\)/i;
  function blackenRules(rules) {
    for (const r of rules || []) {
      if (r.cssRules && !r.style) { blackenRules(r.cssRules); continue; }
      if (r.cssRules) blackenRules(r.cssRules);
      const st = r.style; if (!st) continue;
      const c = st.getPropertyValue('color');
      if (c && GREEN_TXT.test(c)) st.setProperty('color', INK, st.getPropertyPriority('color'));
      const f = st.getPropertyValue('-webkit-text-fill-color');
      if (f && GREEN_TXT.test(f)) st.setProperty('-webkit-text-fill-color', INK);
    }
  }
  function blackenDoc(doc) { for (const sh of doc.styleSheets) { try { blackenRules(sh.cssRules); } catch {} } }
  function blackenEl(el) { if (el.nodeType === 1 && el.style && el.style.color && GREEN_TXT.test(el.style.color)) el.style.color = INK; }
  window.__charteTexteNoir = { blackenDoc, blackenEl, INK };
})();
