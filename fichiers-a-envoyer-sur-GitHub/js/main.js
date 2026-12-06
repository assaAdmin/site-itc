// Menu mobile
document.addEventListener('DOMContentLoaded', function () {
  var toggle = document.querySelector('.nav-toggle');
  var links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var isOpen = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
    links.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { links.classList.remove('open'); });
    });
  }

  // Révélation douce au scroll
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  // Année en bas de page (avant : petit script dans la page ; déplacé ici pour la sécurité)
  var annee = document.getElementById('year');
  if (annee) annee.textContent = new Date().getFullYear();

  // Formulaire « Envoyez-nous un message » (page d'accueil) : ouvre WhatsApp avec le message rempli.
  // ⚠️ On cible SEULEMENT ce formulaire (id="formContact"). Avant, ce code s'appliquait aussi au
  //    formulaire d'INSCRIPTION et le bloquait : aucune inscription n'était envoyée.
  var form = document.getElementById('formContact');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nom = form.elements['nom'].value.trim();
      var sujet = form.elements['sujet'].value.trim();
      var message = form.elements['message'].value.trim();
      var texte = 'Bonjour IT Training Center,\n' + (sujet ? 'Sujet : ' + sujet + '\n' : '') + '\n' + message + '\n\n— ' + nom;
      window.open('https://wa.me/243994201684?text=' + encodeURIComponent(texte), '_blank', 'noopener');
    });
  }
});
