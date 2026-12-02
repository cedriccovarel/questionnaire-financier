/* Présentation guidée du questionnaire financier (v1.0.0).
 * L'outil réel (../index.html) est affiché tel quel dans un cadre, sans aucune modification :
 * la présentation le pilote de l'extérieur (même site), surligne la zone commentée,
 * bloque l'envoi par e-mail et peut retirer à la fin les opérations créées pendant la séance. */
(function () {
  'use strict';
  const P = window.PARCOURS || [];
  const flat = []; P.forEach((c, ci) => c.steps.forEach((s, si) => flat.push({ ...s, ci, si })));
  const $ = id => document.getElementById(id);
  const tool = $('tool'), mark = $('mark'), bubble = $('bubble');
  const KEY = 'qf-presentation-v1';
  const store = {
    get() { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } },
    set(v) { try { localStorage.setItem(KEY, JSON.stringify({ ...store.get(), ...v })); } catch { /* navigation privée */ } }
  };
  let idx = 0, hidden = false, started = false, startAt = 0, prepared = -1, timer = null;
  const chan = 'BroadcastChannel' in window ? new BroadcastChannel('qf-presentation') : null;

  const W = () => { try { return tool.contentWindow; } catch { return null; } };
  const D = () => { try { return tool.contentDocument; } catch { return null; } };
  const workspaceShown = () => { const w = D()?.getElementById('workspaceHome'); return !!w && !w.classList.contains('hidden-hard'); };
  const activeStep = () => Number(D()?.querySelector('section.section.active')?.dataset.step || 0);
  const visible = el => { if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 2 && r.height > 2 && el.ownerDocument.defaultView.getComputedStyle(el).visibility !== 'hidden'; };

  // —— Préparer l'état demandé par l'étape (une seule fois à l'entrée, pour ne pas gêner la manipulation en direct).
  function prepare(s) {
    const d = D(), w = W(); if (!d || !w) return false;
    if (s.need === 'workspace') return workspaceShown();
    if (typeof s.need === 'number') {
      if (workspaceShown()) return false;
      if (activeStep() !== s.need && typeof w.go === 'function') w.go(s.need);
      if (s.source) { const b = d.querySelector(`[data-finance-source="${s.source}"]`); if (b && !b.classList.contains('active')) b.click(); }
    }
    return true;
  }
  function targetOf(s) {
    const d = D(); if (!d || !s.target) return null;
    let el = d.querySelector(s.target);
    if (el && s.expand) el = el.closest(s.expand) || el;
    if (!visible(el) && s.fallback) el = d.querySelector(s.fallback);
    return visible(el) ? el : null;
  }
  // Message d'attente quand l'état n'est pas atteignable automatiquement (ex. aucune opération ouverte).
  function waitHint(s) {
    if (typeof s.need === 'number' && workspaceShown()) return { el: D()?.getElementById('newOperationBtn'), text: 'Ouvre d’abord l’opération de démonstration : <b>+ Nouvelle opération</b>, ou sa tuile si elle existe déjà.' };
    if (s.need === 'workspace' && !workspaceShown()) return { el: D()?.getElementById('backWorkspaceBtn'), text: 'Reviens à l’écran <b>Mes opérations</b> (bouton « ← Mes opérations » ou « Enregistrer et revenir »).' };
    return null;
  }

  function render() {
    const s = flat[idx]; if (!s) return;
    const c = P[s.ci];
    $('bChap').textContent = `${c.title} · ${s.si + 1}/${c.steps.length}`;
    $('bTitle').textContent = s.title;
    $('bText').innerHTML = s.text || '';
    $('bCount').textContent = `${idx + 1} / ${flat.length}`;
    $('bPrev').disabled = idx === 0;
    $('bNext').textContent = idx === flat.length - 1 ? 'Terminer' : 'Suivant';
    $('barChap').textContent = c.title;
    $('barStep').textContent = s.title;
    [...$('dots').children].forEach((li, i) => { li.className = i < s.ci ? 'done' : i === s.ci ? 'now' : ''; li.setAttribute('aria-current', i === s.ci ? 'step' : 'false'); });
    prepared = prepare(s) ? idx : -1;
    place(true);
    broadcast();
  }

  // —— Positionner le surligneur et la bulle (appelé en boucle : l'outil bouge, défile, s'agrandit).
  function place(scroll) {
    const s = flat[idx]; if (!s || !started) return;
    if (prepared !== idx && prepare(s)) prepared = idx;
    const hint = prepared === idx ? null : waitHint(s);
    const el = hint ? (visible(hint.el) ? hint.el : null) : targetOf(s);
    const doEl = $('bDo'), doHtml = hint ? hint.text : s.do;
    doEl.hidden = !doHtml; if (doEl.innerHTML !== (doHtml || '')) doEl.innerHTML = doHtml || '';
    bubble.hidden = hidden;
    if (!el) { mark.classList.remove('on'); centerBubble(); return; }
    if (scroll) { try { el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); } catch { el.scrollIntoView(); } }
    const fr = tool.getBoundingClientRect(), r = el.getBoundingClientRect(), pad = 8;
    const box = { x: fr.left + r.left - pad, y: fr.top + r.top - pad, w: r.width + pad * 2, h: r.height + pad * 2 };
    const vw = window.innerWidth, vh = fr.bottom;
    box.y = Math.max(fr.top + 4, box.y); box.h = Math.min(box.h, vh - box.y - 4);
    Object.assign(mark.style, { left: box.x + 'px', top: box.y + 'px', width: Math.max(0, box.w) + 'px', height: Math.max(0, box.h) + 'px' });
    mark.classList.toggle('on', !hidden);
    if (hidden) return;
    // Bulle : à droite, à gauche, dessous, dessus ; si la zone est trop grande, le coin qui la masque le moins.
    const bw = bubble.offsetWidth, bh = bubble.offsetHeight, gap = 18, m = 16, top0 = fr.top + m;
    const clampX = x => Math.min(Math.max(m, x), vw - bw - m), clampY = y => Math.min(Math.max(top0, y), vh - bh - m);
    const cands = [[box.x + box.w + gap, box.y], [box.x - gap - bw, box.y], [box.x, box.y + box.h + gap], [box.x, box.y - gap - bh],
      [m, vh - bh - m], [vw - bw - m, vh - bh - m], [vw - bw - m, top0], [m, top0]].map(([x, y]) => [clampX(x), clampY(y)]);
    const overlap = ([x, y]) => Math.max(0, Math.min(x + bw, box.x + box.w) - Math.max(x, box.x)) * Math.max(0, Math.min(y + bh, box.y + box.h) - Math.max(y, box.y));
    const [x, y] = cands.find(c => overlap(c) === 0) || cands.slice(4).sort((p, q) => overlap(p) - overlap(q))[0];
    bubble.style.left = x + 'px'; bubble.style.top = y + 'px';
  }
  function centerBubble() {
    if (hidden) return;
    const fr = tool.getBoundingClientRect();
    bubble.style.left = Math.max(16, (window.innerWidth - bubble.offsetWidth) / 2) + 'px';
    bubble.style.top = Math.max(16, fr.top + (fr.height - bubble.offsetHeight) / 2) + 'px';
  }

  function goTo(i) { idx = Math.max(0, Math.min(flat.length - 1, i)); store.set({ idx }); render(); }
  function next() { if (idx === flat.length - 1) { openDemo(); return; } goTo(idx + 1); }
  function prev() { goTo(idx - 1); }
  function toggleHide(force) { hidden = typeof force === 'boolean' ? force : !hidden; $('hide').setAttribute('aria-pressed', String(hidden)); $('hide').textContent = hidden ? 'Afficher' : 'Masquer'; place(false); }

  // —— Minutage : temps écoulé ; rouge si on dépasse la fin prévue du chapitre en cours.
  const fmt = sec => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
  const plannedEnd = ci => P.slice(0, ci + 1).reduce((t, c) => t + (c.minutes || 0), 0) * 60;
  const total = P.reduce((t, c) => t + (c.minutes || 0), 0) * 60;
  function tick() {
    if (!started) return;
    const el = (Date.now() - startAt) / 1000, end = plannedEnd(flat[idx].ci);
    $('time').textContent = `${fmt(el)} / ${fmt(total)}`;
    $('time').classList.toggle('late', el > end);
    $('time').title = `Fin prévue de ce chapitre : ${fmt(end)}`;
    place(false);
  }

  // —— Notes de l'orateur : fenêtre séparée, synchronisée.
  function broadcast() {
    if (!chan || !started) return;
    const s = flat[idx], n = flat[idx + 1];
    chan.postMessage({ type: 'state', chap: P[s.ci].title, title: s.title, notes: s.notes || '', do: s.do || '', next: n ? `${P[n.ci].title} — ${n.title}` : 'Fin : questions, puis Démo → retirer les opérations', idx, count: flat.length, startAt, plannedEnd: plannedEnd(s.ci), total });
  }
  chan?.addEventListener('message', e => {
    const m = e.data || {};
    if (m.type === 'hello') broadcast();
    else if (m.type === 'next') next();
    else if (m.type === 'prev') prev();
    else if (m.type === 'hide') toggleHide();
  });
  function openNotes() { const w = window.open('notes.html', 'qf_notes', 'width=760,height=620'); if (!w) toast('Fenêtre bloquée : autorise les fenêtres surgissantes pour ce site.'); }

  // —— Sécurité de la démonstration : aucun envoi par e-mail depuis la présentation.
  const BLOCK = ['#submitBtn', '#batchMailClientBtn', '#batchGmailBtn'];
  function guardTool() {
    const d = D(); if (!d || d.__qfGuard) return; d.__qfGuard = true;
    d.addEventListener('click', e => {
      const hit = e.target.closest?.(BLOCK.join(','));
      if (!hit) return;
      e.preventDefault(); e.stopImmediatePropagation();
      toast('Présentation : l’envoi est désactivé. En usage réel, le ZIP est téléchargé et la messagerie s’ouvre, prête à l’envoi.');
    }, true);
    d.addEventListener('scroll', () => place(false), true);
    d.defaultView.addEventListener('resize', () => place(false));
  }
  tool.addEventListener('load', () => { guardTool(); prepared = -1; if (started) render(); });

  // —— Opérations créées pendant la séance (comparaison avec la liste notée au démarrage).
  function opsIndex() { const w = W(); try { return typeof w?.getLocalIndex === 'function' ? w.getLocalIndex() : JSON.parse(w.localStorage.getItem('prestaterre-finance-operations-v1') || '[]'); } catch { return []; } }
  function createdOps() { const base = new Set(store.get().baseline || []); return opsIndex().filter(o => o && o.id && !base.has(o.id)); }
  function openDemo() {
    const ops = started ? createdOps() : [];
    $('demoOps').textContent = !started ? 'La présentation n’a pas encore démarré.' : ops.length ? ops.map(o => [o.operationNumber, o.contractNumber, o.city].filter(Boolean).join(' · ') || 'Opération sans identification').join(' ; ') : 'Aucune.';
    $('purge').disabled = !ops.length;
    $('demoDlg').showModal();
  }
  async function purge() {
    const w = W(), ops = createdOps();
    if (!ops.length || typeof w?.purgeOperation !== 'function') { toast('Rien à retirer.'); return; }
    for (const o of ops) await w.purgeOperation(o.id);
    try { if (typeof w.renderWorkspace === 'function') await w.renderWorkspace(); } catch { /* écran déjà affiché */ }
    $('demoDlg').close();
    toast(`${ops.length} opération${ops.length > 1 ? 's' : ''} de démonstration retirée${ops.length > 1 ? 's' : ''} de ce navigateur.`);
  }

  let toastT = null;
  function toast(t) { const el = $('toast'); el.textContent = t; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, 6000); }

  function start() {
    const prevState = store.get();
    // Liste de référence : notée au premier démarrage ; conservée si on recharge la page en cours de séance.
    const fresh = !prevState.startAt || Date.now() - prevState.startAt > 4 * 3600e3;
    if (fresh) store.set({ baseline: opsIndex().map(o => o.id), startAt: Date.now(), idx: 0 });
    startAt = store.get().startAt; idx = fresh ? 0 : Math.min(prevState.idx || 0, flat.length - 1);
    started = true; $('cover').hidden = true;
    clearInterval(timer); timer = setInterval(tick, 400);
    render(); tick();
  }
  function restart() { $('demoDlg').close(); started = false; clearInterval(timer); mark.classList.remove('on'); bubble.hidden = true; $('cover').hidden = false; coverFoot(); }
  function coverFoot() {
    const s = store.get(); const live = s.startAt && Date.now() - s.startAt < 4 * 3600e3;
    $('coverFoot').textContent = live ? `Séance en cours depuis ${new Date(s.startAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} : « Démarrer » reprend à l’étape ${(s.idx || 0) + 1}.` : '';
    if (live) { const b = document.createElement('button'); b.type = 'button'; b.className = 'b-btn ghost'; b.style.marginLeft = '10px'; b.textContent = 'Nouvelle séance'; b.onclick = () => { store.set({ startAt: 0, idx: 0, baseline: [] }); coverFoot(); }; $('coverFoot').append(b); }
  }

  // —— Commandes.
  P.forEach((c, i) => { const li = document.createElement('li'); li.title = `${c.title} (${c.minutes} min)`; li.onclick = () => started && goTo(flat.findIndex(s => s.ci === i)); $('dots').append(li); });
  $('start').onclick = start;
  $('bNext').onclick = next; $('bPrev').onclick = prev; $('next').onclick = next; $('prev').onclick = prev;
  $('hide').onclick = () => toggleHide();
  $('notesBtn').onclick = openNotes; $('demoBtn').onclick = openDemo;
  $('demoClose').onclick = () => $('demoDlg').close(); $('purge').onclick = purge; $('restart').onclick = restart;
  // Raccourcis actifs seulement hors des champs de saisie (la saisie en direct garde toutes ses touches).
  function onKey(e) {
    const t = e.target, tag = (t?.tagName || '').toLowerCase();
    if (!started || e.metaKey || e.ctrlKey || e.altKey || ['input', 'textarea', 'select'].includes(tag) || t?.isContentEditable) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); next(); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); prev(); }
    else if (e.key === 'h' || e.key === 'H') toggleHide();
    else if (e.key === 'n' || e.key === 'N') openNotes();
  }
  document.addEventListener('keydown', onKey);
  tool.addEventListener('load', () => { try { D().addEventListener('keydown', e => { if (D().activeElement === D().body || !D().activeElement) onKey(e); }); } catch { /* cadre indisponible */ } });
  window.addEventListener('resize', () => place(false));
  coverFoot();
})();
