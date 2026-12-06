// =====================================================================
//  SESSIONS, FORMATEURS ET TÉMOIGNAGES — IT Training Center
//  Les contenus viennent de fichiers modifiables dans le panneau /admin :
//    data/sessions.json    → « Prochaines sessions »
//    data/formateurs.json  → « Nos formateurs »
//    data/temoignages.json → « Ce que disent nos anciens apprenants »
//  Une partie reste CACHÉE tant que sa liste est vide (rien de « bientôt » ou de vide sur le site).
// =====================================================================
(function () {
  // Petit outil : texte sûr (on n'insère jamais de code HTML venant des fichiers)
  function el(balise, classe, texte) {
    var e = document.createElement(balise);
    if (classe) e.className = classe;
    if (texte) e.textContent = texte;
    return e;
  }
  function charger(fichier) {
    return fetch(fichier, { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : { items: [] }; })
      .then(function (d) { return (d && d.items) ? d.items : []; })
      .catch(function () { return []; });
  }
  // Langue de la page (js/langue.js met « en » quand le visiteur a choisi l'anglais)
  var EN = function () { return document.documentElement.lang === 'en'; };
  var MOTS = {
    'Durée': 'Duration', 'Horaire': 'Time slot', 'Mode': 'Mode', 'Prix': 'Price', 'Places restantes': 'Seats left',
    'Date à confirmer': 'Date to be confirmed', 'Complet — liste d\'attente': 'Full — waiting list',
    'S\'inscrire à cette session': 'Register for this session', 'Vérifier la certification ↗': 'Verify certification ↗',
    'Formation ': 'Course ', 'Matin': 'Morning', 'Après-midi': 'Afternoon', 'Soir': 'Evening', 'Week-end': 'Weekend',
    'Présentiel': 'On site', 'En ligne': 'Online', 'Hybride': 'Hybrid'
  };
  function T(fr) { return EN() && MOTS[fr] ? MOTS[fr] : fr; }
  // « 2027-01-15 » → « 15 janvier 2027 » (ou « 15 January 2027 » en anglais)
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function dateLisible(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '');
    return m ? (Number(m[3]) + ' ' + (EN() ? MONTHS : MOIS)[Number(m[2]) - 1] + ' ' + m[1]) : (iso || '');
  }
  function afficher(id) { var s = document.getElementById(id); if (s) s.hidden = false; }
  function aujourdHui() { var d = new Date(); return d.toISOString().slice(0, 10); }

  document.addEventListener('DOMContentLoaded', function () {
    // ---------- 1) Prochaines sessions (les sessions passées disparaissent toutes seules) ----------
    var zoneS = document.getElementById('sessions-liste');
    if (zoneS) charger('data/sessions.json').then(function (items) {
      items = items.filter(function (x) { return x.formation && (!x.date || x.date >= aujourdHui()); })
        .sort(function (a, b) { return (a.date || '9999').localeCompare(b.date || '9999'); });
      if (!items.length) return;
      items.forEach(function (x) {
        var c = el('div', 'session-carte');
        c.appendChild(el('p', 'session-date', x.date ? dateLisible(x.date) : T('Date à confirmer')));
        c.appendChild(el('h3', '', x.formation));
        var d = el('ul', 'session-details');
        [['Durée', x.duree], ['Horaire', x.horaire], ['Mode', x.mode], ['Prix', x.prix], ['Places restantes', x.places]].forEach(function (l) {
          if (l[1] === undefined || l[1] === null || String(l[1]).trim() === '') return;
          var li = el('li'); li.appendChild(el('b', '', T(l[0]) + (EN() ? ': ' : ' : '))); li.appendChild(document.createTextNode(T(String(l[1])))); d.appendChild(li);
        });
        c.appendChild(d);
        var complet = String(x.places).trim() === '0';
        var a = el('a', 'btn ' + (complet ? 'btn-outline' : 'btn-primary'), complet ? T('Complet — liste d\'attente') : T('S\'inscrire à cette session'));
        a.href = 'inscription.html?session=' + encodeURIComponent((x.date || '') + ' — ' + x.formation);
        c.appendChild(a);
        zoneS.appendChild(c);
      });
      afficher('sessions');
    });

    // ---------- 2) Nos formateurs ----------
    var zoneF = document.getElementById('formateurs-liste');
    if (zoneF) charger('data/formateurs.json').then(function (items) {
      items = items.filter(function (x) { return x.nom; });
      if (!items.length) return;
      items.forEach(function (x) {
        var c = el('div', 'card formateur-carte');
        if (x.photo) { var img = el('img', 'formateur-photo'); img.src = x.photo; img.alt = x.nom; img.loading = 'lazy'; c.appendChild(img); }
        else {
          // Pas de photo : les initiales dans un cercle
          var ini = x.nom.split(/\s+/).map(function (m) { return m.charAt(0); }).join('').slice(0, 2).toUpperCase();
          c.appendChild(el('div', 'formateur-initiales', ini));
        }
        c.appendChild(el('h3', '', x.nom));
        if (x.role) c.appendChild(el('p', 'formateur-role', x.role));
        if (x.certifications) c.appendChild(el('p', 'formateur-certifs', x.certifications));
        if (x.bio) c.appendChild(el('p', '', x.bio));
        if (x.lien) { var l = el('a', 'formateur-lien', T('Vérifier la certification ↗')); l.href = x.lien; l.target = '_blank'; l.rel = 'noopener'; c.appendChild(l); }
        zoneF.appendChild(c);
      });
      afficher('formateurs');
    });

    // ---------- 3) Témoignages ----------
    var zoneT = document.getElementById('temoignages-liste');
    if (zoneT) charger('data/temoignages.json').then(function (items) {
      items = items.filter(function (x) { return x.nom && x.texte; });
      if (!items.length) return;
      items.forEach(function (x) {
        var c = el('figure', 'card temoignage-carte');
        c.appendChild(el('blockquote', '', '« ' + x.texte + ' »'));
        var cap = el('figcaption');
        if (x.photo) { var img = el('img', 'temoignage-photo'); img.src = x.photo; img.alt = x.nom; img.loading = 'lazy'; cap.appendChild(img); }
        var t = el('span'); t.appendChild(el('b', '', x.nom));
        var detail = [x.poste, x.formation ? T('Formation ') + x.formation : ''].filter(Boolean).join(' · ');
        if (detail) t.appendChild(el('small', '', detail));
        cap.appendChild(t); c.appendChild(cap);
        zoneT.appendChild(c);
      });
      afficher('temoignages');
    });
  });
})();
