/* Présentation guidée du questionnaire financier (v1.1.0).
 * L'outil réel (../index.html) est affiché tel quel dans un cadre, sans aucune modification : la présentation le pilote
 * de l'extérieur (même site). « Suivant » joue les gestes de l'étape (défilement, curseur visible, clics, saisies),
 * puis surligne le résultat. L'envoi est simulé (téléchargement et messagerie factices, aucun fichier, aucun e-mail). */
(function () {
  'use strict';
  const P = window.PARCOURS || [];
  const flat = []; P.forEach((c, ci) => c.steps.forEach((s, si) => flat.push({ ...s, ci, si, key: `${c.title} › ${s.title}` })));
  const $ = id => document.getElementById(id);
  const tool = $('tool'), mark = $('mark'), cap = $('cap'), cursor = $('cursor');
  const KEY = 'qf-presentation-v1';
  const store = {
    get() { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } },
    set(v) { try { localStorage.setItem(KEY, JSON.stringify({ ...store.get(), ...v })); } catch { /* navigation privée */ } }
  };
  // Nombre de gestes par étape (mesuré sur le parcours complet ; remplacé par la mesure de ce poste après un premier passage).
  const GESTES = window.PARCOURS_GESTES || {};
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let idx = 0, hidden = false, started = false, startAt = 0, timer = null, running = false, hurry = false, focusEl = null, paused = false, docked = false;
  const gest = { done: 0, total: 0 };
  const chan = 'BroadcastChannel' in window ? new BroadcastChannel('qf-presentation') : null;
  const sleep = ms => new Promise(r => setTimeout(r, hurry ? 0 : ms));

  const W = () => { try { return tool.contentWindow; } catch { return null; } };
  const D = () => { try { return tool.contentDocument; } catch { return null; } };
  const workspaceShown = () => { const w = D()?.getElementById('workspaceHome'); return !!w && !w.classList.contains('hidden-hard'); };
  const visible = el => { if (!el?.isConnected) return false; const r = el.getBoundingClientRect(); return r.width > 2 && r.height > 2 && el.ownerDocument.defaultView.getComputedStyle(el).visibility !== 'hidden'; };
  const toPage = r => { const f = tool.getBoundingClientRect(); return { x: f.left + r.left, y: f.top + r.top, w: r.width, h: r.height }; };

  /* ---------- Gestes joués dans l'outil ---------- */
  async function find(sel, ms = 6000) {
    const t0 = Date.now();
    for (;;) {
      const d = D(); let el = null;
      try { el = typeof sel === 'function' ? sel(d, W()) : d?.querySelector(sel); } catch { el = null; }
      if (el && visible(el)) return el;
      if (Date.now() - t0 > ms) return el || null;
      await new Promise(r => setTimeout(r, 120));
    }
  }
  // Défilement seulement si l'élément n'est pas déjà bien visible (évite les petits défilements inutiles), puis attente
  // de la fin du défilement (position stable) au lieu d'un délai fixe.
  async function settle(el) { let last = null; for (let i = 0; i < 40; i++) { await new Promise(r => requestAnimationFrame(() => setTimeout(r, 30))); const y = el.getBoundingClientRect().top; if (last !== null && Math.abs(y - last) < 0.5) return; last = y; } }
  async function reveal(el) {
    if (!el?.isConnected) return;
    const w = el.ownerDocument.defaultView, r = el.getBoundingClientRect(), top = 60, bottom = w.innerHeight - 95, tall = r.height > bottom - top;
    if (tall ? (r.top >= top && r.top <= w.innerHeight * 0.35) : (r.top >= top && r.bottom <= bottom)) return;
    try { el.scrollIntoView({ block: tall ? 'start' : 'center', behavior: reduce || hurry ? 'auto' : 'smooth' }); } catch { el.scrollIntoView(); }
    await settle(el);
  }
  // Chaque geste passe par ce point : compteur d'avancement et arrêt en mode manuel (pause).
  async function gate() {
    while (paused && !hurry) await new Promise(r => setTimeout(r, 120));
    gest.done++; broadcast();
  }
  async function point(el) {
    if (!el) return;
    focusEl = el;
    await reveal(el);
    const b = toPage(el.getBoundingClientRect());
    // La pointe de la flèche vise le centre des petits éléments, l'intérieur gauche des grands (texte, cases).
    await moveCursor(b.x + (b.w > 140 ? Math.min(60, b.w / 3) : b.w / 2), b.y + Math.min(b.h / 2, 22));
    await sleep(reduce ? 60 : 160);
  }
  // Flèche de souris simulée : trajet à vitesse naturelle (durée selon la distance), courbe d'accélération douce.
  const cur = { x: innerWidth * 0.5, y: innerHeight * 0.55, shown: false };
  async function moveCursor(x, y) {
    if (!cur.shown) { cursor.style.transition = 'none'; cursor.style.transform = `translate(${cur.x}px, ${cur.y}px)`; cursor.hidden = false; void cursor.offsetWidth; cur.shown = true; }
    clearTimeout(cur.fadeT); cursor.classList.remove('fade'); cursor.hidden = false;
    const dist = Math.hypot(x - cur.x, y - cur.y), dur = hurry || reduce ? 0 : Math.round(Math.min(950, Math.max(320, 260 + dist * 0.55)));
    cursor.style.transition = `transform ${dur}ms cubic-bezier(.45,.05,.2,1), opacity .4s ease`;
    cursor.style.transform = `translate(${x}px, ${y}px)`; cur.x = x; cur.y = y;
    await sleep(dur + 30);
  }
  function hideCursorSoon(ms = 1600) { clearTimeout(cur.fadeT); cur.fadeT = setTimeout(() => cursor.classList.add('fade'), ms); }
  // Clic : la flèche s'enfonce (pointe jaune) et une onde part du point cliqué.
  function ripple() {
    if (hurry) return;
    const fx = $('tapfx'); fx.style.left = cur.x + 3 + 'px'; fx.style.top = cur.y + 2 + 'px';
    fx.classList.remove('go'); void fx.offsetWidth; fx.classList.add('go');
    cursor.classList.add('press'); cursor.style.transform = `translate(${cur.x}px, ${cur.y}px) scale(.88)`;
    setTimeout(() => { cursor.classList.remove('press'); cursor.style.transform = `translate(${cur.x}px, ${cur.y}px)`; }, 170);
  }
  function pointerClick(el, extra = {}) {
    const r = el.getBoundingClientRect(), v = el.ownerDocument.defaultView, o = { bubbles: true, cancelable: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, button: 0, ...extra };
    el.dispatchEvent(new v.PointerEvent('pointerdown', o)); el.dispatchEvent(new v.MouseEvent('mousedown', o));
    el.dispatchEvent(new v.PointerEvent('pointerup', o)); el.dispatchEvent(new v.MouseEvent('mouseup', o)); el.dispatchEvent(new v.MouseEvent('click', o));
  }
  const fire = (el, type) => el.dispatchEvent(new (el.ownerDocument.defaultView.Event)(type, { bubbles: true }));
  async function fileOf(name) { const b = await (await fetch('demo/' + name)).blob(); return new (W().File)([b], name, { type: b.type }); }
  const api = {
    find, sleep, W, D,
    async point(el) { await gate(); await point(el); },
    async click(sel, opts = {}) { await gate(); const el = await find(sel); if (!el) return null; await point(el); ripple(); await sleep(120); opts.pointer ? pointerClick(el, opts.event) : el.click(); await sleep(opts.after ?? 450); return el; },
    async type(sel, text) {
      await gate(); const el = await find(sel); if (!el) return null; await point(el); ripple(); el.focus(); el.value = '';
      for (const ch of String(text)) { el.value += ch; fire(el, 'input'); await sleep(35); }
      fire(el, 'change'); el.blur?.(); await sleep(250); return el;
    },
    async select(sel, value) { await gate(); const el = await find(sel); if (!el) return null; await point(el); ripple(); el.value = value; fire(el, 'change'); fire(el, 'input'); await sleep(450); return el; },
    async check(sel, on = true) { await gate(); const el = await find(sel); if (!el) return null; await point(el); if (el.checked !== on) { ripple(); el.click(); } await sleep(350); return el; },
    async drop(inputSel, zoneSel, name) {
      await gate(); const zone = await find(zoneSel); await point(zone); ripple();
      const inp = D().querySelector(inputSel), dt = new (W().DataTransfer)(); dt.items.add(await fileOf(name));
      inp.files = dt.files; fire(inp, 'change'); await sleep(900); return zone;
    },
    fileOf, toast, tap: ripple
  };

  async function play(s) {
    if (!s.actions || running) return;
    const done = new Set(store.get().done || []);
    if (done.has(s.key)) return;               // un geste déjà joué n'est pas rejoué (pas de doublon dans l'outil)
    running = true; hurry = false; document.body.classList.add('playing');
    gest.done = 0; gest.total = (store.get().gcount || {})[s.key] || GESTES[s.title] || 0; broadcast();
    try { await s.actions(api); } catch (e) { console.warn('Présentation : geste interrompu', e); toast('Geste non joué entièrement : le faire à la main si besoin.'); }
    done.add(s.key); store.set({ done: [...done], gcount: { ...(store.get().gcount || {}), [s.key]: gest.done } });
    gest.total = gest.done;
    running = false; hurry = false; document.body.classList.remove('playing');
    hideCursorSoon();
    broadcast(); if (!paused) place(true);
  }

  /* ---------- Légende (petite, déplaçable, repliable) et surligneur ---------- */
  function render() {
    const s = flat[idx]; if (!s) return;
    const c = P[s.ci];
    $('cChap').textContent = `${c.title} · ${s.si + 1}/${c.steps.length}`;
    $('cTitle').textContent = s.title;
    $('cText').innerHTML = s.text || '';
    $('cCount').textContent = `${idx + 1}/${flat.length}`;
    $('cPrev').disabled = idx === 0;
    $('barChap').textContent = c.title; $('barStep').textContent = s.title;
    [...$('dots').children].forEach((li, i) => { li.className = i < s.ci ? 'done' : i === s.ci ? 'now' : ''; });
    focusEl = null; docked = false; lastEl = undefined; gest.done = 0; gest.total = s.actions ? ((store.get().gcount || {})[s.key] || GESTES[s.title] || 0) : 0;
    place(true); broadcast();
  }
  function targetOf(s) {
    const d = D(); if (!d) return null;
    if (s.target) { let el = null; try { el = typeof s.target === 'function' ? s.target(d) : d.querySelector(s.target); } catch {} if (el && s.expand) el = el.closest(s.expand) || el; if (visible(el)) return el; }
    return visible(focusEl) ? focusEl : null;
  }
  // Le cadre suit sa zone à chaque image (défilement compris) ; il ne glisse en douceur que lorsqu'il change de zone,
  // et la légende ne se replace qu'à ce moment-là (plus de petits sauts pendant un défilement).
  let lastEl = null, glideT = null;
  function follow() {
    if (started && !paused && !hidden) {
      const s = flat[idx], el = s ? targetOf(s) : null;
      if (el !== lastEl) { lastEl = el; mark.classList.add('glide'); clearTimeout(glideT); glideT = setTimeout(() => mark.classList.remove('glide'), 450); place(false, true); }
      else if (el) place(false, false);
    }
    requestAnimationFrame(follow);
  }
  requestAnimationFrame(follow);
  function place(scroll, redock = true) {
    if (!started) return;
    const s = flat[idx]; if (!s) return;
    cap.hidden = hidden;
    if (paused) { mark.classList.remove('on'); return; }
    const el = targetOf(s);
    if (!el) { mark.classList.remove('on'); if (redock) dock(null); return; }
    if (scroll && !running) reveal(el);
    const fr = tool.getBoundingClientRect(), r = el.getBoundingClientRect(), pad = 6;
    const box = { x: fr.left + r.left - pad, y: Math.max(fr.top + 2, fr.top + r.top - pad), w: r.width + pad * 2, h: 0 };
    box.h = Math.min(fr.top + r.top + r.height + pad, fr.bottom - 2) - box.y;
    Object.assign(mark.style, { left: box.x + 'px', top: box.y + 'px', width: Math.max(0, box.w) + 'px', height: Math.max(0, box.h) + 'px' });
    mark.classList.toggle('on', !hidden && box.h > 4);
    if (redock) dock(box);
  }
  // La légende se range dans le coin qui masque le moins la zone surlignée (sauf si on l'a déplacée à la main).
  // Légende rangée dans la zone blanche de la barre latérale de l'outil (sous « Validation ») tant qu'elle est affichée :
  // elle ne bouge plus et ne masque rien. Sur « Mes opérations » (pas de barre latérale) : coin le moins gênant.
  function sideZone() {
    const d = D(); if (!d || workspaceShown()) return null;
    const steps = d.getElementById('steps'), aside = steps?.closest('aside'); if (!visible(steps) || !visible(aside)) return null;
    const fr = tool.getBoundingClientRect(), ar = aside.getBoundingClientRect(), sr = steps.getBoundingClientRect();
    const z = { x: fr.left + ar.left + 10, y: fr.top + sr.bottom + 14, w: ar.width - 20 }; z.h = fr.top + ar.bottom - 10 - z.y;
    return z.w >= 180 && z.h >= 120 ? z : null;
  }
  function dock(box) {
    if (hidden || cap.dataset.moved === '1') return;
    const z = sideZone();
    cap.classList.toggle('in-side', !!z);
    if (z) { Object.assign(cap.style, { left: z.x + 'px', top: z.y + 'px', width: z.w + 'px', maxHeight: z.h + 'px' }); return; }
    cap.style.width = ''; cap.style.maxHeight = '';
    if (running && docked) return;            // la légende ne saute pas d'un coin à l'autre pendant les gestes
    docked = true;
    const fr = tool.getBoundingClientRect(), m = 12, cw = cap.offsetWidth, ch = cap.offsetHeight;
    const corners = [[fr.right - cw - m, fr.bottom - ch - m], [fr.left + m, fr.bottom - ch - m], [fr.right - cw - m, fr.top + m], [fr.left + m, fr.top + m]];
    const over = ([x, y]) => !box ? 0 : Math.max(0, Math.min(x + cw, box.x + box.w) - Math.max(x, box.x)) * Math.max(0, Math.min(y + ch, box.y + box.h) - Math.max(y, box.y));
    const best = corners.find(c => over(c) === 0) || corners.slice().sort((a, b) => over(a) - over(b))[0];
    cap.style.left = best[0] + 'px'; cap.style.top = best[1] + 'px';
  }
  // Déplacer la légende à la souris (double-clic sur sa barre : retour au placement automatique).
  (() => {
    const h = $('cHead'); let sx = 0, sy = 0, ox = 0, oy = 0, drag = false;
    h.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; drag = true; h.setPointerCapture(e.pointerId); sx = e.clientX; sy = e.clientY; ox = cap.offsetLeft; oy = cap.offsetTop; });
    h.addEventListener('pointermove', e => { if (!drag) return; cap.dataset.moved = '1'; cap.style.left = Math.max(0, Math.min(innerWidth - cap.offsetWidth, ox + e.clientX - sx)) + 'px'; cap.style.top = Math.max(0, Math.min(innerHeight - 60, oy + e.clientY - sy)) + 'px'; });
    h.addEventListener('pointerup', () => { drag = false; });
    h.addEventListener('dblclick', () => { delete cap.dataset.moved; place(false); });
    $('cFold').addEventListener('click', () => { const f = cap.classList.toggle('folded'); $('cFold').textContent = f ? '+' : '–'; $('cFold').setAttribute('aria-label', f ? 'Déplier la légende' : 'Replier la légende'); place(false); });
  })();

  async function goTo(i, playIt) {
    if (running) { hurry = true; return; }
    idx = Math.max(0, Math.min(flat.length - 1, i)); store.set({ idx });
    render();
    if (playIt) { await play(flat[idx]); render(); }
  }
  function next() {
    if (paused) setPaused(false);
    if (running) { hurry = true; return; }
    if (idx === flat.length - 1) { openDemo(); return; } goTo(idx + 1, true);
  }
  function prev() { if (paused) setPaused(false); if (running) { hurry = true; return; } goTo(idx - 1, false); }
  // Mode manuel : pause (espace, bouton) ou clic ailleurs que sur la légende. Les gestes s'arrêtent entre deux gestes ;
  // « Reprendre » les continue là où ils en étaient, ou revient simplement sur la zone de l'étape.
  function setPaused(on) {
    if (!started || paused === on) return;
    paused = on; document.body.classList.toggle('manual', on);
    $('pauseBtn').textContent = on ? 'Reprendre' : 'Pause'; $('pauseBtn').setAttribute('aria-pressed', String(on));
    $('cPause').hidden = !on;
    if (on) { mark.classList.remove('on'); cursor.classList.add('fade'); }
    else { if (running) cursor.classList.remove('fade'); else place(true); }
    broadcast();
  }
  const togglePause = () => setPaused(!paused);
  function replay() { const s = flat[idx]; const done = new Set(store.get().done || []); done.delete(s.key); store.set({ done: [...done] }); play(s).then(render); }
  function toggleHide(force) { hidden = typeof force === 'boolean' ? force : !hidden; $('hide').setAttribute('aria-pressed', String(hidden)); $('hide').textContent = hidden ? 'Afficher' : 'Masquer'; place(false); }

  /* ---------- Minutage ---------- */
  const fmt = sec => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
  const plannedEnd = ci => P.slice(0, ci + 1).reduce((t, c) => t + (c.minutes || 0), 0) * 60;
  const total = P.reduce((t, c) => t + (c.minutes || 0), 0) * 60;
  function tick() {
    if (!started) return;
    const el = (Date.now() - startAt) / 1000, end = plannedEnd(flat[idx].ci);
    $('time').textContent = `${fmt(el)} / ${fmt(total)}`; $('time').classList.toggle('late', el > end);
  }

  /* ---------- Notes de l'orateur ---------- */
  function broadcast() {
    if (!chan || !started) return;
    const s = flat[idx], n = flat[idx + 1];
    const did = new Set(store.get().done || []).has(s.key);
    const anim = !s.actions ? 'aucune' : paused ? (running ? 'en pause (mode manuel)' : 'mode manuel') : running ? 'en cours' : did ? 'terminée' : 'à jouer (Suivant)';
    chan.postMessage({ type: 'state', anim, gDone: running ? gest.done : did ? gest.total : 0, gTotal: gest.total, paused, hasActions: !!s.actions, key: s.key, chap: P[s.ci].title, title: s.title, notes: s.notes || '', do: s.do || '', next: n ? `${P[n.ci].title} — ${n.title}` : 'Fin : questions, puis Démo → retirer les opérations', idx, count: flat.length, startAt, plannedEnd: plannedEnd(s.ci), total, running });
  }
  chan?.addEventListener('message', e => {
    const m = e.data || {};
    if (m.type === 'hello') broadcast(); else if (m.type === 'next') next(); else if (m.type === 'prev') prev(); else if (m.type === 'hide') toggleHide(); else if (m.type === 'replay') replay(); else if (m.type === 'pause') togglePause();
  });
  function openNotes() { const w = window.open('notes.html', 'qf_notes', 'width=780,height=680'); if (!w) toast('Fenêtre bloquée : autorise les fenêtres surgissantes pour ce site.'); }

  /* ---------- Envoi simulé : téléchargement et messagerie factices ---------- */
  function recipient() {
    try { for (const s of D().scripts) { const m = /PRESTATERRE_RECIPIENT_EMAIL\s*=\s*"([^"]+)"/.exec(s.textContent || ''); if (m) return m[1]; } } catch {}
    return 'adresse Prestaterre configurée dans l’outil';
  }
  const mailEsc = v => String(v ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  async function fakeSend() {
    const w = W(), d = D(), status = d.getElementById('sendStatus');
    if (typeof w.legalConsentsComplete === 'function' && !w.legalConsentsComplete()) { toast('Cocher d’abord les deux confirmations.'); return; }
    if (status) { status.className = 'send-status alert warn'; status.textContent = 'Préparation du dossier à joindre…'; }
    let zipName = 'Questionnaire_financier_demo.zip', subject = 'Questionnaire financier Prestaterre', body = '';
    try {
      const pack = await w.buildMailZipPackage(msg => { if (status) status.textContent = msg; });
      zipName = pack.zipName; subject = w.buildGmailSubject(pack.data); body = w.buildGmailBody(pack.data, pack.zipName, pack.picked);
    } catch (e) { console.warn('Présentation : paquet non construit, valeurs génériques', e); }
    // Téléchargement factice : aucun fichier n'est écrit (rien ne s'accumule d'une répétition à l'autre).
    const dl = $('fakeDl'); $('dlName').textContent = zipName; dl.hidden = false; dl.classList.remove('done'); await sleep(900); dl.classList.add('done');
    if (status) { status.className = 'send-status alert ok'; status.innerHTML = `<strong>Dossier prêt.</strong> Le fichier <code>${mailEsc(zipName)}</code> vient d’être téléchargé et Gmail s’ouvre avec le destinataire, l’objet et le message préremplis.<br><strong>Dernière étape :</strong> ajoutez simplement le ZIP téléchargé en pièce jointe puis cliquez sur Envoyer.`; }
    mailMode = { kind: 'single' };
    openMail(subject, body);
  }
  let mailMode = { kind: 'single' };
  function openMail(subject, body) {
    $('mTo').textContent = recipient(); $('mSubject').textContent = subject; $('mBody').textContent = body || '(message prérempli par le questionnaire)';
    $('mAttach').innerHTML = '<span class="m-drop">Glisser ici le ZIP téléchargé</span>'; $('mSent').hidden = true;
    $('mail').hidden = false;
    toast('Simulation : téléchargement et messagerie factices. Aucun fichier écrit, aucun e-mail envoyé.');
  }
  // Envoi groupé simulé : mêmes contenus que l'outil (ZIP groupé, objet « N opérations », message listant les opérations).
  async function fakeBatchSend() {
    const w = W(), d = D(), ids = [...d.querySelectorAll('[data-batch-op]:checked')].map(x => x.dataset.batchOp), status = d.getElementById('batchSendStatus');
    if (!ids.length) { toast('Cocher d’abord les opérations à envoyer.'); return; }
    if (status) status.textContent = 'Préparation des opérations…';
    let zipName = `Questionnaires_financiers_${ids.length}_operations.zip`, subject = `Questionnaire financier Prestaterre - ${ids.length} opérations`, body = '';
    try {
      const pack = await w.buildBatchMailZip(ids, m => { if (status) status.textContent = m; });
      zipName = pack.zipName; body = w.buildBatchMailBody(pack);
      for (const sc of d.scripts) { const m = /PRESTATERRE_MAIL_SUBJECT_PREFIX\s*=\s*"([^"]+)"/.exec(sc.textContent || ''); if (m) { subject = `${m[1]} - ${ids.length} opération${ids.length > 1 ? 's' : ''}`; break; } }
    } catch (e) { console.warn('Présentation : ZIP groupé non construit, valeurs génériques', e); }
    const dl = $('fakeDl'); $('dlName').textContent = zipName; dl.hidden = false; dl.classList.remove('done'); await sleep(900); dl.classList.add('done');
    if (status) { status.className = 'batch-send-status ok'; status.innerHTML = `ZIP groupé téléchargé : <strong>${mailEsc(zipName)}</strong>. Ajoutez-le au message avant envoi.`; }
    mailMode = { kind: 'batch', ids };
    openMail(subject, body);
  }
  async function attachZip() {
    const from = $('fakeDl').getBoundingClientRect(), to = $('mAttach').getBoundingClientRect();
    await moveCursor(from.left + 40, from.top + 22); ripple(); await sleep(250);
    await moveCursor(to.left + 70, to.top + 18); ripple();
    $('mAttach').innerHTML = `<span class="m-chip">🗜 ${mailEsc($('dlName').textContent)} <small>0 Ko</small></span>`; await sleep(300);
  }
  async function sendMail() {
    if ($('mAttach').querySelector('.m-drop')) await attachZip();
    const b = $('mSend').getBoundingClientRect(); await moveCursor(b.left + 30, b.top + b.height / 2); ripple();
    $('mSent').hidden = false; await sleep(1100);
    $('mail').hidden = true; $('fakeDl').hidden = true; hideCursorSoon(600);
    if (mailMode.kind === 'batch') {
      try { await W().markOperationsSent(mailMode.ids, 'groupé'); await W().renderWorkspace(); } catch (e) { console.warn('Présentation : marquage groupé non fait', e); }
      try { D().querySelector('#batchSendModal [data-batch-close]')?.click(); } catch {}
      toast(`Message envoyé (simulation). ${mailMode.ids.length} opérations marquées « Déjà envoyée ».`);
    } else {
      try { await W().markCurrentOperationSent('unitaire'); } catch (e) { console.warn('Présentation : marquage « envoyée » non fait', e); }
      toast('Message envoyé (simulation). L’opération est marquée « Déjà envoyée ».');
    }
  }
  $('mSend').addEventListener('click', () => sendMail());
  $('mAttach').addEventListener('click', () => attachZip());
  $('mClose').addEventListener('click', () => { $('mail').hidden = true; $('fakeDl').hidden = true; });
  api.fakeSend = fakeSend; api.fakeBatchSend = fakeBatchSend; api.sendMail = async () => { await gate(); await sendMail(); };

  // Garde-fous dans l'outil : envoi simulé, envoi groupé bloqué, alertes en bandeau (une alerte bloquerait la démonstration).
  function guardTool() {
    const d = D(), w = W(); if (!d || d.__qfGuard) return; d.__qfGuard = true;
    d.addEventListener('click', e => {
      if (e.target.closest?.('#submitBtn')) { e.preventDefault(); e.stopImmediatePropagation(); fakeSend(); return; }
      if (e.target.closest?.('#batchMailClientBtn, #batchGmailBtn')) { e.preventDefault(); e.stopImmediatePropagation(); fakeBatchSend(); }
    }, true);
    try { w.alert = msg => toast(String(msg)); } catch {}
    // (le cadre suit le défilement image par image : voir follow)
    // Un vrai clic (pas un geste joué, qui n'est pas « isTrusted ») dans l'outil : mode manuel. Molette pendant un geste : idem.
    d.addEventListener('pointerdown', e => { if (e.isTrusted && started) setPaused(true); }, true);
    d.addEventListener('wheel', e => { if (e.isTrusted && running) setPaused(true); }, { capture: true, passive: true });
    w.addEventListener('resize', () => place(false));
  }
  tool.addEventListener('load', () => { guardTool(); if (started) render(); });

  /* ---------- Opérations créées pendant la séance ---------- */
  function opsIndex() { const w = W(); try { return typeof w?.getLocalIndex === 'function' ? w.getLocalIndex() : JSON.parse(w.localStorage.getItem('prestaterre-finance-operations-v1') || '[]'); } catch { return []; } }
  function createdOps() { const base = new Set(store.get().baseline || []); return opsIndex().filter(o => o && o.id && !base.has(o.id)); }
  function openDemo() {
    const ops = started ? createdOps() : [];
    $('demoOps').textContent = !started ? 'La présentation n’a pas encore démarré.' : ops.length ? ops.map(o => [o.operationNumber, o.contractNumber, o.city].filter(Boolean).join(' · ') || 'Opération sans identification').join(' ; ') : 'Aucune.';
    $('purge').disabled = !ops.length; $('demoDlg').showModal();
  }
  async function purge() {
    const w = W(), ops = createdOps();
    if (!ops.length || typeof w?.purgeOperation !== 'function') { toast('Rien à retirer.'); return; }
    for (const o of ops) await w.purgeOperation(o.id);
    try { await w.renderWorkspace(); } catch {}
    store.set({ done: [] });
    $('demoDlg').close();
    toast(`${ops.length} opération${ops.length > 1 ? 's' : ''} de démonstration retirée${ops.length > 1 ? 's' : ''} de ce navigateur.`);
  }

  let toastT = null;
  function toast(t) { const el = $('toast'); el.textContent = t; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, 6000); }

  /* ---------- Démarrage ---------- */
  async function start() {
    for (let i = 0; i < 80 && typeof W()?.go !== 'function'; i++) await new Promise(r => setTimeout(r, 150));
    const prevState = store.get();
    const fresh = !prevState.startAt || Date.now() - prevState.startAt > 4 * 3600e3;
    if (fresh) store.set({ baseline: opsIndex().map(o => o.id), startAt: Date.now(), idx: 0, done: [] });
    startAt = store.get().startAt; idx = fresh ? 0 : Math.min(prevState.idx || 0, flat.length - 1);
    started = true; $('cover').hidden = true;
    if (fresh && !workspaceShown()) { try { await W().renderWorkspace(); } catch {} }
    clearInterval(timer); timer = setInterval(tick, 400);
    render(); tick();
  }
  function restart() { $('demoDlg').close(); started = false; clearInterval(timer); mark.classList.remove('on'); cap.hidden = true; $('cover').hidden = false; coverFoot(); }
  function coverFoot() {
    const s = store.get(); const live = s.startAt && Date.now() - s.startAt < 4 * 3600e3; const f = $('coverFoot');
    f.textContent = live ? `Séance en cours depuis ${new Date(s.startAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} : « Démarrer » reprend à l’étape ${(s.idx || 0) + 1}. ` : '';
    if (live) { const b = document.createElement('button'); b.type = 'button'; b.className = 'b-btn ghost'; b.textContent = 'Nouvelle séance'; b.onclick = () => { store.set({ startAt: 0, idx: 0, baseline: [], done: [] }); coverFoot(); }; f.append(b); }
  }

  P.forEach((c, i) => { const li = document.createElement('li'); li.title = `${c.title} (${c.minutes} min)`; li.onclick = () => started && goTo(flat.findIndex(s => s.ci === i), false); $('dots').append(li); });
  $('start').onclick = start;
  $('cNext').onclick = next; $('cPrev').onclick = prev; $('next').onclick = next; $('prev').onclick = prev;
  $('hide').onclick = () => toggleHide(); $('replay').onclick = replay;
  $('notesBtn').onclick = openNotes; $('demoBtn').onclick = openDemo;
  $('demoClose').onclick = () => $('demoDlg').close(); $('purge').onclick = purge; $('restart').onclick = restart;
  function onKey(e) {
    const t = e.target, tag = (t?.tagName || '').toLowerCase();
    if (!started || e.metaKey || e.ctrlKey || e.altKey || ['input', 'textarea', 'select'].includes(tag) || t?.isContentEditable) return;
    if (e.key === ' ' || e.key === 'p' || e.key === 'P') { e.preventDefault(); togglePause(); }
    else if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); next(); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); prev(); }
    else if (e.key === 'h' || e.key === 'H') toggleHide();
    else if (e.key === 'n' || e.key === 'N') openNotes();
  }
  document.addEventListener('keydown', onKey);
  // Clic ailleurs que sur la légende, la barre de commandes ou une fenêtre de la présentation : mode manuel.
  document.addEventListener('pointerdown', e => { if (!started || !e.isTrusted || e.target.closest('#cap, .bar, dialog, #mail, #fakeDl, #cover')) return; setPaused(true); }, true);
  $('pauseBtn').onclick = togglePause; $('cResume').onclick = () => setPaused(false);
  tool.addEventListener('load', () => { try { D().addEventListener('keydown', e => { if (D().activeElement === D().body || !D().activeElement) onKey(e); }); } catch {} });
  window.addEventListener('resize', () => place(false));
  if (/^(127\.0\.0\.1|localhost)$/.test(location.hostname)) window.__qfQA = { next, prev, goTo, get idx() { return idx; }, get running() { return running; }, flat, start };
  coverFoot();
})();
