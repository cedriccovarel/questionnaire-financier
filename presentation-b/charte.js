/* Présentation B v1.1.0 — charte CCIPC appliquée au questionnaire (dans l'iframe), sans toucher à index.html */
(function () {
  const MAP = [
    [/#173f35/gi,'#167C53'],[/#0f2f28|#12372f/gi,'#0E5236'],[/#0f342b/gi,'#11633F'],[/#245648/gi,'#1F8A5C'],
    [/#5d8a78/gi,'#4F9A78'],[/#315d4c/gi,'#167C53'],[/#4e6b5e/gi,'#3F6E5A'],[/#668478/gi,'#4F7D69'],
    [/#1f2937|#21302a|#203129/gi,'#191818'],[/#364b42/gi,'#2A2A2A'],[/#f5f8f6|#eef3f0/gi,'#FCFAFB'],
    [/#dceae2|#dce9e2/gi,'#DCEFE5'],[/#eef6f1/gi,'#EEF7F2'],[/rgba\(23,\s*63,\s*53/gi,'rgba(22,124,83'],
    [/Inter,ui-sans-serif,system-ui/g,'"Helvetica Neue",Helvetica,Arial,system-ui']
  ];
  const recolor = s => MAP.reduce((t,[a,b]) => t.replace(a,b), s);
  const EXTRA = `
  @media screen{
    body,button,input,select,textarea{font-family:"Helvetica Neue",Helvetica,Arial,sans-serif}
    aside{background:#167C53!important;color:#fff!important;border-right:0!important}
    .brand-logo-wrap{background:transparent!important;border:0!important;box-shadow:none!important;padding:4px 2px!important}
    .brand-logo-img{content:url("presentation-b/prestaterre_logo_white_traced.svg");max-height:58px}
    .ux-side-product{border-bottom-color:rgba(255,255,255,.22)!important}
    .ux-side-product span{color:rgba(255,255,255,.75)!important}
    .ux-side-product strong{color:#fff!important}.ux-side-product small{color:rgba(255,255,255,.7)!important}
    .step{color:rgba(255,255,255,.86)!important}
    .step b{background:rgba(255,255,255,.14)!important;color:#fff!important;border-color:rgba(255,255,255,.28)!important}
    .step:hover{background:rgba(255,255,255,.08)!important}
    .step.active{background:#fff!important;border-color:#fff!important;color:${window.__charteTexteNoir?"#191818":"#167C53"}!important;box-shadow:0 6px 16px rgba(0,0,0,.14)!important}
    .step.active b{background:#167C53!important;color:#fff!important;border-color:#167C53!important}
    .step.done{background:rgba(255,255,255,.10)!important;border-color:transparent!important;color:#fff!important}
    .step.done b{background:#fff!important;color:#167C53!important;border-color:#fff!important}
    .aside-note{border-top-color:rgba(255,255,255,.22)!important;color:rgba(255,255,255,.72)!important}
    .aside-note a{color:#fff!important}
    h1,.card h2,.final-detail-title{font-family:"Helvetica Neue",Helvetica,Arial,sans-serif;font-weight:700;color:#191818!important;letter-spacing:0!important}
    .subtitle,.card p.help{color:${window.__charteTexteNoir?"#191818":"#167C53"}!important}
    .ux-hero{background:#167C53!important;border-radius:0!important;box-shadow:none!important}
    .ux-hero h1{color:#fff!important}.ux-hero .subtitle{color:rgba(255,255,255,.88)!important}
    .ux-hero:after{display:none}
    .ux-hero-monogram{background:transparent!important;box-shadow:none!important;font-size:0!important;
      background-image:url("presentation-b/prestaterre_picto_white.svg")!important;background-size:contain!important;background-repeat:no-repeat!important;background-position:center!important}
    #progressBar{background:#167C53!important}
  }`;
  function apply(doc) {
    if (!doc || doc.getElementById('ccipc-charte')) return;
    doc.querySelectorAll('style').forEach(st => { st.textContent = recolor(st.textContent); });
    const s = doc.createElement('style'); s.id = 'ccipc-charte'; s.textContent = EXTRA; doc.head.appendChild(s);
    const TN = window.__charteTexteNoir; if (TN) TN.blackenDoc(doc);
    const fix = el => {
      if (el.nodeType !== 1) return;
      if (window.__charteTexteNoir) window.__charteTexteNoir.blackenEl(el);
      for (const a of ['style','fill','stroke']) { const v = el.getAttribute(a); if (v) { const r = recolor(v); if (r !== v) el.setAttribute(a, r); } }
    };
    const walk = root => { fix(root); root.querySelectorAll && root.querySelectorAll('[style],[fill],[stroke]').forEach(fix); };
    walk(doc.body);
    new MutationObserver(ms => ms.forEach(m => m.type === 'attributes' ? fix(m.target) : m.addedNodes.forEach(walk)))
      .observe(doc.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['style','fill','stroke'] });
  }
  const tool = document.getElementById('tool');
  const go = () => { try { apply(tool.contentDocument); } catch (e) { console.warn('charte', e); } };
  tool.addEventListener('load', go); if (tool.contentDocument && tool.contentDocument.readyState === 'complete') go();
})();
/* écran de présentation lui-même : vert CCIPC + Helvetica Neue */
(function () {
  const s = document.createElement('style');
  s.textContent = ':root{--ink:#167C53!important;--ink-soft:#3F6E5A!important;--leaf:#4F9A78!important;--mist:#FCFAFB!important}html,body,button{font-family:"Helvetica Neue",Helvetica,Arial,sans-serif!important}';
  document.head.appendChild(s); if (window.__charteTexteNoir) window.__charteTexteNoir.blackenDoc(document);
})();
