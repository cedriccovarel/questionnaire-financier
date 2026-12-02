/* Parcours guidé du questionnaire financier (v1.1.0) — contenu.
 * text : légende projetée (courte) ; do : ce que joue « Suivant » (notes de l'orateur) ; notes : ce qu'il faut dire.
 * actions(api) : gestes joués dans l'outil réel (curseur visible) ; target : zone surlignée après les gestes.
 * Toutes les valeurs et tous les documents sont FICTIFS. */
// Nombre de gestes de chaque étape (mesuré sur le parcours complet) : avancement de l'animation dans les notes.
window.PARCOURS_GESTES = {"Importer une liste d’opérations": 2, "Ouvrir une opération": 1, "Déjà rempli par la liste": 1, "Un seul geste à retenir": 1, "Déposer le DPGF": 3, "Surligner le montant, puis le lot": 9, "Les lignes retenues": 1, "Un tableur, formules comprises": 2, "Désigner les colonnes": 4, "Cocher les lignes à retenir": 6, "Plusieurs classeurs": 2, "Maîtrise d’œuvre : postes prêts à cocher": 6, "Valider la donnée": 1, "Travaux : tous les postes disponibles": 6, "Valider : la ligne rejoint le récapitulatif": 2, "Tout au même endroit": 1, "Corriger une catégorie": 1, "Le coût, par catégorie": 1, "Ce que représente le total": 3, "Des aides ont-elles été mobilisées ?": 3, "Une subvention en %": 5, "Par logement, et un prêt": 19, "La stratégie de financement": 1, "Tout vérifier sur une page": 2, "Deux confirmations, puis l’envoi": 3, "Joindre le ZIP et envoyer": 1, "L’opération est marquée envoyée": 2, "Une saisie en double": 6, "Le doublon est signalé": 1, "Supprimer la ligne en trop": 2, "D’autres opérations prêtes": 2, "Envoi groupé : choisir les opérations": 3, "Un seul ZIP, un seul message": 2};
(function () {
  const lastCard = (d, host, cls) => [...d.querySelectorAll(`${host} ${cls}`)].pop();
  const inCard = (host, cls, sel) => d => lastCard(d, host, cls)?.querySelector(sel);
  const pdfTokens = d => [...d.querySelectorAll('#dpgfPdfTextLayer .dpgf-pdf-token')];
  const rowWith = txt => d => [...d.querySelectorAll('#sheetGrid tbody tr')].find(tr => tr.innerText.includes(txt))?.querySelector('.sheetRowCheck');
  const opCard = code => d => [...d.querySelectorAll('.op-card')].find(c => c.innerText.includes(code));
  const aid = sel => inCard('#aidsBody', '.aid-card', sel);
  const manual = sel => inCard('#manualDrafts', '.manual-entry-card', sel);
  const recapSelect = txt => d => [...d.querySelectorAll('#financialRecapBody tr')].find(tr => tr.innerText.includes(txt))?.querySelector('.recapCategory');
  async function fillAid(api, { cat, pick, mode, value, count, status }) {
    await api.select(aid('.aidCat'), cat);
    await api.select(aid('.aidPick'), pick);
    if (mode) await api.click(aid(`.aid-mode button[data-mode="${mode}"]`), { after: 250 });
    await api.type(aid('.aidValue'), value);
    if (count) await api.type(aid('.aidLgtCount'), count);
    if (status) await api.select(aid('.aidLineStatus'), status);
  }

  window.PARCOURS = [
  {
    title: 'Pourquoi ce questionnaire', minutes: 1.5,
    steps: [
      { title: 'Ce que nous collectons',
        text: '<p><b>Ce qu’a coûté</b> chaque opération certifiée, et <b>comment elle a été financée</b>. Pour l’Observatoire : coût d’une opération performante, poids des aides.</p>',
        notes: '<p>Accroche : « Vous savez ce que coûte une opération performante ; nous voulons pouvoir le montrer, chiffres à l’appui, sans exposer vos données individuelles. »</p><p>Plan : une liste d’opérations importée, une opération remplie de bout en bout, l’envoi, les questions.</p>' },
      { title: 'Vos documents restent chez vous',
        text: '<p>Tout est traité <b>dans votre navigateur</b>. Rien ne part pendant la saisie ; les fichiers sources ne sont joints à l’envoi que si vous l’autorisez.</p>',
        notes: '<p>Point clé pour les directions financières et juridiques : traitement local, brouillons enregistrés dans le navigateur, consentement explicite à la transmission, fichier par fichier.</p>' }
    ]
  },
  {
    title: 'Mes opérations', minutes: 2.5,
    steps: [
      { title: 'Votre tableau de bord', target: '#workspaceHome .workspace-head',
        text: '<p>Une tuile par opération : avancement, état. Tout reste enregistré dans ce navigateur.</p>',
        notes: '<p>Barre d’actions : nouvelle opération, import d’une liste Excel, import d’un brouillon, envoi groupé.</p>' },
      { title: 'Importer une liste d’opérations', target: '#operationsGrid',
        text: '<p>Une liste Excel (contrat, n° d’opération, commune) crée toutes les opérations d’un coup.</p>',
        do: 'Suivant montre « Importer une liste Excel » et charge <code>Liste_operations_fictives.xlsx</code> : 3 opérations fictives apparaissent.',
        notes: '<p>Le fichier attend trois colonnes : Numéro de contrat, Numéro d’opération, Commune. Idéal pour un maître d’ouvrage qui a beaucoup d’opérations certifiées.</p>',
        actions: async api => {
          // Le bouton ouvre le sélecteur de fichiers du système : on le montre, puis on charge la liste fictive comme il le ferait.
          await api.point(await api.find('#importIdListHome')); api.tap();
          await api.W().parseIdentificationExcel(await api.fileOf('Liste_operations_fictives.xlsx'), true);
          await api.sleep(700); await api.point(await api.find('#operationsGrid'));
        } },
      { title: 'Ouvrir une opération', target: '#steps',
        text: '<p>« Continuer » ouvre le questionnaire de l’opération : six étapes, toujours visibles.</p>',
        do: 'Suivant clique « Continuer » sur OPE-099999.',
        notes: '<p>L’enregistrement est automatique (pastille en bas à droite). On peut revenir à n’importe quelle étape.</p>',
        actions: async api => { await api.click(d => opCard('OPE-099999')(d)?.querySelector('[data-open-op]'), { after: 1000 }); } }
    ]
  },
  {
    title: '1 · Identification', minutes: 1,
    steps: [
      { title: 'Déjà rempli par la liste', target: 'section[data-step="1"] .grid.three',
        text: '<p><b>Contrat</b>, <b>n° d’opération</b>, <b>commune</b> : de quoi rattacher le questionnaire sans ambiguïté. Le bouton <b>i</b> montre où les trouver.</p>',
        notes: '<p>Les numéros figurent sur les documents Prestaterre de l’opération. « Sauvegarder le brouillon » (en haut) produit un fichier à confier à un collègue.</p>',
        actions: async api => { await api.point(await api.find('section[data-step="1"] .grid.three')); } }
    ]
  },
  {
    title: '2 · Fonctionnement', minutes: 1,
    steps: [
      { title: 'Un seul geste à retenir', target: 'section[data-step="2"] .card',
        text: '<p>Dans vos documents, on désigne <b>un montant HT</b>, puis <b>le lot ou poste</b>, et on valide. En PDF, en Excel, ou à la main.</p>',
        do: 'Suivant clique « Suivant → » dans l’outil.',
        notes: '<p>Mode d’emploi intégré : les participants pourront y revenir seuls.</p>',
        actions: async api => { await api.click('#nextBtn', { after: 700 }); } }
    ]
  },
  {
    title: '3 · Données financières : PDF', minutes: 4,
    steps: [
      { title: 'Déposer le DPGF', target: '#dpgfDropZone',
        text: '<p>On dépose un ou plusieurs PDF. Un PDF scanné est lu par reconnaissance de caractères.</p>',
        do: 'Suivant passe à l’étape 3, choisit PDF et dépose <code>DPGF_fictif_Les_Tilleuls.pdf</code>.',
        notes: '<p>Le PDF est lu dans le navigateur, il n’est pas envoyé.</p>',
        actions: async api => {
          await api.click('#nextBtn', { after: 700 });
          await api.click('[data-finance-source="pdf"]');
          await api.drop('#dpgfFile', '#dpgfDropZone', 'DPGF_fictif_Les_Tilleuls.pdf'); await api.sleep(2200);
        } },
      { title: 'Surligner le montant, puis le lot', target: '.dpgf-pick-panel',
        text: '<p><b>1. Valeur HT</b> : un clic sur le montant. <b>2. Lot</b> : un clic sur le libellé. On classe, on ajoute.</p>',
        do: 'Suivant surligne « 701 400,00 € », puis « Lot 02 Gros œuvre », catégorie Travaux, et ajoute la ligne.',
        notes: '<p>On peut glisser sur plusieurs fragments, ou compléter un libellé avec Maj / Cmd. ⛶ Plein écran pour travailler confortablement.</p>',
        actions: async api => {
          const amountTok = d => pdfTokens(d).find(s => s.textContent.trim() === '701 400,00 €');
          await api.click(d => d.querySelectorAll('.dpgfPickMode[data-mode="amount"]')[1]);
          await api.click(amountTok, { pointer: true });
          await api.click(d => d.querySelectorAll('.dpgfPickMode[data-mode="lot"]')[1]);
          const a = amountTok(api.D()).getBoundingClientRect(), y = a.top + a.height / 2;
          const lots = pdfTokens(api.D()).filter(s => { const r = s.getBoundingClientRect(); return Math.abs(r.top + r.height / 2 - y) < 5 && r.right < a.left && /\S/.test(s.textContent); });
          for (let i = 0; i < lots.length; i++) await api.click(() => lots[i], { pointer: true, event: i ? { shiftKey: true } : {}, after: 250 });
          await api.select('#dpgfManualCategory', 'Travaux');
          await api.click('#addDpgfVisualEntry', { after: 700 });
        } },
      { title: 'Les lignes retenues', target: '#dpgfResultsWrap',
        text: '<p>Chaque ligne garde sa source (fichier, page). On choisit d’intégrer ou non, et d’autoriser la transmission du PDF.</p>',
        notes: '<p>« Tout intégrer » / « Tout exclure » ; la case de transmission du fichier est séparée : par défaut seuls les chiffres validés partent.</p>',
        actions: async api => { await api.point(await api.find('#dpgfResultsWrap')); } }
    ]
  },
  {
    title: '3 · Données financières : Excel', minutes: 4,
    steps: [
      { title: 'Un tableur, formules comprises', target: '#excelDropZone',
        text: '<p>On dépose un classeur (ou on colle un tableau). Les formules sont recalculées, toutes les feuilles sont lisibles.</p>',
        do: 'Suivant choisit Excel et dépose <code>DPGF_fictif_Les_Tilleuls.xlsx</code>.',
        notes: '<p>Le classeur fictif a deux feuilles (travaux, honoraires) : la liste « Feuille du classeur » permet de passer de l’une à l’autre.</p>',
        actions: async api => {
          await api.click('[data-finance-source="excel"]');
          await api.drop('#excelFileInput', '#excelDropZone', 'DPGF_fictif_Les_Tilleuls.xlsx'); await api.sleep(1800);
        } },
      { title: 'Désigner les colonnes', target: '#sheetAutoModePanel',
        text: '<p><b>Lignes automatiques</b> : un clic dans la colonne <b>Montant</b>, un clic dans la colonne <b>Lot</b>.</p>',
        do: 'Suivant désigne la colonne F (montant) puis la colonne B (lot).',
        notes: '<p>Autre méthode pour les tableaux non structurés : « Surlignage manuel », comme dans le PDF.</p>',
        actions: async api => {
          await api.click(d => d.querySelector('.excelMarkMode[data-mode="amount"]'));
          await api.click(d => d.querySelector('#sheetGrid td.sheet-cell.numeric[data-c="5"]'));
          await api.click(d => d.querySelector('.excelMarkMode[data-mode="lot"]'));
          await api.click(d => [...d.querySelectorAll('#sheetGrid td.sheet-cell[data-c="1"]')].find(c => /TOTAL LOT 01/.test(c.textContent)));
        } },
      { title: 'Cocher les lignes à retenir', target: '#sheetAllocationsPanel',
        text: '<p>Une case par ligne : on coche les totaux de lots à retenir, autant qu’on veut. Ils s’ajoutent au fur et à mesure.</p>',
        do: 'Suivant coche les totaux des lots 01, 03, 05, 06 et 13.',
        notes: '<p>Le lot 02 a déjà été saisi depuis le PDF : ne pas le cocher ici (sinon doublon, signalé dans le récapitulatif).</p>',
        actions: async api => {
          for (const l of ['TOTAL LOT 01', 'TOTAL LOT 03', 'TOTAL LOT 05', 'TOTAL LOT 06', 'TOTAL LOT 13']) await api.check(rowWith(l));
          await api.point(await api.find('#sheetAllocationsPanel'));
        } },
      { title: 'Plusieurs classeurs', target: '#excelFilesList',
        text: '<p>On peut charger plusieurs classeurs : chacun s’affiche, se décharge ou se supprime.</p>',
        do: 'Suivant dépose un second classeur, <code>Avenants_fictifs_Les_Tilleuls.xlsx</code>.',
        notes: '<p>« Décharger » retire le fichier mais garde les lignes validées ; « Supprimer » retire aussi les lignes qui en viennent.</p>',
        actions: async api => { await api.drop('#excelFileInput', '#excelDropZone', 'Avenants_fictifs_Les_Tilleuls.xlsx'); await api.sleep(1200); await api.point(await api.find('#excelFilesList')); } }
    ]
  },
  {
    title: '3 · Saisie manuelle', minutes: 3,
    steps: [
      { title: 'Maîtrise d’œuvre : postes prêts à cocher', target: d => lastCard(d, '#manualDrafts', '.manual-entry-card'),
        text: '<p>Ce qui n’est dans aucun document se saisit ici : une catégorie, un ou plusieurs postes, un montant.</p>',
        do: 'Suivant choisit Manuel, ajoute une donnée, catégorie Maîtrise d’œuvre, ouvre la liste des postes, coche le premier, saisit 182 000 €.',
        notes: '<p>Les listes de postes sont les mêmes pour tous : c’est ce qui rend les opérations comparables.</p>',
        actions: async api => {
          await api.click('[data-finance-source="manual"]');
          await api.click('#addManualDraft');
          await api.select(manual('.manualCategory'), 'Maîtrise d\'œuvre');
          await api.click(manual('.manual-multiselect summary'), { after: 900 });
          await api.check(manual('.manualPostCheck'));
          await api.type(manual('.manualAmount'), '182000');
        } },
      { title: 'Valider la donnée', target: '#manualFinanceBlock',
        text: '<p>Validée, la ligne rejoint le récapitulatif.</p>',
        actions: async api => { await api.click(manual('.validateManualDraft'), { after: 600 }); } },
      { title: 'Travaux : tous les postes disponibles', target: d => lastCard(d, '#manualDrafts', '.manual-entry-card'),
        text: '<p>En travaux, la liste suit les lots habituels, par grande famille. Plusieurs postes peuvent partager un montant.</p>',
        do: 'Suivant ajoute une donnée Travaux, ouvre la liste (tous les postes), coche « Désamiantage et déplombage » et saisit 45 000 €. La liste reste ouverte : la faire défiler en la commentant.',
        notes: '<p>Faire défiler la liste ouverte pour montrer l’étendue des postes. « Autre poste / précision libre » si rien ne convient.</p>',
        actions: async api => {
          await api.click('#addManualDraft');
          await api.select(manual('.manualCategory'), 'Travaux');
          await api.click(manual('.manual-multiselect summary'), { after: 1400 });
          await api.check(d => [...(lastCard(d, '#manualDrafts', '.manual-entry-card')?.querySelectorAll('.manualPostCheck') || [])].find(c => /D[ée]samiantage/.test(c.value)));
          await api.type(manual('.manualAmount'), '45000');
          await api.point(await api.find(manual('.manual-multiselect-panel')));
        } },
      { title: 'Valider : la ligne rejoint le récapitulatif', target: '#financialRecapWrap',
        text: '<p>Deux postes manuels validés : maîtrise d’œuvre et désamiantage.</p>',
        do: 'Suivant valide la donnée Travaux.',
        actions: async api => { await api.click(manual('.validateManualDraft'), { after: 700 }); await api.point(await api.find('#financialRecapWrap')); } },
      { title: 'Une saisie en double', target: '#financialRecapDupAlert',
        text: '<p>Erreur fréquente : une ligne déjà reprise du PDF est ressaisie à la main. L’outil la repère aussitôt.</p>',
        do: 'Suivant ressaisit à la main « Lot 02 Gros œuvre », 701 400 € (déjà saisi depuis le PDF) et valide.',
        notes: '<p>Même lot et même montant = « Doublon probable » ; même montant sur un autre lot = « Montant identique ». Rien n’est supprimé automatiquement.</p>',
        actions: async api => {
          await api.click('#addManualDraft');
          await api.select(manual('.manualCategory'), 'Travaux');
          await api.click(manual('.manual-multiselect summary'), { after: 500 });
          await api.type(manual('.manualCustomPost'), 'Lot 02 Gros œuvre');
          await api.type(manual('.manualAmount'), '701400');
          await api.click(manual('.validateManualDraft'), { after: 800 });
          await api.point(await api.find('#financialRecapDupAlert'));
        } }
    ]
  },
  {
    title: '3 · Récapitulatif', minutes: 2,
    steps: [
      { title: 'Le doublon est signalé', target: d => d.querySelector('#financialRecapBody tr.recap-row-dup'),
        text: '<p>Les deux lignes en cause sont marquées « Doublon probable » dans le récapitulatif.</p>',
        actions: async api => { await api.point(await api.find(d => d.querySelector('#financialRecapBody tr.recap-row-dup'))); } },
      { title: 'Supprimer la ligne en trop', target: '#financialRecapWrap',
        text: '<p>Un clic sur <b>×</b> retire la ligne en trop. L’alerte disparaît, le total est corrigé.</p>',
        do: 'Suivant supprime la ligne saisie à la main (×).',
        notes: '<p>Une ligne ne se supprime que par son ×, jamais automatiquement : si les deux montants sont justifiés (deux tranches), on les garde.</p>',
        actions: async api => { await api.click(d => (d => [...d.querySelectorAll('#financialRecapBody tr')].find(tr => tr.dataset.key?.startsWith('manual:') && /Lot 02 Gros/.test(tr.innerText)))(d)?.querySelector('.recap-delete'), { after: 800 }); await api.point(await api.find('#financialRecapWrap')); } },
      { title: 'Corriger une catégorie', target: recapSelect('TOTAL LOT 01'), expand: 'tr',
        text: '<p>Une ligne mal classée se corrige ici, sans la ressaisir. Une ligne ne se supprime que par son <b>×</b>.</p>',
        do: 'Suivant reclasse la ligne « Installation de chantier » en « Autres ».',
        notes: '<p>Exemple : des frais d’installation de chantier qu’on préfère sortir des travaux.</p>',
        actions: async api => { await api.select(recapSelect('TOTAL LOT 01'), 'Autres'); } }
    ]
  },
  {
    title: '4 · Contrôle', minutes: 2.5,
    steps: [
      { title: 'Le coût, par catégorie', target: 'section[data-step="4"] .card',
        text: '<p>Total, travaux, maîtrise d’œuvre, études, foncier… calculés à partir des seules lignes validées.</p>',
        do: 'Suivant passe à l’étape 4.',
        actions: async api => { await api.click('#nextBtn', { after: 900 }); } },
      { title: 'Ce que représente le total', target: '#coverage', expand: '.grid',
        text: '<p>Totalité ou partie du coût ? Postes manquants ? Coût final connu ? On qualifie le chiffre.</p>',
        do: 'Suivant répond « Une partie seulement », « Oui », et note « Assurance dommages-ouvrage ».',
        notes: '<p>Mieux vaut un questionnaire partiel bien qualifié qu’un total faux.</p>',
        actions: async api => {
          await api.select('#coverage', 'Une partie seulement du coût de l\'opération');
          await api.select('#missingKnown', 'yes');
          await api.type('#missingComment', 'Assurance dommages-ouvrage');
        } }
    ]
  },
  {
    title: '5 · Aides mobilisées', minutes: 3.5,
    steps: [
      { title: 'Des aides ont-elles été mobilisées ?', target: '#aidsStatus', expand: '.grid',
        text: '<p>Oui, en cours, non, non connu. Le nombre de logements sert aux montants par logement.</p>',
        do: 'Suivant passe à l’étape 5, répond Oui, 24 logements.',
        actions: async api => { await api.click('#nextBtn', { after: 900 }); await api.select('#aidsStatus', 'yes'); await api.type('#aidsDwellings', '24'); } },
      { title: 'Une subvention en %', target: d => lastCard(d, '#aidsBody', '.aid-card'),
        text: '<p>Catégorie, dispositif, montant en <b>€</b>, en <b>%</b> ou en <b>€ par logement</b>, et un statut.</p>',
        do: 'Suivant saisit : Subventions › Région, 5 % du montant travaux, Accordée.',
        notes: '<p>41 dispositifs classés par porteur (Europe, État, Région…). Absent ? « Autre dispositif » avec son nom.</p>',
        actions: async api => { await fillAid(api, { cat: 'sub', pick: 'region', mode: 'pct', value: '5', status: 'Accordée' }); } },
      { title: 'Par logement, et un prêt', target: d => lastCard(d, '#aidsBody', '.aid-card'),
        text: '<p>Aides à la pierre en € par logement ; un prêt ne réduit pas le coût : il est compté à part.</p>',
        do: 'Suivant ajoute : subvention PLAI 10 000 € / logt × 8 ; prêt PLUS 1 200 000 €, Demandée ; CEE 18 000 €, Estimée.',
        notes: '<p>Des avertissements apparaissent pour les cumuls connus (ex. prêt Adaptéo et Fonds Chaleur). Marges locales : saisie spéciale (taux de majoration de loyer).</p>',
        actions: async api => {
          await api.click('#addAid'); await fillAid(api, { cat: 'sub', pick: 'ap_plai', mode: 'lgt', value: '10000', count: '8', status: 'Accordée' });
          await api.click('#addAid'); await fillAid(api, { cat: 'pret', pick: 'pret_plus', mode: 'eur', value: '1200000', status: 'Demandée' });
          await api.click('#addAid'); await fillAid(api, { cat: 'cee', pick: 'cee', mode: 'eur', value: '18000', status: 'Estimée / à confirmer' });
        } },
      { title: 'La stratégie de financement', target: '#aidStrategy',
        text: '<p>Part des aides, part sécurisée, porteurs, plan de financement : recalculés à chaque saisie.</p>',
        actions: async api => { await api.point(await api.find('#aidStrategy')); } }
    ]
  },
  {
    title: '6 · Validation et envoi', minutes: 3,
    steps: [
      { title: 'Tout vérifier sur une page', target: '#finalSummary',
        text: '<p>Synthèse des coûts et des aides. Le n° SIAP est proposé quand des financements agréés sont saisis.</p>',
        do: 'Suivant passe à l’étape 6.',
        actions: async api => { await api.click('#nextBtn', { after: 1000 }); await api.point(await api.find('#finalSummary')); } },
      { title: 'Deux confirmations, puis l’envoi', target: '#legalConsentCard',
        text: '<p>On confirme être habilité à transmettre et avoir lu la notice. L’envoi prépare un ZIP et ouvre la messagerie.</p>',
        do: 'Suivant coche les deux cases et clique « Préparer et envoyer par e-mail » : téléchargement et messagerie simulés.',
        notes: '<p>Le ZIP contient le bilan PDF, le tableau CSV, le fichier JSON et les fichiers sources autorisés.</p>',
        actions: async api => {
          await api.check('#authorityConfirm'); await api.check('#privacyConfirm');
          await api.click('#submitBtn', { after: 300 });
          for (let i = 0; i < 50 && document.getElementById('mail').hidden; i++) await new Promise(r => setTimeout(r, 200));
        } },
      { title: 'Joindre le ZIP et envoyer',
        text: '<p>Destinataire, objet et message sont préremplis. On joint le ZIP téléchargé, on envoie.</p>',
        do: 'Suivant glisse le ZIP dans le message et clique Envoyer (simulation : aucun e-mail).',
        notes: '<p>En vrai : Gmail s’ouvre (ou la messagerie de l’ordinateur). Seul geste manuel : joindre le ZIP.</p>',
        actions: async api => { if (!document.getElementById('mail').hidden) await api.sendMail(); } }
    ]
  },
  {
    title: 'Après l’envoi · Envoi groupé · Questions', minutes: 2,
    steps: [
      { title: 'L’opération est marquée envoyée', target: opCard('OPE-099999'),
        text: '<p>La tuile passe en « Déjà envoyée ». Le crayon permet de corriger ; il faudra alors renvoyer.</p>',
        do: 'Suivant clique « Enregistrer et revenir ».',
        actions: async api => { await api.click('#nextBtn', { after: 1200 }); await api.point(await api.find(opCard('OPE-099999'))); } },
      { title: 'D’autres opérations prêtes', target: '#operationsGrid',
        text: '<p>Deux autres opérations sont « Prêtes à envoyer » (ici reprises de brouillons).</p>',
        do: 'Suivant importe deux brouillons fictifs prêts à l’envoi : OPE-099996 et OPE-099995.',
        notes: '<p>« Importer un brouillon » reprend un fichier .ptdraft ou le JSON du questionnaire, par exemple préparé par un collègue.</p>',
        actions: async api => {
          await api.point(await api.find('#importDraftBtn')); api.tap();
          for (const f of ['Brouillon_fictif_OPE-099996.json', 'Brouillon_fictif_OPE-099995.json']) { await api.W().importDraftFile(await api.fileOf(f)); await api.sleep(500); }
          await api.point(await api.find('#operationsGrid'));
        } },
      { title: 'Envoi groupé : choisir les opérations', target: '#batchSendModal .workspace-modal-card',
        text: '<p>« Envoyer par mail » liste les opérations prêtes ; on coche celles à envoyer ensemble.</p>',
        do: 'Suivant ouvre l’envoi groupé et coche les deux opérations prêtes.',
        notes: '<p>Seules les opérations avec données financières et les deux confirmations sont cochables ; les opérations déjà envoyées sont grisées.</p>',
        actions: async api => {
          await api.click('#batchSendBtn', { after: 900 });
          for (const code of ['OPE-099996', 'OPE-099995']) await api.check(d => [...d.querySelectorAll('[data-batch-op]')].find(c => !c.disabled && (c.closest('label, tr, li, div')?.innerText || '').includes(code)));
        } },
      { title: 'Un seul ZIP, un seul message', target: '#batchSendModal .workspace-modal-card',
        text: '<p>Un ZIP regroupe les dossiers ; le message liste les opérations incluses.</p>',
        do: 'Suivant clique « Gmail » : téléchargement et messagerie simulés, puis joint le ZIP et envoie.',
        actions: async api => {
          await api.click('#batchGmailBtn', { after: 300 });
          for (let i = 0; i < 50 && document.getElementById('mail').hidden; i++) await new Promise(r => setTimeout(r, 200));
          await api.sleep(1200);
          if (!document.getElementById('mail').hidden) await api.sendMail();
        } },
      { title: 'Merci. Vos questions ?', target: '#operationsGrid',
        text: '<p>Les opérations envoyées sont grisées « Déjà envoyée » dans Mes opérations.</p>',
        notes: '<p>Fin : menu Démo → « Retirer ces opérations de ce navigateur ».</p>' }
    ]
  }
  ];
})();
