/* Parcours guidé du questionnaire financier — contenu (texte projeté, action de l'orateur, notes orateur).
 * Chaque étape : target = sélecteur dans l'outil réel (surligné) ; need = état à préparer :
 *   'workspace' (écran Mes opérations), un numéro d'étape 1–6 (une opération doit être ouverte) ;
 * source = mode de l'étape 3 (pdf / excel / manual). Valeurs de démonstration : toutes FICTIVES. */
window.PARCOURS = [
{
  title: 'Pourquoi ce questionnaire', minutes: 2,
  steps: [
    { title: 'Ce que nous collectons, et pourquoi',
      text: '<p>Pour chaque opération certifiée : <b>ce qu’elle a coûté</b> et <b>comment elle a été financée</b>.</p><p>Ces données alimentent l’Observatoire : coût d’une opération performante, poids des aides, stratégies de financement.</p>',
      notes: '<p>Accroche : « Vous savez ce que coûte une opération performante ; nous, nous voulons pouvoir le montrer, chiffres à l’appui, sans exposer vos données individuelles. »</p><p>Annoncer le plan : 6 étapes, une opération fictive remplie en direct, l’envoi, puis les questions.</p>' },
    { title: 'Vos documents restent chez vous',
      text: '<p>Tout est traité <b>dans votre navigateur</b>. Aucun document n’est envoyé pendant la saisie.</p><p>Les fichiers sources ne partent qu’à l’envoi final, et seulement si vous l’autorisez, fichier par fichier.</p>',
      notes: '<p>Point clé pour le public (direction financière, juridique) : traitement local, brouillons enregistrés dans le navigateur, consentement explicite à la transmission. Le lien « Confidentialité des données financières » ouvre la notice.</p>' }
  ]
},
{
  title: 'Mes opérations', minutes: 2,
  steps: [
    { target: '#workspaceHome .workspace-head', need: 'workspace',
      title: 'Un tableau de bord de vos opérations',
      text: '<p>Une tuile par opération : avancement, état (« Prête à envoyer », « Déjà envoyée »…).</p><p>Tout reste enregistré dans ce navigateur : vous pouvez fermer et reprendre plus tard.</p>',
      notes: '<p>Montrer la barre d’actions : Nouvelle opération, Importer une liste Excel (création de plusieurs opérations à partir d’une liste de contrats), Importer un brouillon (fichier .ptdraft ou JSON), Envoyer par mail (envoi groupé).</p>' },
    { target: '#importIdListHome', need: 'workspace',
      title: 'Plusieurs opérations d’un coup',
      text: '<p>Une liste Excel de contrats et d’opérations crée toutes les tuiles en une fois.</p>',
      notes: '<p>Utile pour les maîtres d’ouvrage qui ont beaucoup d’opérations certifiées. Ne pas faire la démonstration ici (fichier client).</p>' },
    { target: '#newOperationBtn', need: 'workspace',
      title: 'On crée une opération',
      text: '<p>Une opération = un questionnaire.</p>',
      do: 'Clique <b>+ Nouvelle opération</b>.',
      notes: '<p>On va remplir en direct l’opération fictive « Résidence Les Tilleuls » : 24 logements collectifs neufs, Ville-Fictive.</p>' }
  ]
},
{
  title: '1 · Identification', minutes: 2,
  steps: [
    { target: '#steps', need: 1,
      title: 'Six étapes, toujours visibles',
      text: '<p>Identification, fonctionnement, données financières, contrôle, aides, validation.</p><p>La barre de progression se remplit au fil de la saisie.</p>',
      notes: '<p>On peut revenir à n’importe quelle étape ; l’enregistrement est automatique (pastille en bas à droite).</p>' },
    { target: 'section[data-step="1"] .grid.three', need: 1,
      title: 'Trois informations suffisent',
      text: '<p><b>N° de contrat</b>, <b>n° d’opération</b>, <b>commune</b> : de quoi rattacher sans ambiguïté le questionnaire à l’opération certifiée.</p><p>Le bouton <b>i</b> montre où trouver chaque numéro.</p>',
      do: 'Saisir <code>00099999</code> · <code>OPE-099999</code> · <code>Ville-Fictive</code> (valeurs fictives). Cliquer un <b>i</b> pour montrer l’aide.',
      notes: '<p>Les numéros figurent sur les documents Prestaterre de l’opération (contrat, rapport). Sans eux, impossible de rattacher les chiffres : insister.</p>' },
    { target: '#operationContext', need: 1,
      title: 'Brouillon portable',
      text: '<p>« Sauvegarder le brouillon » produit un fichier à réimporter ailleurs ou à confier à un collègue.</p>',
      notes: '<p>Cas d’usage : le questionnaire est commencé par l’assistant de programme et terminé par le responsable financier sur un autre poste.</p>' }
  ]
},
{
  title: '2 · Fonctionnement', minutes: 2,
  steps: [
    { target: 'section[data-step="2"] .card', need: 2,
      title: 'Un seul geste à retenir',
      text: '<p>Dans vos documents (DPGF, marchés, bilans), on désigne <b>un montant HT</b> puis <b>le lot ou poste</b> correspondant, et on valide.</p><p>Deux façons de le faire : <b>PDF</b> ou <b>Excel / copier-coller</b>. Une saisie manuelle complète si besoin.</p>',
      notes: '<p>Cette étape est un mode d’emploi intégré : les participants pourront y revenir seuls. Ne pas la lire en entier, passer à la pratique.</p>' }
  ]
},
{
  title: '3 · Données financières : PDF', minutes: 6,
  steps: [
    { target: '.finance-toggle', need: 3, source: 'pdf',
      title: 'Trois sources possibles',
      text: '<p><b>PDF</b>, <b>Excel</b> ou <b>Manuel</b> : on peut les combiner. Tout ce qui est validé arrive dans un récapitulatif unique.</p>',
      notes: '<p>Commencer par le PDF : c’est le cas le plus fréquent (DPGF signés, décomptes).</p>' },
    { target: '#dpgfDropZone', need: 3, source: 'pdf',
      title: 'Déposer le DPGF',
      text: '<p>On glisse un ou plusieurs PDF. Un PDF scanné peut être lu par reconnaissance de caractères (OCR).</p>',
      do: 'Menu <b>Démo</b> → glisser <code>DPGF_fictif_Les_Tilleuls.pdf</code> dans la zone de dépôt.',
      notes: '<p>Rappeler : le PDF est lu dans le navigateur, il n’est pas envoyé. La case de transmission du fichier est séparée (voir plus loin).</p>' },
    { target: '.dpgf-pick-panel', fallback: '#dpgfAnalysisPanel', need: 3, source: 'pdf',
      title: 'Surligner le montant, puis le lot',
      text: '<p><b>1. Valeur HT</b> : un clic sur le montant.</p><p><b>2. N° / nom du lot</b> : un clic sur le libellé.</p><p>On choisit la <b>catégorie</b> (travaux, maîtrise d’œuvre, études…) et on ajoute la donnée.</p>',
      do: 'Plein écran (⛶) si besoin. Surligner <b>Lot 02 – Gros œuvre</b> et son total, catégorie <b>Travaux</b>, <b>Ajouter cette donnée</b>. Refaire avec 1 ou 2 autres lots.',
      notes: '<p>Montrer qu’on peut glisser sur plusieurs fragments, ou compléter un libellé avec Maj / Ctrl / Cmd. Un commentaire peut accompagner la ligne.</p><p>Si un clic tombe à côté : « Effacer » à côté de la sélection.</p>' },
    { target: '#attachDpgfConsent', expand: 'label', need: 3, source: 'pdf',
      title: 'Joindre ou non le PDF',
      text: '<p>Par défaut, seuls les chiffres validés sont transmis. Cocher cette case autorise à joindre aussi le PDF à l’envoi.</p>',
      notes: '<p>Le joindre facilite la vérification par Prestaterre ; ce n’est pas obligatoire.</p>' }
  ]
},
{
  title: '3 · Données financières : Excel', minutes: 4,
  steps: [
    { target: '#excelDropZone', need: 3, source: 'excel',
      title: 'Un tableur ou un copier-coller',
      text: '<p>On dépose un fichier Excel, ou on colle un tableau copié depuis n’importe quel tableur. Les formules sont recalculées.</p>',
      do: 'Menu <b>Démo</b> → glisser <code>DPGF_fictif_Les_Tilleuls.xlsx</code>.',
      notes: '<p>Le fichier fictif contient deux feuilles (travaux, honoraires) : montrer le choix de la feuille.</p>' },
    { target: '#sheetGridPanel', fallback: '#excelDropZone', need: 3, source: 'excel',
      title: 'Désigner les colonnes, ou surligner',
      text: '<p><b>Lignes automatiques</b> : on désigne la colonne <b>Montant</b> et la colonne <b>Lot</b>, toutes les lignes sont proposées.</p><p><b>Surlignage manuel</b> : on sélectionne des cellules, le total s’affiche, on valide.</p>',
      do: 'Feuille « Honoraires et études » : colonne B = Montant, colonne A = Lot, catégorie Maîtrise d’œuvre ou Études, puis valider.',
      notes: '<p>Le mode surlignage sert aux tableaux non structurés (sous-totaux, cellules fusionnées). La case de transmission du fichier Excel existe aussi.</p>' }
  ]
},
{
  title: '3 · Saisie manuelle et récapitulatif', minutes: 2,
  steps: [
    { target: '#manualFinanceBlock', need: 3, source: 'manual',
      title: 'Ce qui n’est dans aucun document',
      text: '<p>Foncier, assurances, frais financiers… se saisissent à la main, poste par poste.</p>',
      do: 'Facultatif : <b>+ Ajouter une donnée</b> → Foncier / acquisition, <code>350 000</code>.',
      notes: '<p>Les listes de postes sont les mêmes pour tous : c’est ce qui rend les opérations comparables entre elles.</p>' },
    { target: '#financialRecapTotal', expand: '.card', need: 3,
      title: 'Un récapitulatif unique',
      text: '<p>Toutes les lignes validées, quelle que soit leur source. Les doublons probables sont signalés.</p><p>Une ligne ne se supprime que par son <b>×</b>.</p>',
      notes: '<p>Si le récapitulatif est vide, c’est qu’aucune donnée n’a encore été validée : revenir au PDF.</p>' }
  ]
},
{
  title: '4 · Contrôle', minutes: 3,
  steps: [
    { target: 'section[data-step="4"] .card', need: 4,
      title: 'Le coût de l’opération, par catégorie',
      text: '<p>Montant total, travaux, maîtrise d’œuvre, études, foncier, assurances, autres : calculés à partir des seules lignes validées.</p>',
      notes: '<p>Faire remarquer la cohérence : le total travaux du DPGF fictif est de 2 169 040 € HT si tous les lots ont été repris.</p>' },
    { target: '#coverage', need: 4,
      title: 'Ce que représente le total',
      text: '<p>La <b>totalité</b> du coût ou <b>une partie</b> seulement ? Des postes connus restent-ils à ajouter ? Un montant final est-il connu ?</p><p>Ces réponses évitent de comparer une opération complète à une opération partielle.</p>',
      do: 'Choisir « Une partie seulement du coût de l’opération », puis « Oui » à la question suivante et noter « Assurance dommages-ouvrage ».',
      notes: '<p>Message : mieux vaut un questionnaire partiel bien qualifié qu’un total faux.</p>' }
  ]
},
{
  title: '5 · Aides mobilisées', minutes: 4,
  steps: [
    { target: '#aidsStatus', need: 5,
      title: 'Des aides ont-elles été mobilisées ?',
      text: '<p>Oui, en cours, non, non connu. Le nombre de logements permet les montants par logement.</p>',
      do: 'Choisir <b>Oui</b>, nombre de logements <code>24</code>.',
      notes: '<p>« En cours / prévues » ouvre aussi la saisie : les aides demandées ou estimées sont précieuses.</p>' },
    { target: '#aidsBlock', fallback: '#aidsStatus', expand: null, need: 5,
      title: 'Une aide = catégorie, dispositif, montant',
      text: '<p>Sept catégories : subventions, primes énergie (CEE), prêts aidés, avantages fiscaux, tiers-financement, recettes, autre.</p><p>Le montant se saisit en <b>€</b>, en <b>%</b> (des travaux, du coût total, d’une assiette) ou en <b>€ par logement</b>. Chaque aide a un statut : versée, accordée, demandée, estimée.</p>',
      do: 'Exemples fictifs : Subventions › Région, <code>5</code> % des travaux, Accordée · Subventions › Aides à la pierre – subvention PLAI, <code>10 000</code> € / logt × <code>8</code> · Prêts › Prêt PLUS, <code>1 200 000</code> €, Demandée · CEE <code>18 000</code> €, Estimée.',
      notes: '<p>Le catalogue compte 41 dispositifs classés par porteur (Europe, État, Région…). Absent de la liste ? « Autre dispositif » avec son nom et son porteur.</p><p>Marges locales bonifiées : saisie particulière (taux de majoration de loyer, motif, territoire).</p><p>Des avertissements apparaissent pour les cumuls connus (ex. prêt Adaptéo et Fonds Chaleur).</p>' },
    { target: '#aidStrategy', need: 5,
      title: 'La stratégie de financement se lit seule',
      text: '<p>Part des aides dans le coût, part sécurisée, répartition par porteur, plan de financement : tout est recalculé au fil de la saisie.</p>',
      notes: '<p>Les prêts ne réduisent pas le coût : ils sont comptés à part des aides non remboursables. C’est ce que lira l’Observatoire.</p>' }
  ]
},
{
  title: '6 · Validation et envoi', minutes: 2,
  steps: [
    { target: '#finalSummary', need: 6,
      title: 'Tout vérifier sur une page',
      text: '<p>Synthèse des coûts et des aides avant l’envoi. Le n° SIAP est proposé quand des financements agréés sont saisis.</p>',
      notes: '<p>Le bilan PDF peut être imprimé pour validation interne avant transmission.</p>' },
    { target: '#legalConsentCard', need: 6,
      title: 'Deux confirmations, puis l’envoi',
      text: '<p>On confirme être habilité à transmettre, et avoir pris connaissance de la notice de confidentialité.</p><p>L’envoi prépare un ZIP (bilan PDF, tableau CSV, fichier JSON, fichiers autorisés) et ouvre la messagerie.</p>',
      do: 'Cocher les deux cases, cliquer <b>Préparer et envoyer par e-mail</b> : en présentation l’envoi est bloqué et un message l’explique.',
      notes: '<p>En usage réel : le ZIP est téléchargé, la messagerie s’ouvre avec destinataire, objet et message préremplis ; il reste à joindre le ZIP.</p>' }
  ]
},
{
  title: 'Après l’envoi · Questions', minutes: 1,
  steps: [
    { target: '#nextBtn', need: 6,
      title: 'Enregistrer et revenir',
      text: '<p>On retrouve la tuile de l’opération dans « Mes opérations ».</p>',
      do: 'Cliquer <b>Enregistrer et revenir</b>.',
      notes: '<p>Une opération envoyée est grisée « Déjà envoyée ». Le crayon permet de la corriger ; il faudra alors la renvoyer.</p>' },
    { target: '#batchSendBtn', need: 'workspace',
      title: 'Plusieurs opérations, un seul envoi',
      text: '<p>« Envoyer par mail » regroupe les questionnaires prêts en un seul envoi.</p><p><b>Merci. Vos questions ?</b></p>',
      notes: '<p>Fin : menu Démo → « Retirer ces opérations de ce navigateur » pour effacer l’opération fictive.</p>' }
  ]
}
];
