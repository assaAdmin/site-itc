// =====================================================================
//  PAGE D'INSCRIPTION — IT Training Center
//  1) « S'inscrire » sur une formation ou une session → le formulaire est déjà pré-rempli.
//  2) La liste « Session » est remplie avec les prochaines sessions (data/sessions.json, géré dans /admin).
// =====================================================================
document.addEventListener('DOMContentLoaded', function () {
  var annee = document.getElementById('year');
  if (annee) annee.textContent = new Date().getFullYear();

  var CODES = {
    MTCNA: 'MikroTik Certified Network Associate', CCNA: 'Cisco Certified Network Associate',
    UNIFI: 'Ubiquiti UniFi', ENE: 'Enterprise Network Engineering', WINSRV: 'Windows Server Administration',
    CYBER: 'Cybersecurity Fundamentals', IA: 'Intelligence Artificielle (IA)'
  };
  var params = new URLSearchParams(location.search);
  var choixFormation = document.getElementById('formation');
  var code = (params.get('formation') || '').toUpperCase();
  if (choixFormation && CODES[code]) choixFormation.value = CODES[code];

  var ligne = document.getElementById('ligneSession');
  var choixSession = document.getElementById('session');
  if (!ligne || !choixSession) return;
  var voulue = params.get('session') || '';
  var auj = new Date().toISOString().slice(0, 10);
  fetch('data/sessions.json', { cache: 'no-store' })
    .then(function (r) { return r.ok ? r.json() : { items: [] }; })
    .then(function (d) {
      var items = ((d && d.items) || []).filter(function (x) { return x.formation && (!x.date || x.date >= auj); })
        .sort(function (a, b) { return (a.date || '9999').localeCompare(b.date || '9999'); });
      if (!items.length) return;
      items.forEach(function (x) {
        var o = document.createElement('option');
        o.value = (x.date || '') + ' — ' + x.formation;
        o.textContent = (x.date ? x.date.split('-').reverse().join('/') : 'Date à confirmer') + ' — ' + x.formation + (x.horaire ? ' (' + x.horaire + ')' : '');
        choixSession.appendChild(o);
      });
      ligne.hidden = false;
      if (voulue) {
        choixSession.value = voulue;
        // la formation suit la session choisie
        var f = voulue.split(' — ').slice(1).join(' — ');
        if (choixFormation && f) {
          var trouve = Array.prototype.some.call(choixFormation.options, function (o) { return o.value === f; });
          if (trouve) choixFormation.value = f;
        }
      }
    })
    .catch(function () {});
});
