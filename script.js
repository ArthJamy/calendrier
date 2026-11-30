'use strict';

/* ================= À PERSONNALISER ================= */
const ANNEE  = 2026;                 // année du calendrier
const PRENOM = 'Zoé';                   
const LEGENDES = [                   // texte sous la photo agrandie (jours 1 à 24)
  "C'est parti ! ✨", "Mieux qu'Europa Park", "Les dossiers vont s'enchaîner...", "Il est à la bonne échelle à côté de l'école",
  "Tu le prenais mieux à l'époque quand je t'embêtais (aucune blague sur Banania derrière)", "Y'a du style", "Le début du vélo", "Louna qui fait une drôle de tête pour changer",
  "😂", "Magnifique bonnet", "Petit hommage 🐶", "J'ai pas la ref",
  "Trop chou ☺️", "En train d'espérer le retour de l'Empire romain", "Quelle équipe !", "(Image ne datant pas du 11 septembre)",
  "Avec papi mamie !", "Rien à faire qu'on m'ait perdu visiblement...", "Tu n'as pas l'air sereine", "Avec Alain !",
  "Emma qui n'a pas l'air traumatisée de ne rien manger de ce qu'elle a trouvé (aucun commentaire sur Louna une fois de plus...)", "Avant-dernière surprise", "Tonton Phiphi", "Joyeux Noël !! ❤️"
];
/* =================================================== */

const POP = '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><rect x="5" y="2" width="14" height="12" rx="5"/><rect x="8" y="15" width="8" height="7" rx="2"/><circle cx="9.5" cy="8" r="1.7" fill="#0d1b3e"/><circle cx="14.5" cy="8" r="1.7" fill="#0d1b3e"/></svg>';
// Alsace, Linkin Park, armée de l'air, Winnie, pâtes, Marvel, Funko Pop
const MOTIFS = ['🥨', '⬡', '✈️', '🍯', '🍝', '★', POP];

const $ = id => document.getElementById(id);
const grille = $('grille'), toast = $('toast'), dlg = $('visionneuse');

/* ---------- Date et heure de l'appareil ---------- */
function aujourdhui() {
  const demo = new URLSearchParams(location.search).get('demo');   // test : ?demo=12
  if (demo) return { annee: ANNEE, mois: 12, jour: +demo };
  const d = new Date();
  return { annee: d.getFullYear(), mois: d.getMonth() + 1, jour: d.getDate() };
}
function jourMax() {                  // dernier jour ouvrable (0 = rien d'ouvert)
  const t = aujourdhui();
  if (t.annee > ANNEE) return 24;
  if (t.annee < ANNEE || t.mois < 12) return 0;
  return Math.min(t.jour, 24);
}

/* ---------- Cases déjà ouvertes (mémorisées sur l'appareil) ---------- */
const CLE = 'avent-' + ANNEE;
let ouverts = new Set();
try { ouverts = new Set(JSON.parse(localStorage.getItem(CLE)) || []); } catch {}
function memoriser(n) {
  ouverts.add(n);
  try { localStorage.setItem(CLE, JSON.stringify([...ouverts])); } catch {}
}

/* ---------- Cases ouvertes (mémoire temporaire) ---------- 
const ouverts = new Set();

function memoriser(n) {
  ouverts.add(n);
}
*/


/* ---------- Construction de la grille ---------- */
for (let n = 1; n <= 24; n++) {
  const li = document.createElement('li');
  li.innerHTML =
    `<button class="porte" data-jour="${n}"><span class="carte">` +
    `<span class="face avant"><b>${n}</b><i class="motif">${MOTIFS[(n - 1) % MOTIFS.length]}</i></span>` +
    `<span class="face arriere"><img alt="Photo du jour ${n}" decoding="async"></span>` +
    `</span></button>`;
  grille.append(li);
}

/* ---------- Actions ---------- */
function ouvrir(btn) {
  if (btn.classList.contains('ouverte')) return;
  const n = +btn.dataset.jour;
  const face = btn.querySelector('.arriere'), img = face.querySelector('img');
  img.onerror = () => { img.hidden = true; face.dataset.vide = 'Photo à venir'; };
  img.src = `photos/${n}.webp`;
  btn.classList.add('ouverte');
}
function voir(n) {
  $('vue-img').src = `photos/${n}.webp`;
  $('vue-legende').textContent = LEGENDES[n - 1] || '';
  dlg.showModal();
}
function message(texte) {
  toast.textContent = texte;
  toast.classList.add('visible');
  clearTimeout(message.t);
  message.t = setTimeout(() => toast.classList.remove('visible'), 2800);
}
function verrouillee(btn, n) {
  btn.classList.remove('secoue'); void btn.offsetWidth; btn.classList.add('secoue');
  const t = aujourdhui();
  const decembre = t.annee === ANNEE && t.mois === 12;
  message(decembre ? `Patience ! Rendez-vous le ${n === 1 ? '1er' : n} décembre ⏳`
                   : "Ça commence le 1er décembre 🎄");
}

grille.addEventListener('click', e => {
  const btn = e.target.closest('.porte');
  if (!btn) return;
  const n = +btn.dataset.jour;
  if (n > jourMax()) return verrouillee(btn, n);
  if (btn.classList.contains('ouverte')) return voir(n);
  ouvrir(btn);
  memoriser(n);
  setTimeout(() => voir(n), 900);       // la photo s'agrandit juste après le retournement
});
dlg.addEventListener('click', () => dlg.close());

/* ---------- Mise à jour de l'état des cases (au chargement, puis chaque minute) ---------- */
function majEtat() {
  const max = jourMax(), t = aujourdhui();
  const auj = t.annee === ANNEE && t.mois === 12 ? t.jour : 0;
  document.querySelectorAll('.porte').forEach(btn => {
    const n = +btn.dataset.jour, verrou = n > max;
    btn.classList.toggle('verrou', verrou);
    btn.classList.toggle('aujourdhui', n === auj && !ouverts.has(n));
    if (!verrou && ouverts.has(n)) ouvrir(btn);
    btn.setAttribute('aria-label',
      `Case ${n}, ${verrou ? 'verrouillée' : btn.classList.contains('ouverte') ? 'ouverte' : 'à ouvrir'}`);
  });
  $('date-locale').textContent = '🕒 ' + new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit'
  }).format(new Date());
}
if (PRENOM) $('sous-titre').textContent = `Une surprise par jour, rien que pour ${PRENOM}`;
majEtat();
setInterval(majEtat, 60000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) majEtat(); });

/* ---------- Neige (désactivée si l'appareil demande moins d'animations) ---------- */
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = $('neige'), x = c.getContext('2d'); let w, h;
  const taille = () => { w = c.width = innerWidth; h = c.height = innerHeight; };
  addEventListener('resize', taille); taille();
  const flocons = Array.from({ length: Math.min(60, Math.floor(innerWidth / 8)) }, () => ({
    x: Math.random() * w, y: Math.random() * h, r: Math.random() * 2.2 + .8,
    v: Math.random() * .6 + .3, d: Math.random() * 6.28
  }));
  (function boucle() {
    x.clearRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.75)';
    for (const f of flocons) {
      f.y += f.v; f.d += .01; f.x += Math.sin(f.d) * .4;
      if (f.y > h) { f.y = -5; f.x = Math.random() * w; }
      x.beginPath(); x.arc(f.x, f.y, f.r, 0, 7); x.fill();
    }
    requestAnimationFrame(boucle);
  })();
})();
