/* Présentation B du questionnaire financier (v1.0.0) — présentation libre, sans parcours guidé.
 * L'outil réel (../index.html) est affiché tel quel, en plein écran, sans aucune modification ; tout reste fonctionnel.
 * - Clic droit dans un bloc : encadrement jaune (clic droit à nouveau au même endroit : bloc englobant). Échap : retirer.
 * - Tout import de fichier (PDF, Excel, brouillon, liste d'opérations) passe par un faux Finder qui ne propose que
 *   les documents fictifs de ../presentation/demo/ ; le fichier choisi « part » vers la zone d'import.
 * - Envoi simulé (téléchargement et messagerie factices : aucun fichier écrit, aucun e-mail envoyé). */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const tool = $('tool'), frame = $('frame');
  const W = () => { try { return tool.contentWindow; } catch { return null; } };
  const D = () => { try { return tool.contentDocument; } catch { return null; } };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sleep = ms => new Promise(r => setTimeout(r, reduce ? 0 : ms));
  const KEY = 'qf-presentation-b-v1';
  const store = {
    get() { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } },
    set(v) { try { localStorage.setItem(KEY, JSON.stringify({ ...store.get(), ...v })); } catch { /* navigation privée */ } }
  };
  const toPage = r => { const f = tool.getBoundingClientRect(); return { x: f.left + r.left, y: f.top + r.top, w: r.width, h: r.height }; };
  const visible = el => { if (!el?.isConnected) return false; const r = el.getBoundingClientRect(); return r.width > 2 && r.height > 2 && el.ownerDocument.defaultView.getComputedStyle(el).visibility !== 'hidden'; };

  /* ---------- Blocs : découpage invisible, encadrement au clic droit ---------- */
  const TAGS = /^(SECTION|ASIDE|HEADER|NAV|MAIN|TABLE|FIELDSET|FORM|DETAILS|DIALOG|FOOTER|ARTICLE)$/;
  const SKIP = /^(HTML|BODY|INPUT|SELECT|TEXTAREA|BUTTON|OPTION|SVG|PATH|IMG|CANVAS|SPAN|A|B|STRONG|EM|I|SMALL|CODE|BR|TD|TH|TR|TBODY|THEAD|LI|P|H1|H2|H3|H4|H5|H6)$/;
  const CLS = /\b(card|toolbar|kpi|steps|alert|modal-card|banner|panel|drop|recap|howto|consent|table-wrap|progress|operation-context|ops-grid|op-card|workspace-head|workspace-actions|batch|dpgf|excel|id-import|example|brand|aside-note|privacy|selection|viewer|queue|result|summary|grid)\b/i;
  const alpha = c => { const m = /rgba?\(([^)]+)\)/.exec(c || ''); if (!m) return 0; const p = m[1].split(',').map(Number); return p.length > 3 ? p[3] : 1; };
  function boxy(el, cs) {
    const sides = ['Top', 'Right', 'Bottom', 'Left'].filter(s => parseFloat(cs['border' + s + 'Width']) > 0 && cs['border' + s + 'Style'] !== 'none' && alpha(cs['border' + s + 'Color']) > 0.05).length;
    if (sides >= 3) return true;
    if (cs.boxShadow && cs.boxShadow !== 'none') return true;
    if (alpha(cs.backgroundColor) > 0.05) { const p = el.parentElement && el.ownerDocument.defaultView.getComputedStyle(el.parentElement); if (!p || p.backgroundColor !== cs.backgroundColor) return true; }
    return false;
  }
  function isBlock(el) {
    if (!el || el.nodeType !== 1 || SKIP.test(el.tagName.toUpperCase())) return false;
    const w = el.ownerDocument.defaultView, cs = w.getComputedStyle(el);
    if (cs.display === 'inline' || cs.display === 'contents' || cs.visibility === 'hidden') return false;
    const r = el.getBoundingClientRect();
    if (r.width < 48 || r.height < 26) return false;
    if (r.width >= w.innerWidth * 0.97 && r.height >= w.innerHeight * 0.9) return false;   // coquille de la page entière
    return TAGS.test(el.tagName) || CLS.test(typeof el.className === 'string' ? el.className : '') || boxy(el, cs);
  }
  // Blocs qui contiennent le point cliqué, du plus petit au plus grand (sans doublon de même taille).
  function chainOf(target) {
    const out = [];
    for (let el = target; el && el.nodeType === 1; el = el.parentElement) {
      if (!isBlock(el)) continue;
      const r = el.getBoundingClientRect(), last = out[out.length - 1]?.getBoundingClientRect();
      if (last && Math.abs(r.left - last.left) < 8 && Math.abs(r.top - last.top) < 8 && Math.abs(r.right - last.right) < 8 && Math.abs(r.bottom - last.bottom) < 8) continue;
      out.push(el);
    }
    return out;
  }
  let cur = null, lastPt = null, popT = null;
  function setFrame(el) {
    const was = !!cur; cur = el;
    frame.classList.toggle('glide', was && !!el);
    if (!el) { frame.classList.remove('on'); return; }
    placeFrame(); frame.classList.add('on');
    frame.classList.remove('pop'); void frame.offsetWidth; frame.classList.add('pop');
    clearTimeout(popT); popT = setTimeout(() => frame.classList.remove('glide'), 380);
  }
  function placeFrame() {
    if (!cur) return;
    if (!visible(cur)) { setFrame(null); return; }
    const fr = tool.getBoundingClientRect(), r = cur.getBoundingClientRect(), pad = 6;
    const x0 = Math.max(fr.left + 3, fr.left + r.left - pad), y0 = Math.max(fr.top + 3, fr.top + r.top - pad);
    const x1 = Math.min(fr.right - 3, fr.left + r.right + pad), y1 = Math.min(fr.bottom - 3, fr.top + r.bottom + pad);
    Object.assign(frame.style, { left: x0 + 'px', top: y0 + 'px', width: Math.max(0, x1 - x0) + 'px', height: Math.max(0, y1 - y0) + 'px' });
    frame.style.opacity = y1 - y0 > 8 && x1 - x0 > 8 ? '' : '0';
  }
  (function follow() { placeFrame(); requestAnimationFrame(follow); })();
  function onContext(e) {
    e.preventDefault();
    const chain = chainOf(e.target);
    if (!chain.length) { setFrame(null); lastPt = null; return; }
    const near = lastPt && Math.hypot(e.clientX - lastPt.x, e.clientY - lastPt.y) < 40;
    let i = 0;
    if (near && cur && chain.includes(cur)) i = (chain.indexOf(cur) + 1) % chain.length;
    lastPt = { x: e.clientX, y: e.clientY };
    setFrame(chain[i]);
  }
  document.addEventListener('contextmenu', e => { if (!e.target.closest('dialog, .mail, .fd-back')) e.preventDefault(); });

  /* ---------- Documents fictifs ---------- */
  const DEMO = '../presentation/demo/';
  const FILES = [
    { name: 'DPGF_fictif_Les_Tilleuls.pdf', kind: 'pdf', type: 'application/pdf' },
    { name: 'DPGF_fictif_Les_Tilleuls.xlsx', kind: 'xlsx', type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
    { name: 'Avenants_fictifs_Les_Tilleuls.xlsx', kind: 'xlsx', type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
    { name: 'Liste_operations_fictives.xlsx', kind: 'xlsx', type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
    { name: 'Brouillon_fictif_OPE-099996.json', kind: 'json', type: 'application/json' },
    { name: 'Brouillon_fictif_OPE-099995.json', kind: 'json', type: 'application/json' }
  ];
  const KIND = { pdf: ['Document PDF', '#e5252a', 'PDF'], xlsx: ['Classeur Microsoft Excel', '#1d7044', 'XLSX'], json: ['Document JSON', '#6e6e73', 'JSON'] };
  const fmtDate = d => `${d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })} à ${d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`;
  const loaded = Promise.all(FILES.map(async f => {
    try { const res = await fetch(DEMO + f.name); f.blob = await res.blob(); const lm = res.headers.get('last-modified'); f.date = lm ? new Date(lm) : null; }
    catch { f.blob = null; }
    f.size = f.blob ? (f.blob.size >= 1000 ? `${Math.round(f.blob.size / 1000)} Ko` : `${f.blob.size} octets`) : '—';
    if (!f.date || isNaN(f.date)) f.date = new Date(2026, 11, 2, 14, 25);
  }));
  const icon = k => { const [, c, t] = KIND[k]; return `<svg viewBox="0 0 18 22" width="18" height="22" aria-hidden="true"><path d="M1.5 1h10l5 5v14.5a.5.5 0 0 1-.5.5h-14a.5.5 0 0 1-.5-.5v-19a.5.5 0 0 1 .5-.5z" fill="#fff" stroke="#b8b8bd"/><path d="M11.5 1v5h5" fill="#ececee" stroke="#b8b8bd"/><rect x="0" y="12" width="18" height="7" rx="1.5" fill="${c}"/><text x="9" y="17.4" font-size="${t.length > 3 ? 4.6 : 5.4}" font-weight="700" fill="#fff" text-anchor="middle" font-family="-apple-system,Arial,sans-serif">${t}</text></svg>`; };
  function accepts(input, f) {
    const acc = (input.accept || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
    if (!acc.length) return true;
    const ext = '.' + f.name.split('.').pop().toLowerCase();
    return acc.some(a => a === ext || a === f.type || (a.endsWith('/*') && f.type.startsWith(a.slice(0, -1))));
  }

  /* ---------- Faux Finder ---------- */
  const fd = { input: null, sel: new Set(), anchor: -1, origin: null, busy: false };
  const esc = v => String(v ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function rowsHTML() {
    const q = $('fdSearch').value.trim().toLowerCase();
    return FILES.map((f, i) => ({ f, i })).filter(({ f }) => !q || f.name.toLowerCase().includes(q)).map(({ f, i }) => {
      const ok = accepts(fd.input, f);
      return `<div class="fd-row${ok ? '' : ' dis'}${fd.sel.has(i) ? ' sel' : ''}" role="option" aria-selected="${fd.sel.has(i)}" aria-disabled="${!ok}" data-i="${i}">
        <span class="nm"><span class="fico">${icon(f.kind)}</span><b>${esc(f.name)}</b></span><span class="dt">${fmtDate(f.date)}</span><span class="sz">${f.size}</span><span class="ty">${KIND[f.kind][0]}</span></div>`;
    }).join('');
  }
  function renderFinder() { $('fdRows').innerHTML = rowsHTML(); $('fdOpen').disabled = !fd.sel.size; }
  async function openFinder(input) {
    if (fd.busy || !$('fdBack').hidden) return;
    await loaded;
    fd.input = input; fd.sel = new Set(); fd.anchor = -1; fd.origin = lastTrusted;
    $('fdSearch').value = '';
    const n = FILES.filter(f => accepts(input, f)).length;
    $('fdHint').textContent = n ? (input.multiple ? 'Cliquez un fichier puis « Ouvrir » (⌘ ou Maj pour en choisir plusieurs).' : 'Cliquez un fichier puis « Ouvrir » (ou double-clic).') : 'Aucun document fictif de ce type.';
    renderFinder();
    $('fdBack').hidden = false; void $('fdBack').offsetWidth; $('fdBack').classList.add('in');
    setTimeout(() => $('fdRows').focus?.(), 50);
  }
  async function closeFinder() { $('fdBack').classList.remove('in'); await sleep(260); $('fdBack').hidden = true; }
  $('fdRows').tabIndex = 0;
  $('fdRows').addEventListener('mousedown', e => {
    const row = e.target.closest('.fd-row'); if (!row || row.classList.contains('dis')) return;
    const i = +row.dataset.i, multi = fd.input?.multiple;
    if (multi && (e.metaKey || e.ctrlKey)) { fd.sel.has(i) ? fd.sel.delete(i) : fd.sel.add(i); fd.anchor = i; }
    else if (multi && e.shiftKey && fd.anchor >= 0) { const [a, b] = [Math.min(fd.anchor, i), Math.max(fd.anchor, i)]; for (let k = a; k <= b; k++) if (accepts(fd.input, FILES[k])) fd.sel.add(k); }
    else { fd.sel = new Set([i]); fd.anchor = i; }
    renderFinder();
  });
  $('fdRows').addEventListener('dblclick', e => { const row = e.target.closest('.fd-row'); if (row && !row.classList.contains('dis')) { fd.sel = new Set([+row.dataset.i]); renderFinder(); choose(); } });
  $('fdSearch').addEventListener('input', renderFinder);
  $('fdCancel').addEventListener('click', async () => { fd.input = null; await closeFinder(); });
  $('fdOpen').addEventListener('click', () => choose());
  $('fdBack').addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); $('fdCancel').click(); return; }
    if (e.key === 'Enter' && fd.sel.size) { e.preventDefault(); choose(); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); const ok = FILES.map((f, i) => i).filter(i => accepts(fd.input, FILES[i])); if (!ok.length) return;
      const at = ok.indexOf(fd.anchor), nx = ok[Math.max(0, Math.min(ok.length - 1, at < 0 ? 0 : at + (e.key === 'ArrowDown' ? 1 : -1)))];
      fd.sel = new Set([nx]); fd.anchor = nx; renderFinder();
    }
  });
  // Zone d'import visée par le fichier : zone de dépôt de l'input, sinon l'input, sinon le bouton cliqué.
  function landingOf(input) {
    const d = D(); if (!d) return null;
    const near = input.isConnected && (input.closest('label, [id$="DropZone"], [id$="Drop"], .dropzone, [class*="drop"]') || (input.id && d.querySelector(`label[for="${input.id}"]`)));
    for (const el of [near, input.isConnected ? input : null, fd.origin?.closest?.('button, label, [role="button"]'), fd.origin]) if (visible(el)) return el;
    return null;
  }
  async function choose() {
    if (fd.busy || !fd.sel.size || !fd.input) return;
    fd.busy = true;
    const input = fd.input, picked = [...fd.sel].sort((a, b) => a - b).map(i => FILES[i]).filter(f => f.blob);
    const row = $('fdRows').querySelector('.fd-row.sel')?.getBoundingClientRect();
    try {
      const land = landingOf(input);
      if (land) { const r = land.getBoundingClientRect(), w = land.ownerDocument.defaultView; if (r.bottom < 0 || r.top > w.innerHeight) { land.scrollIntoView({ block: 'center', behavior: 'auto' }); } }
      // Le fichier quitte le Finder et rejoint la zone d'import.
      const fly = $('fly'); fly.innerHTML = `<span class="fico">${icon(picked[0].kind)}</span>${esc(picked.length > 1 ? `${picked.length} fichiers` : picked[0].name)}`;
      const sx = row ? row.left + 12 : innerWidth / 2 - 120, sy = row ? row.top : innerHeight / 3;
      fly.style.transition = 'none'; fly.style.transform = `translate(${sx}px, ${sy}px)`; fly.classList.remove('land'); fly.hidden = false; void fly.offsetWidth;
      closeFinder();
      const t = land ? toPage(land.getBoundingClientRect()) : { x: innerWidth / 2 - 100, y: innerHeight / 2, w: 200, h: 40 };
      const tx = t.x + Math.min(t.w / 2, 240) - fly.offsetWidth / 2, ty = t.y + Math.min(t.h / 2, 120) - fly.offsetHeight / 2;
      fly.style.transition = ''; fly.style.transform = `translate(${tx}px, ${ty}px) scale(.92)`;
      await sleep(760);
      if (land) { const fl = document.createElement('div'); fl.className = 'drop-flash'; Object.assign(fl.style, { left: t.x - 4 + 'px', top: t.y - 4 + 'px', width: t.w + 8 + 'px', height: t.h + 8 + 'px' }); document.body.append(fl); setTimeout(() => fl.remove(), 1100); }
      fly.classList.add('land'); setTimeout(() => { fly.hidden = true; }, 320);
      // Dépôt réel des documents fictifs dans l'outil.
      const w = W(), dt = new w.DataTransfer();
      for (const f of input.multiple ? picked : picked.slice(0, 1)) dt.items.add(new w.File([f.blob], f.name, { type: f.type }));
      input.files = dt.files;
      input.dispatchEvent(new w.Event('input', { bubbles: true }));
      input.dispatchEvent(new w.Event('change', { bubbles: true }));
    } catch (e) { console.warn('Présentation B : import fictif non fait', e); toast('Import non fait : recommencer.'); }
    finally { fd.input = null; fd.busy = false; }
  }

  /* ---------- Envoi simulé : téléchargement et messagerie factices ---------- */
  function recipient() {
    try { for (const s of D().scripts) { const m = /PRESTATERRE_RECIPIENT_EMAIL\s*=\s*"([^"]+)"/.exec(s.textContent || ''); if (m) return m[1]; } } catch {}
    return 'adresse Prestaterre configurée dans l’outil';
  }
  let mailMode = { kind: 'single' };
  async function fakeSend() {
    const w = W(), d = D(), status = d.getElementById('sendStatus');
    if (typeof w.legalConsentsComplete === 'function' && !w.legalConsentsComplete()) { toast('Cocher d’abord les deux confirmations.'); return; }
    if (status) { status.className = 'send-status alert warn'; status.textContent = 'Préparation du dossier à joindre…'; }
    let zipName = 'Questionnaire_financier.zip', subject = 'Questionnaire financier Prestaterre', body = '';
    try { const pack = await w.buildMailZipPackage(msg => { if (status) status.textContent = msg; }); zipName = pack.zipName; subject = w.buildGmailSubject(pack.data); body = w.buildGmailBody(pack.data, pack.zipName, pack.picked); }
    catch (e) { console.warn('Présentation B : paquet non construit, valeurs génériques', e); }
    await fakeDownload(zipName);
    if (status) { status.className = 'send-status alert ok'; status.innerHTML = `<strong>Dossier prêt.</strong> Le fichier <code>${esc(zipName)}</code> vient d’être téléchargé et la messagerie s’ouvre avec le destinataire, l’objet et le message préremplis.<br><strong>Dernière étape :</strong> ajoutez le ZIP téléchargé en pièce jointe puis cliquez sur Envoyer.`; }
    mailMode = { kind: 'single' }; openMail(subject, body);
  }
  async function fakeBatchSend() {
    const w = W(), d = D(), ids = [...d.querySelectorAll('[data-batch-op]:checked')].map(x => x.dataset.batchOp), status = d.getElementById('batchSendStatus');
    if (!ids.length) { toast('Cocher d’abord les opérations à envoyer.'); return; }
    if (status) status.textContent = 'Préparation des opérations…';
    let zipName = `Questionnaires_financiers_${ids.length}_operations.zip`, subject = `Questionnaire financier Prestaterre - ${ids.length} opérations`, body = '';
    try {
      const pack = await w.buildBatchMailZip(ids, m => { if (status) status.textContent = m; }); zipName = pack.zipName; body = w.buildBatchMailBody(pack);
      for (const sc of d.scripts) { const m = /PRESTATERRE_MAIL_SUBJECT_PREFIX\s*=\s*"([^"]+)"/.exec(sc.textContent || ''); if (m) { subject = `${m[1]} - ${ids.length} opération${ids.length > 1 ? 's' : ''}`; break; } }
    } catch (e) { console.warn('Présentation B : ZIP groupé non construit, valeurs génériques', e); }
    await fakeDownload(zipName);
    if (status) { status.className = 'batch-send-status ok'; status.innerHTML = `ZIP groupé téléchargé : <strong>${esc(zipName)}</strong>. Ajoutez-le au message avant envoi.`; }
    mailMode = { kind: 'batch', ids }; openMail(subject, body);
  }
  async function fakeDownload(name) { const dl = $('fakeDl'); $('dlName').textContent = name; dl.hidden = false; dl.classList.remove('done'); await sleep(900); dl.classList.add('done'); }
  function openMail(subject, body) {
    $('mTo').textContent = recipient(); $('mSubject').textContent = subject; $('mBody').textContent = body || '(message prérempli par le questionnaire)';
    $('mAttach').innerHTML = '<span class="m-drop">Cliquer ici pour joindre le ZIP téléchargé</span>'; $('mSent').hidden = true; $('mail').hidden = false;
  }
  function attachZip() { $('mAttach').innerHTML = `<span class="m-chip">🗜 ${esc($('dlName').textContent)}</span>`; }
  async function sendMail() {
    if ($('mAttach').querySelector('.m-drop')) { attachZip(); await sleep(400); }
    $('mSent').hidden = false; await sleep(1100);
    $('mail').hidden = true; $('fakeDl').hidden = true;
    if (mailMode.kind === 'batch') {
      try { await W().markOperationsSent(mailMode.ids, 'groupé'); await W().renderWorkspace(); } catch (e) { console.warn('Présentation B : marquage groupé non fait', e); }
      try { D().querySelector('#batchSendModal [data-batch-close]')?.click(); } catch {}
    } else { try { await W().markCurrentOperationSent('unitaire'); } catch (e) { console.warn('Présentation B : marquage « envoyée » non fait', e); } }
  }
  $('mSend').addEventListener('click', sendMail);
  $('mAttach').addEventListener('click', attachZip);
  $('mClose').addEventListener('click', () => { $('mail').hidden = true; $('fakeDl').hidden = true; });

  /* ---------- Raccordement à l'outil (à chaque chargement du cadre) ---------- */
  let lastTrusted = null;
  function hookTool() {
    const d = D(), w = W(); if (!d || !w || d.__qfB) return; d.__qfB = true;
    // Sélecteur de fichiers : tout passe par le faux Finder (clics directs, libellés, input.click() même hors du document).
    const proto = w.HTMLInputElement.prototype, click0 = proto.click;
    proto.click = function () { if (this.type === 'file') { openFinder(this); return; } return click0.call(this); };
    if (proto.showPicker) { const sp0 = proto.showPicker; proto.showPicker = function () { if (this.type === 'file') { openFinder(this); return; } return sp0.call(this); }; }
    d.addEventListener('click', e => {
      const t = e.target;
      if (t instanceof w.HTMLInputElement && t.type === 'file') { e.preventDefault(); e.stopImmediatePropagation(); openFinder(t); return; }
      if (t.closest?.('#submitBtn')) { e.preventDefault(); e.stopImmediatePropagation(); fakeSend(); return; }
      if (t.closest?.('#batchMailClientBtn, #batchGmailBtn')) { e.preventDefault(); e.stopImmediatePropagation(); fakeBatchSend(); }
    }, true);
    d.addEventListener('pointerdown', e => { if (e.isTrusted && e.button === 0) lastTrusted = e.target; }, true);
    d.addEventListener('contextmenu', onContext, true);
    d.addEventListener('keydown', e => { if (e.key === 'Escape' && cur) setFrame(null); }, true);
    try { w.alert = msg => toast(String(msg)); } catch {}
    freshStart();
  }
  tool.addEventListener('load', hookTool);
  if (D()?.readyState === 'complete') hookTool();
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && cur && $('fdBack').hidden) setFrame(null); });

  /* ---------- Opérations créées pendant la séance ---------- */
  function opsIndex() { const w = W(); try { return typeof w?.getLocalIndex === 'function' ? w.getLocalIndex() : JSON.parse(w.localStorage.getItem('prestaterre-finance-operations-v1') || '[]'); } catch { return []; } }
  async function initSession(force) {
    for (let i = 0; i < 60 && typeof W()?.getLocalIndex !== 'function'; i++) await new Promise(r => setTimeout(r, 150));
    const s = store.get();
    if (force || !s.startAt || Date.now() - s.startAt > 8 * 3600e3) store.set({ baseline: opsIndex().map(o => o.id), startAt: Date.now() });
  }
  // v1.2.0 — chaque ouverture repart d'un questionnaire vierge : les opérations de démonstration (créées pendant une
  // présentation précédente, ou numéros fictifs OPE-0999xx des brouillons de démo) sont retirées ; les autres opérations
  // et les fichiers fictifs de ../presentation/demo/ ne sont pas touchés.
  let freshDone = false;
  async function freshStart() {
    if (freshDone) return; freshDone = true;
    for (let i = 0; i < 60 && typeof W()?.purgeOperation !== 'function'; i++) await new Promise(r => setTimeout(r, 150));
    const w = W(); if (typeof w?.purgeOperation !== 'function') return initSession();
    const tagged = new Set(store.get().demoIds || []);
    const demo = opsIndex().filter(o => o && o.id && (tagged.has(o.id) || /^OPE-0999\d\d$/i.test(String(o.operationNumber || ''))));
    for (const o of demo) { try { await w.purgeOperation(o.id); } catch (e) { console.warn('Présentation B : retrait impossible', o.id, e); } }
    if (demo.length) { try { await w.renderWorkspace(); } catch {} }
    store.set({ baseline: opsIndex().map(o => o.id), startAt: Date.now(), demoIds: [] });
    // seules les opérations créées PENDANT que la présentation est ouverte sont marquées « démonstration »
    // (une vraie opération saisie plus tard dans le questionnaire normal, même navigateur, n'est jamais retirée)
    const tag = () => { const ids = createdOps().map(o => o.id); if (ids.length) store.set({ demoIds: [...new Set([...(store.get().demoIds || []), ...ids])] }); };
    setInterval(tag, 2000); addEventListener('pagehide', tag);
  }
  function createdOps() { const base = new Set(store.get().baseline || []); return opsIndex().filter(o => o && o.id && !base.has(o.id)); }
  function openDemo() {
    const ops = createdOps();
    $('demoOps').textContent = ops.length ? ops.map(o => [o.operationNumber, o.contractNumber, o.city].filter(Boolean).join(' · ') || 'Opération sans identification').join(' ; ') : 'Aucune.';
    $('purge').disabled = !ops.length; $('demoDlg').showModal();
  }
  async function purge() {
    const w = W(), ops = createdOps();
    if (!ops.length || typeof w?.purgeOperation !== 'function') { toast('Rien à retirer.'); return; }
    for (const o of ops) await w.purgeOperation(o.id);
    try { await w.renderWorkspace(); } catch {}
    $('demoDlg').close();
    toast(`${ops.length} opération${ops.length > 1 ? 's' : ''} de démonstration retirée${ops.length > 1 ? 's' : ''} de ce navigateur.`);
  }
  $('corner').addEventListener('click', openDemo);
  $('purge').addEventListener('click', purge);
  $('newSession').addEventListener('click', async () => { await initSession(true); openDemo(); toast('Nouvelle séance : les opérations actuelles ne seront plus listées.'); });
  $('demoClose').addEventListener('click', () => $('demoDlg').close());

  let toastT = null;
  function toast(t) { const el = $('toast'); el.textContent = t; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, 6000); }

  if (/^(127\.0\.0\.1|localhost)$/.test(location.hostname)) window.__qfB = { chainOf, setFrame, get cur() { return cur; }, openFinder, choose, fd, FILES, isBlock };
})();
