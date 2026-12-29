import * as api from './api.js';
import { biblio, cleGenre, reglages } from './api.js';

const $ = (id) => document.getElementById(id);
const vue = $('vue'), panneau = $('panneau'), voile = $('voile'), palette = $('palette');
const ICI = api.tel ? 'ce téléphone' : 'ce PC', FENETRE = navigator.userAgent.includes('NiohiFenetre'), calme = matchMedia('(prefers-reduced-motion:reduce)');
let connecte = false, tour = 0;
const memo = (cle, v) => (v === undefined ? localStorage.getItem(`niohi.${cle}`) : localStorage.setItem(`niohi.${cle}`, v));

const ETATS = { reading: 'En cours', plan_to_read: 'À lire', considering: 'À voir', paused: 'En pause', rereading: 'Relecture', completed: 'Terminé', dropped: 'Abandonné' };
const TYPES = { manga: 'Manga', manhwa: 'Manhwa', manhua: 'Manhua', novel: 'Roman', oel: 'Anglophone', other: 'Autre' };
const STATUTS = { releasing: 'En parution', completed: 'Terminé', hiatus: 'En pause', cancelled: 'Arrêté', upcoming: 'À venir' };
const GENRES = { action: 'Action', adventure: 'Aventure', comedy: 'Comédie', drama: 'Drame', fantasy: 'Fantasy', historical: 'Historique', horror: 'Horreur', mystery: 'Mystère', psychological: 'Psychologique', romance: 'Romance', school_life: 'Vie scolaire', sci_fi: 'Science-fiction', suspense: 'Suspense', gourmet: 'Cuisine', award_winning: 'Primé', avant_garde: 'Expérimental', slice_of_life: 'Tranche de vie', sports: 'Sport', supernatural: 'Surnaturel', thriller: 'Thriller', tragedy: 'Tragédie', martial_arts: 'Arts martiaux', music: 'Musique', shounen: 'Shōnen', shoujo: 'Shōjo', seinen: 'Seinen', josei: 'Josei', mecha: 'Mecha', mahou_shoujo: 'Magical girl', harem: 'Harem', ecchi: 'Ecchi', boys_love: 'Boys’ love', girls_love: 'Girls’ love', gender_bender: 'Changement de genre', doujinshi: 'Dōjinshi', mature: 'Pour adultes', adult: 'Adulte', erotica: 'Érotique' };
const CONTENUS = { safe: 'Tout public', suggestive: 'Suggestif', erotica: 'Érotique', pornographic: 'Pornographique' };
// Les thèmes les plus parlants, avec leur numéro chez MangaBaka. Les autres se trouvent par la recherche.
const THEMES = [[94, 'Isekai', 'Isekai'], [126, 'Reincarnation', 'Réincarnation'], [249, 'Time Travel', 'Voyage dans le temps'], [990, 'Second Chance', 'Seconde chance'], [121, 'Magic', 'Magie'], [227, 'Revenge', 'Vengeance'], [1064, 'Weak to Strong', 'Du faible au fort'], [399, 'Game Elements', 'Comme un jeu'], [363, 'Cultivation', 'Cultivation'], [265, 'Survival', 'Survie'], [266, 'Villainess', 'Vilaine'], [419, 'Anti-Hero', 'Antihéros'], [69, 'Strong Female Lead', 'Héroïne forte'], [67, 'Strong Male Lead', 'Héros fort'], [236, 'Super Powers', 'Super-pouvoirs'], [337, 'Swordplay', 'Combats à l’épée'], [395, 'Monsters', 'Monstres'], [160, 'Demons', 'Démons'], [252, 'Vampires', 'Vampires'], [317, 'Dragons', 'Dragons'], [340, 'Elves', 'Elfes'], [176, 'Gods', 'Dieux'], [229, 'Ghosts', 'Fantômes'], [368, 'Youkai', 'Yōkai'], [318, 'Robots', 'Robots'], [259, 'Mythology', 'Mythologie'], [261, 'Urban Fantasy', 'Fantasy urbaine'], [606, 'Feudal Japan', 'Japon féodal'], [238, 'War', 'Guerre'], [230, 'Military', 'Armée'], [128, 'Royalty', 'Royauté'], [127, 'Nobility', 'Noblesse'], [162, 'High School', 'Lycée'], [257, 'College', 'Université'], [429, 'Office Worker', 'Vie de bureau'], [350, 'Medical', 'Médecine'], [240, 'Detectives', 'Détectives'], [288, 'Crimes', 'Crimes'], [351, 'Organized Crime', 'Mafia'], [357, 'Assassins', 'Assassins'], [281, 'Idols', 'Idoles'], [376, 'Acting', 'Acteurs'], [97, 'Childhood Friends', 'Amis d’enfance'], [125, 'Love Triangle', 'Triangle amoureux'], [359, 'Arranged Marriage', 'Mariage arrangé'], [282, 'Family Life', 'Famille'], [242, 'Friendship', 'Amitié'], [117, 'Coming of Age', 'Passage à l’âge adulte'], [278, 'Animals', 'Animaux'], [326, 'LGBTQ+', 'LGBTQ+'], [305, 'Danmei', 'Danmei'], [313, 'Tsundere', 'Tsundere'], [315, 'Yandere', 'Yandere'], [106, 'Age Gap', 'Différence d’âge'], [231, 'Infidelity', 'Infidélité'], [174, 'Incest', 'Inceste'], [109, 'Nudity', 'Nudité'], [830, 'Violence', 'Violence'], [235, 'Bullying', 'Harcèlement'], [309, 'Suicide', 'Suicide'], [57, 'Full Color', 'En couleur'], [93, 'Longstrip', 'Défilement vertical'], [105, '4-Koma', '4 cases'], [110, 'One Shot', 'One shot']];
const nomTheme = {}; for (const [id, nom, fr] of THEMES) { nomTheme[cleGenre(nom)] = fr; reglages.themes[cleGenre(nom)] = { id, nom }; }
const theme = (k) => nomTheme[k] ?? reglages.themes[k]?.nom ?? joli(k);
const OSES = /^(hentai|smut|adult|erotica)$/;
const RELATIONS = { adaptation: 'Adaptation', alternative: 'Autre version', cameo: 'Caméo', character_focus: 'Centré sur un personnage', compilation: 'Compilation', contains: 'Contenu dedans', crossover: 'Rencontre', expansion: 'Prolongement', main: 'Histoire principale', other: 'Autre lien', parent: 'Œuvre parente', parody: 'Parodie', prequel: 'Avant', reboot: 'Nouvelle version', remake: 'Remake', sequel: 'Suite', series: 'Même série', side_story: 'Histoire annexe', source: 'Œuvre d’origine', spin_off: 'Dérivé', summary: 'Résumé', uncollected: 'Hors recueil' };
const JETON = 'https://mangabaka.org/my/settings/api-and-apps';
const TRACES = {
  plus: 'M10 4v12M4 10h12', moins: 'M4 10h12', coche: 'M4 10.500l4 4 8-9', croix: 'M5 5l10 10M15 5L5 15', loupe: 'M13.200 13.200L17 17M14.500 9a5.500 5.500 0 11-11 0 5.500 5.500 0 0111 0z',
  etoile: 'M10 3l2.200 4.600 5 .700-3.600 3.500.900 5L10 14.400 5.500 16.800l.900-5L2.800 8.300l5-.700z', filtre: 'M3 5.500h14M6 10h8M8.500 14.500h3', barre: 'M4 4l12 12M7 5.700A8 8 0 0110 5c4.500 0 7.500 5 7.500 5a14 14 0 01-2.200 2.700M12.500 14.500A7 7 0 0110 15c-4.500 0-7.500-5-7.500-5a13 13 0 012.300-2.800', oeil: 'M2.500 10S5.500 5 10 5s7.500 5 7.500 5-3 5-7.500 5-7.500-5-7.500-5zM12 10a2 2 0 11-4 0 2 2 0 014 0z',
  epingle: 'M7 3h6M8 3v5l-2.500 3h9L12 8V3M10 11v6', points: 'M4.500 10h.01M10 10h.01M15.500 10h.01', hasard: 'M3 6h2.500c4 0 5 8 9 8H17M3 14h2.500c1.300 0 2.300-.900 3.100-2M11.400 8c.800-1.100 1.800-2 3.100-2H17M15 4l2 2-2 2M15 12l2 2-2 2', copie: 'M7 7h9v9H7zM4 13V4h9', range: 'M4 5h12v3H4zM5 8v8h10V8M8 11h4', suivant: 'M8 4.500l5.500 5.500L8 15.500',
  photo: 'M3 6.500h3l1.500-2h5l1.500 2h3v9H3zM12.700 10.700a2.700 2.700 0 11-5.400 0 2.700 2.700 0 015.400 0z',
  grille: 'M4 4h5v5H4zM11 4h5v5h-5zM4 11h5v5H4zM11 11h5v5h-5z', liste: 'M4 5.500h12M4 10h12M4 14.500h12', dehors: 'M7 4H4v12h12v-3M11 4h5v5M16 4l-7 7', synchro: 'M16 10a6 6 0 01-10.500 4M4 10a6 6 0 0110.500-4M14.500 3v3h-3M5.500 17v-3h3',
};

function joli(t) { const x = String(t ?? '').replace(/_/g, ' '); return x.charAt(0).toUpperCase() + x.slice(1); }
const genre = (g) => GENRES[cleGenre(g)] ?? joli(g);
const nb = (n) => n.toLocaleString('fr-FR');
const pluriel = (n, un, des = `${un}s`) => `${nb(n)} ${n < 2 ? un : des}`;
const sansAccent = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// Crée un élément. Tout texte passe par textContent : rien de ce que renvoie MangaBaka n'est lu comme du HTML.
function h(balise, props = {}, ...enfants) {
  const e = document.createElement(balise);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'class') e.className = v;
    else if (k === 'var') for (const [n, x] of Object.entries(v)) e.style.setProperty(n, x);
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...enfants.flat(9).filter((x) => x != null && x !== false && x !== ''));
  return e;
}
function icone(nom) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  s.setAttribute('viewBox', '0 0 20 20'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', TRACES[nom]); s.append(p); return s;
}

let minuterie;
function avis(texte, { erreur = false, action = null } = {}) {
  const a = $('avis');
  a.replaceChildren(h('span', {}, texte), ...(action ? [action] : [])); a.className = erreur ? 'erreur montre' : 'montre';
  clearTimeout(minuterie); minuterie = setTimeout(() => { a.className = ''; }, erreur || action ? 8000 : 3500);
}
const rate = (e) => avis(e.message, { erreur: true });
const bouton = (contenu, action, classe = '', props = {}) => {
  const b = h('button', { type: 'button', class: classe, ...props }, contenu);
  b.addEventListener('click', async (ev) => {
    ev.preventDefault(); b.disabled = true;
    try { await action(b); } catch (e) { rate(e); } finally { b.disabled = false; }
  });
  return b;
};

/* ---------- Images et progression ---------- */

function couv(s, grande = false) {
  const url = grande ? s.couv.grande : s.couv.petite, c = h('span', { class: `couv${api.floue(s) ? ' floue' : ''}` }, h('span', { class: 'secours', 'aria-hidden': 'true' }, s.titre));
  c.serie = s;
  if (/^https:/.test(url ?? '')) {
    // La première fois, l'image arrive en fondu. Ensuite elle est déjà là : un fondu ferait clignoter la liste.
    const deja = arrivees.has(url), im = h('img', { src: url, alt: '', class: deja ? null : 'vient', loading: grande || deja ? null : 'lazy', decoding: deja ? 'sync' : 'async', onerror: (e) => e.target.remove(), onload: (e) => { arrivees.add(url); e.target.classList.remove('vient'); } });
    c.append(im);
  }
  return c;
}
const arrivees = new Set();
/** Remet le flou à jour partout, sans rien redessiner. */
function reflouter() {
  for (const c of document.querySelectorAll('.couv')) if (c.serie) c.classList.toggle('floue', api.floue(c.serie));
  for (const b of document.querySelectorAll('[data-flou]')) b.maj();
  const o = $('flou'), n = reglages.flou ? 'Le flou est actif. Tout montrer' : 'Tout est montré. Remettre le flou';
  o.replaceChildren(icone(reglages.flou ? 'barre' : 'oeil')); o.setAttribute('aria-label', n); o.title = n;
}
/** L'œil d'une couverture : mon choix pour ce manga passe avant les autres réglages. */
function oeil(s, texte = false) {
  const b = h('button', { type: 'button', class: texte ? 'voir' : 'rond oeil', 'data-flou': '', onclick: (e) => {
    e.preventDefault(); const f = !api.floue(s);
    api.regler({ flou: true, series: { ...reglages.series, [s.id]: f } }); reflouter();
  } });
  b.maj = () => { const f = api.floue(s), t = f ? 'Voir' : 'Flouter'; b.replaceChildren(icone(f ? 'oeil' : 'barre'), texte ? t : ''); b.setAttribute('aria-label', `${t} la couverture de ${s.titre}`); b.title = t; };
  b.maj(); return b;
}
const epinglee = (id) => reglages.epingles.includes(String(id));
const infos = (s) => [TYPES[s.type], s.annee].filter(Boolean).join(', ');
const reste = (e) => (e.fiche.chapitres ? Math.max(0, e.fiche.chapitres - e.chapitre) : null);
const part = (e) => `${e.fiche.chapitres ? Math.min(1, e.chapitre / e.fiche.chapitres) * 100 : 0}%`;
const jauge = (e) => h('span', { class: 'jauge', var: { '--part': part(e) }, 'aria-hidden': 'true' });
const maNote = (e, toujours = false) => e?.note != null && (toujours || reglages.mesNotes) && h('span', { class: 'manote', title: `Ma note : ${nb(e.note)} sur 100` }, icone('etoile'), nb(e.note));
const position = (e) => (e.fiche.chapitres ? `${nb(e.chapitre)} / ${nb(e.fiche.chapitres)}` : `Ch. ${nb(e.chapitre)}`);

/* ---------- Gestes sur un manga ---------- */

/** Change une fiche et propose de revenir en arrière. L'écran bouge aussitôt, sans attendre MangaBaka. */
async function changer(id, change, message) {
  const e = biblio.get(String(id)), avant = Object.fromEntries(Object.keys(change).map((k) => [k, e[k]]));
  const envoi = api.modifier(id, change); redessiner(id);
  if (message) avis(message, { action: bouton('Annuler', async () => { const retour = api.modifier(id, avant); redessiner(id); avis('C’est annulé.'); try { await retour; } finally { redessiner(id); } }) });
  try { await envoi; } catch (x) { redessiner(id); throw x; }
}
function lire(e, chapitre) {
  chapitre = Math.max(0, chapitre);
  const fini = e.fiche.statut === 'completed' && e.fiche.chapitres && chapitre >= e.fiche.chapitres && !['completed', 'dropped'].includes(e.etat);
  return changer(e.fiche.id, { chapitre, ...(fini ? { etat: 'completed' } : {}) }, fini ? `${e.fiche.titre} est terminé.` : `Chapitre ${nb(chapitre)} noté.`);
}
const plusUn = (e, texte = false) => {
  const n = Math.floor(e.chapitre) + 1;
  // Pas de blocage pendant l'envoi : plusieurs clics de suite doivent tous compter.
  return h('button', { type: 'button', class: texte ? 'fort' : 'rond', 'data-geste': 'plus', 'aria-label': `Noter le chapitre ${n} de ${e.fiche.titre}`, title: `Noter le chapitre ${n}`, onclick: (ev) => { ev.preventDefault(); lire(e, n).catch(rate); } }, icone('plus'), texte && `Chapitre ${nb(n)} lu`);
};
async function ranger(s, etat) {
  await api.ajouter(s, etat); redessiner(s.id);
  avis(`Ajouté dans « ${ETATS[etat]} ».`, { action: bouton('Annuler', async () => { await api.retirer(s.id); redessiner(s.id); avis('C’est annulé.'); }) });
}

/* Chaque morceau lié à un manga sait se redessiner seul : la liste garde sa place et son défilement. */
function vivant(id, dessin) { const e = dessin(); e.dataset.manga = id; e.dessin = dessin; return e; }
function rajeunir(zone) { for (const a of zone.querySelectorAll('[data-manga]')) if (a.dessin) a.replaceWith(vivant(a.dataset.manga, a.dessin)); }
function redessiner(id) {
  for (const a of document.querySelectorAll(`[data-manga="${CSS.escape(String(id))}"]`)) {
    if (!a.dessin) continue;
    const geste = a.contains(document.activeElement) ? document.activeElement.dataset.geste : null;
    const neuf = vivant(id, a.dessin), j = a.querySelector('.jauge'), k = neuf.querySelector('.jauge');
    if (j && k) { const vers = k.style.getPropertyValue('--part'); k.style.setProperty('--part', j.style.getPropertyValue('--part')); a.replaceWith(neuf); k.getBoundingClientRect(); k.style.setProperty('--part', vers); } else a.replaceWith(neuf);
    if (geste) neuf.querySelector(`[data-geste="${geste}"]`)?.focus();
  }
}
const vers = (s) => ({ href: `#/manga/${s.id}`, onclick: (ev) => { if (ev.ctrlKey || ev.button) return; ev.preventDefault(); ouvrir(s, ev.currentTarget.querySelector('.couv') ?? ev.currentTarget.closest('[data-manga]')?.querySelector('.couv')); } });

/** Une couverture. Dans la bibliothèque : progression et « +1 ». Ailleurs : ajout en un clic. */
function affiche(s, dessous) {
  return vivant(s.id, () => {
    const e = biblio.get(String(s.id)), r = e && reste(e);
    return h('article', { class: 'affiche' }, h('a', vers(s), couv(s), h('strong', { class: 'titre' }, epinglee(s.id) && icone('epingle'), s.titre)),
      r > 0 && !['completed', 'dropped'].includes(e.etat) && h('span', { class: 'pastille', title: `${pluriel(r, 'chapitre')} à lire` }, nb(r)),
      maNote(e), oeil(s), e && jauge(e), h('span', { class: 'sous' }, dessous ?? (e ? position(e) : infos(s))),
      e ? plusUn(e) : connecte && bouton(icone('plus'), () => ranger(s, 'plan_to_read'), 'rond', { 'aria-label': `Ajouter ${s.titre} à ma liste à lire`, title: 'À lire plus tard', 'data-geste': 'ajout' }));
  });
}
function rang(s, dessous) {
  return vivant(s.id, () => {
    const e = biblio.get(String(s.id)); if (!e) return h('div', { hidden: true });
    const r = reste(e);
    return h('article', { class: 'rang' }, h('a', { ...vers(s), class: 'qui' }, couv(s), h('span', {}, h('strong', { class: 'titre' }, s.titre), h('span', { class: 'sous' }, dessous ?? infos(s)))),
      h('span', { class: 'ou' }, h('span', {}, position(e)), jauge(e)), h('span', { class: `du${r > 0 ? ' neuf' : ''}` }, r > 0 ? `${nb(r)} à lire` : r === 0 ? 'À jour' : ''),
      h('span', { class: 'cote' }, maNote(e, true)),
      pilule('État', ETATS, e.etat, (v) => changer(s.id, { etat: v }, `Passé dans « ${ETATS[v]} ».`).catch(rate), true), plusUn(e));
  });
}
const court = (n) => (n >= 1e6 ? `${nb(Math.round(n / 1e5) / 10)} M` : n >= 1e4 ? `${nb(Math.round(n / 1e3))} k` : nb(n));
/** Une ligne de classement, avec ses chiffres. */
function classe(s, place) {
  return vivant(s.id, () => {
    const e = biblio.get(String(s.id)), monte = s.place && s.placeAvant ? s.placeAvant - s.place : null;
    const chiffre = (nom, v, c = '') => h('span', { class: `chiffre ${c}` }, h('b', {}, v ?? '–'), h('small', {}, nom));
    return h('article', { class: 'classe' }, h('span', { class: 'place-n' }, nb(place)), h('a', { ...vers(s), class: 'qui' }, couv(s), h('span', {}, h('strong', { class: 'titre' }, s.titre), h('span', { class: 'sous' }, [infos(s), STATUTS[s.statut]].filter(Boolean).join(', ')), h('span', { class: 'sous genres' }, s.genres.slice(0, 4).map(genre).join(', ')), e && h('span', { class: 'sous mien' }, `${ETATS[e.etat]}, ${position(e)}`))),
      chiffre('sur 100', s.note && nb(Math.round(s.note)), 'fortc'), chiffre('avis', s.avis && court(s.avis)), chiffre(s.chapitres === 1 ? 'chapitre' : 'chapitres', s.chapitres && nb(s.chapitres)), chiffre('en popularité', s.place && `n° ${nb(s.place)}`, 'large'),
      chiffre('sur un mois', monte == null ? null : monte > 0 ? `+${nb(monte)}` : monte < 0 ? `−${nb(-monte)}` : 'stable', 'large'), e ? plusUn(e) : connecte ? bouton(icone('plus'), () => ranger(s, 'plan_to_read'), 'rond', { 'aria-label': `Ajouter ${s.titre} à ma liste à lire`, title: 'À lire plus tard', 'data-geste': 'ajout' }) : h('span'));
  });
}
/** Entre la couverture et le tableau : le rang et les chiffres utiles, sous une image normale. */
function podium(s, place) {
  return vivant(s.id, () => {
    const a = affiche(s), monte = s.place && s.placeAvant ? s.placeAvant - s.place : 0, chiffre = (nom, v) => h('span', {}, h('b', {}, v || '–'), h('small', {}, nom));
    a.classList.add('podium'); a.dessin = null; a.querySelector('.titre').before(h('span', { class: 'place-n' }, nb(place)));
    a.querySelector('.sous').replaceChildren([infos(s), STATUTS[s.statut]].filter(Boolean).join(', '));
    a.append(h('div', { class: 'chiffres' }, chiffre('sur 100', s.note && nb(Math.round(s.note))), chiffre('avis', s.avis && court(s.avis)), chiffre(s.chapitres === 1 ? 'chapitre' : 'chapitres', s.chapitres && nb(s.chapitres))),
      h('span', { class: 'sous elan' }, [s.place && `N° ${nb(s.place)} en popularité`, monte && `${monte > 0 ? '+' : '−'}${nb(Math.abs(monte))} en un mois`].filter(Boolean).join(', ')));
    return a;
  });
}
const formes = (actif, change) => h('div', { class: 'formes', role: 'group', 'aria-label': 'Affichage' }, [['grille', 'Couvertures'], ['liste', 'Liste']].map(([k, nom]) => h('button', { type: 'button', 'aria-pressed': String(actif === k), 'aria-label': nom, title: nom, onclick: (e) => { for (const b of e.currentTarget.parentNode.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); change(k); } }, icone(k))));
function pilule(nom, options, valeur, change, toujours = false) {
  return h('label', { class: `pilule${valeur && !toujours ? ' active' : ''}` }, h('select', { 'aria-label': nom, onchange: (e) => { if (!toujours) e.target.parentNode.classList.toggle('active', !!e.target.value); change(e.target.value); } },
    Object.entries(options).map(([k, t]) => h('option', { value: k, selected: k === valeur }, t))));
}
const onglets = (nom, l, actif, change) => {
  const z = h('div', { class: 'onglets', role: 'group', 'aria-label': nom });
  z.append(...l.map(([k, t, n]) => h('button', { type: 'button', 'aria-pressed': String(k === actif), onclick: (e) => { for (const b of z.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); change(k); } }, t, n != null && h('small', {}, nb(n)))));
  return z;
};
const fantomes = (n = 12) => h('div', { class: 'grille', role: 'status', 'aria-label': 'Chargement' }, Array.from({ length: n }, () => h('div', { class: 'affiche fantome' }, h('span', { class: 'couv' }))));
const vide = (texte, ...actions) => h('div', { class: 'vide' }, h('p', {}, texte), actions);
/** Appelle `suite` quand le bas de la liste approche. */
function auBas(zone, suite) {
  const repere = h('div', { class: 'repere' }); zone.append(repere);
  const o = new IntersectionObserver(async (l) => {
    if (!l[0].isIntersecting) return; o.unobserve(repere);
    let encore = false; try { encore = await suite(); } catch (e) { repere.replaceWith(bouton('Charger la suite', (b) => { b.remove(); auBas(zone, suite); })); rate(e); return; }
    if (encore && repere.isConnected) o.observe(repere); else { o.disconnect(); repere.remove(); }
  }, { rootMargin: '900px' });
  o.observe(repere);
}

/* ---------- Filtres ---------- */

let listeGenres = null;
/** Les genres osés n'apparaissent que si leur contenu est affiché. */
const enOptions = (l) => l.filter((k) => !/^(lolicon|shotacon)$/.test(k) && reglages.regles[k] !== 'cache' && (!OSES.test(k) || reglages.montrer.some((c) => c === 'erotica' || c === 'pornographic'))).map((k) => [k, genre(k)]).sort((a, b) => a[1].localeCompare(b[1], 'fr'));
const chargerGenres = async () => (listeGenres = enOptions((await api.genres()).map((x) => cleGenre(x.value))));

/** Cherche parmi tous les thèmes de MangaBaka, qui sont en anglais. */
function chercheTheme(choisir) {
  const liste = h('div', { class: 'choix trouves' }); let pause, ordre = 0;
  return h('div', { class: 'theme-cherche' }, h('label', { class: 'filtre' }, icone('loupe'), h('input', { type: 'search', placeholder: 'Chercher un autre thème, en anglais', 'aria-label': 'Chercher un thème', oninput: (e) => {
    const q = e.target.value.trim(), moi = ++ordre; clearTimeout(pause); if (q.length < 2) { liste.replaceChildren(); return; }
    pause = setTimeout(async () => {
      try {
        const l = await api.chercherThemes(q); if (moi !== ordre) return;
        liste.replaceChildren(...(l.length ? l.map((t) => h('button', { type: 'button', class: 'neutre', onclick: () => { api.regler({ themes: { ...reglages.themes, [t.cle]: { id: t.id, nom: t.nom } } }); e.target.value = ''; liste.replaceChildren(); choisir(t.cle); } }, icone('plus'), nomTheme[t.cle] ?? t.nom, h('small', {}, nb(t.n)))) : [h('p', { class: 'sous' }, 'Aucun thème trouvé.')]));
      } catch (x) { if (moi === ordre) liste.replaceChildren(h('p', { class: 'sous' }, x.message)); }
    }, 350);
  } })), liste);
}

/** Un bouton, un panneau et la liste de ce qui est actif. `cible.filtre` est modifié sur place. */
function filtrer(cible, genres, change, mien) {
  const compteur = h('small'), panneauF = h('div', { class: 'filtres', id: 'filtres', hidden: true }), actifs = h('div', { class: 'actifs' }), zoneGenres = h('div', { class: 'choix' }); let pause;
  const ouvreur = h('button', { type: 'button', class: 'ouvreur', 'aria-expanded': 'false', 'aria-controls': 'filtres', onclick: () => { panneauF.hidden = !panneauF.hidden; ouvreur.setAttribute('aria-expanded', String(!panneauF.hidden)); } }, icone('filtre'), 'Filtres', compteur);
  const trois = (cle, l) => l.map(([k, t]) => {
    const b = h('button', { type: 'button', onclick: () => { const o = cible.filtre[cle]; o[k] = { 1: -1, '-1': 0 }[o[k]] ?? 1; if (!o[k]) delete o[k]; dire(); maj(); } }, t);
    const dire = () => { const v = cible.filtre[cle][k]; b.className = v === 1 ? 'oui' : v === -1 ? 'non' : 'neutre'; b.setAttribute('aria-label', `${t}${v === 1 ? ', inclus' : v === -1 ? ', exclu' : ''}`); };
    dire(); return b;
  });
  const seuil = (nom, cle) => { const o = h('output', {}, cible.filtre[cle] ? `${cible.filtre[cle]} et plus` : 'Toutes'); return groupe(nom, h('div', { class: 'seuil' }, h('input', { type: 'range', min: 0, max: 95, step: 5, value: cible.filtre[cle], 'aria-label': nom, var: { '--part': `${cible.filtre[cle] / 0.95}%` },
    oninput: (e) => { const v = Number(e.target.value); e.target.style.setProperty('--part', `${v / 0.95}%`); o.textContent = v ? `${v} et plus` : 'Toutes'; cible.filtre[cle] = v; if (cle === 'maNote') cible.filtre.maNoteMax = 100; plusTard(); } }), o)); };
  const an = (nom, cle) => h('input', { type: 'number', min: 1900, max: 2100, placeholder: nom, 'aria-label': `Année, ${nom.toLowerCase()}`, value: cible.filtre[cle], oninput: (e) => { cible.filtre[cle] = /^(19|20)\d\d$/.test(e.target.value) ? e.target.value : ''; plusTard(); } });
  const un = (cle, l) => { const z = h('div', { class: 'choix' }); const dire = () => z.replaceChildren(...l.map(([k, t]) => h('button', { type: 'button', class: cible.filtre[cle] === k ? 'oui' : 'neutre', 'aria-pressed': String(cible.filtre[cle] === k), onclick: () => { cible.filtre[cle] = cible.filtre[cle] === k ? (typeof k === 'boolean' ? false : '') : k; dire(); maj(); } }, t))); dire(); return z; };
  const groupe = (nom, ...x) => h('div', { class: 'groupe', role: 'group', 'aria-label': nom }, h('h3', {}, nom), ...x);
  const plusTard = () => { resumer(); clearTimeout(pause); pause = setTimeout(change, mien ? 80 : 450); };
  const maj = () => { clearTimeout(pause); resumer(); change(); };
  const resumer = () => {
    const f = cible.filtre, l = [];
    for (const [cle, noms] of [['type', (k) => TYPES[k]], ['statut', (k) => STATUTS[k]], ['genre', genre], ['theme', theme]]) for (const [k, v] of Object.entries(f[cle])) l.push([`${v < 0 ? 'Sans ' : ''}${noms(k) ?? joli(k)}`, () => { delete f[cle][k]; }, v < 0]);
    if (f.moyenne) l.push([`MangaBaka ${f.moyenne} et plus`, () => { f.moyenne = 0; }]);
    if (f.maNote || f.maNoteMax < 100) l.push([`Ma note ${f.maNoteMax < 100 ? `de ${f.maNote} à ${f.maNoteMax}` : `${f.maNote} et plus`}`, () => { f.maNote = 0; f.maNoteMax = 100; }]);
    if (f.notee) l.push([f.notee === 'oui' ? 'Notés par moi' : 'Pas encore notés', () => { f.notee = ''; }]);
    if (f.de || f.a) l.push([f.de && f.a ? `${f.de} à ${f.a}` : f.de ? `Depuis ${f.de}` : `Jusqu’à ${f.a}`, () => { f.de = f.a = ''; }]);
    if (f.anime) l.push([f.anime === 'true' ? 'Avec un anime' : 'Sans anime', () => { f.anime = ''; }]);
    if (f.mot) l.push(['Avec un mot', () => { f.mot = false; }]);
    if (f.cacher) l.push(['Sans ma bibliothèque', () => { f.cacher = false; }]);
    compteur.textContent = l.length || ''; ouvreur.classList.toggle('active', l.length > 0);
    actifs.replaceChildren(...l.map(([t, oter, non]) => h('button', { type: 'button', class: non ? 'non' : 'oui', 'aria-label': `Retirer le filtre ${t}`, onclick: () => { oter(); dessinerF(); maj(); } }, t, icone('croix'))),
      ...(l.length > 1 ? [h('button', { type: 'button', class: 'discret', onclick: () => { cible.filtre = api.sansFiltre(); dessinerF(); maj(); } }, 'Tout effacer')] : []));
  };
  const poserGenres = (l) => { genres = l; zoneGenres.replaceChildren(...trois('genre', l)); };
  const zoneThemes = h('div', { class: 'choix' });
  const poserThemes = () => zoneThemes.replaceChildren(...trois('theme', [...new Set([...THEMES.map((x) => cleGenre(x[1])), ...Object.keys(cible.filtre.theme)])].filter((k) => reglages.regles[k] !== 'cache').map((k) => [k, theme(k)])));
  const dessinerF = () => {
    poserThemes();
    poserGenres(genres);
    panneauF.replaceChildren(h('p', { class: 'sous' }, 'Un clic pour inclure, un deuxième pour exclure, un troisième pour enlever.'),
      groupe('Type', h('div', { class: 'choix' }, trois('type', Object.entries(TYPES)))), groupe('Parution', h('div', { class: 'choix' }, trois('statut', Object.entries(STATUTS)))), groupe('Genres', zoneGenres), groupe('Thèmes', chercheTheme((k) => { cible.filtre.theme[k] = 1; poserThemes(); maj(); }), h('div', { class: 'defile' }, zoneThemes)),
      h('div', { class: 'cotes' }, mien && seuil('Ma note', 'maNote'), seuil('Note sur MangaBaka', 'moyenne'), groupe('Année', h('div', { class: 'annees' }, an('De', 'de'), an('À', 'a'))), groupe('Anime', un('anime', [['true', 'Avec'], ['false', 'Sans']])),
        mien ? groupe('Mon avis', un('notee', [['oui', 'Notés'], ['non', 'Pas notés']]), un('mot', [[true, 'Avec un mot']])) : connecte && groupe('Ma bibliothèque', un('cacher', [[true, 'Cacher ce que j’ai déjà']]))));
  };
  dessinerF(); resumer();
  return { bouton: ouvreur, panneau: panneauF, actifs, genres: poserGenres };
}

/* ---------- Bibliothèque, l'accueil ---------- */

const parDate = (a, b) => (a.maj < b.maj ? 1 : a.maj > b.maj ? -1 : 0);
const TRIS_BIBLIO = {
  maj: ['Lus récemment', parDate], reste: ['À rattraper', (a, b) => (reste(b) ?? -1) - (reste(a) ?? -1)], fin: ['Bientôt finis', (a, b) => (reste(a) || 1e9) - (reste(b) || 1e9)],
  note: ['Mes meilleures notes', (a, b) => (b.note ?? -1) - (a.note ?? -1)], pire: ['Mes moins bonnes notes', (a, b) => (a.note ?? 1e3) - (b.note ?? 1e3)], moyenne: ['Notes de MangaBaka', (a, b) => (b.fiche.note ?? -1) - (a.fiche.note ?? -1)], annee: ['Plus récents', (a, b) => (b.fiche.annee ?? 0) - (a.fiche.annee ?? 0)], titre: ['De A à Z', (a, b) => a.fiche.titre.localeCompare(b.fiche.titre, 'fr')],
  temps: ['Temps de lecture', (a, b) => api.tempsDe(b.fiche.id) - api.tempsDe(a.fiche.id)],
};
const choix = { etat: 'reading', filtre: api.sansFiltre(), q: '', tri: memo('tri') in TRIS_BIBLIO ? memo('tri') : 'maj', forme: memo('forme') ?? 'grille' };

function reprendre(l) {
  const [e, ...autres] = l, s = e.fiche;
  return h('section', { class: 'reprise', 'aria-label': 'Reprendre la lecture' },
    vivant(s.id, () => { const x = biblio.get(String(s.id)); if (!x) return h('div', { hidden: true }); const r = reste(x); return h('article', { class: 'une' }, fond(s), h('a', { ...vers(s), 'aria-label': s.titre }, couv(s, true)),
      h('div', {}, h('p', { class: 'sous' }, infos(s)), h('h1', {}, h('a', vers(s), s.titre)), h('div', { class: 'chemin' }, jauge(x), h('span', {}, position(x)), r > 0 && h('span', { class: 'neuf' }, `${nb(r)} à lire`)), h('div', { class: 'actions' }, plusUn(x, true), h('a', { ...vers(s), class: 'bouton' }, 'Ouvrir la fiche')))); }),
    autres.length > 0 && h('div', { class: 'ensuite' }, autres.map((x) => vivant(x.fiche.id, () => { const y = biblio.get(String(x.fiche.id)); return y ? h('article', { class: 'mince' }, h('a', vers(y.fiche), couv(y.fiche), h('span', {}, h('strong', { class: 'titre' }, y.fiche.titre), h('span', { class: 'sous' }, position(y)), jauge(y))), plusUn(y)) : h('div', { hidden: true }); }))));
}
const fond = (s) => (/^https:/.test(s.couv.petite ?? '') ? h('img', { class: 'fond', src: s.couv.petite, alt: '', onerror: (e) => e.target.remove() }) : null);

function lecture() {
  if (!connecte) { bienvenue(); return; }
  if (choix.tri === 'temps' && !api.temps.size) choix.tri = 'maj';
  const entrees = () => [...biblio.values()].filter((e) => (choix.caches || !api.cacheeChezMoi(e)) && !(reglages.sansFlous && api.aFlouter(e.fiche))), tout = entrees(), masques = [...biblio.values()].filter(api.cacheeChezMoi).length;
  if (!tout.length && reglages.sansFlous && biblio.size > masques) { vue.append(vide('Tous tes mangas sont floutés, et tu as choisi de les cacher.', bouton('Montrer les floutés', () => { api.regler({ sansFlous: false }); afficher(); }))); return; }
  if (!tout.length && masques) { vue.append(vide('Tes réglages cachent toute ta bibliothèque.', bouton('Voir les mangas cachés', () => { choix.caches = true; afficher(); }), h('a', { class: 'bouton', href: '#/moi' }, 'Changer les réglages'))); return; }
  if (!tout.length) { vue.append(vide('Ta bibliothèque est vide pour l’instant.', h('a', { class: 'bouton fort', href: '#/decouvrir' }, 'Découvrir des mangas'))); return; }
  const cours = tout.filter((e) => ['reading', 'rereading'].includes(e.etat)).sort(parDate).slice(0, 4);
  if (cours.length) vue.append(reprendre(cours));
  vue.append(nouveaux(tout));
  const compte = {}; for (const e of tout) compte[e.etat] = (compte[e.etat] ?? 0) + 1;
  if (choix.etat !== 'tout' && !compte[choix.etat]) choix.etat = 'tout';
  const zone = h('div'), present = new Set(tout.flatMap((e) => e.fiche.genres.map(cleGenre)));
  const dessiner = () => {
    const q = sansAccent(choix.q.trim());
    const l = entrees().filter((e) => (choix.etat === 'tout' || e.etat === choix.etat) && api.passe(choix.filtre, e) && (!q || [e.fiche.titre, ...e.fiche.autres].some((t) => sansAccent(t).includes(q)))).sort((a, b) => epinglee(b.fiche.id) - epinglee(a.fiche.id) || TRIS_BIBLIO[choix.tri][1](a, b));
    if (!l.length) { zone.replaceChildren(vide('Aucun manga ne correspond.', bouton('Effacer les filtres', () => { Object.assign(choix, { q: '', filtre: api.sansFiltre(), etat: 'tout' }); afficher(); }))); return; }
    const c = h('div', { class: choix.forme }), un = choix.forme === 'liste' ? rang : affiche; let n = 0;
    const suite = () => { c.append(...l.slice(n, n + 60).map((e) => (choix.tri === 'temps' ? un(e.fiche, tempsCourt(e.fiche.id)) : un(e.fiche)))); n += 60; return n < l.length; };
    zone.replaceChildren(c); if (suite()) auBas(zone, suite);
  };
  const f = filtrer(choix, enOptions([...present]), dessiner, true);
  const flous = h('button', { type: 'button', class: `ouvreur${reglages.sansFlous ? ' active' : ''}`, 'data-flou': '', 'aria-pressed': String(reglages.sansFlous), onclick: () => { api.regler({ sansFlous: !reglages.sansFlous }); const y = scrollY; afficher(); scrollTo(0, y); vue.querySelector('.outils [data-flou]')?.focus({ preventScroll: true }); } });
  flous.maj = () => { const n = [...biblio.values()].filter((e) => (choix.caches || !api.cacheeChezMoi(e)) && api.aFlouter(e.fiche)).length; flous.hidden = !n && !reglages.sansFlous; flous.replaceChildren(icone('barre'), reglages.sansFlous ? 'Floutés cachés' : 'Cacher les floutés', h('small', {}, nb(n))); };
  flous.maj();
  vue.append(h('section', { 'aria-label': 'Ma bibliothèque' }, h('div', { class: 'outils' },
    onglets('État', [['tout', 'Tout', tout.length], ...Object.entries(ETATS).filter(([k]) => compte[k]).map(([k, t]) => [k, t, compte[k]])], choix.etat, (k) => { choix.etat = k; dessiner(); }),
    h('div', { class: 'droite' }, h('label', { class: 'filtre' }, icone('loupe'), h('input', { type: 'search', placeholder: 'Filtrer', 'aria-label': 'Filtrer ma bibliothèque', value: choix.q, oninput: (e) => { choix.q = e.target.value; dessiner(); } })),
      flous, rangement(tout), bouton([icone('hasard'), 'Au hasard'], () => surprise(tirage(tout)), 'ouvreur'), f.bouton,
      pilule('Trier', Object.fromEntries(Object.entries(TRIS_BIBLIO).filter(([k]) => k !== 'temps' || api.temps.size).map(([k, v]) => [k, v[0]])), choix.tri, (v) => { choix.tri = v; memo('tri', v); dessiner(); }, true),
      formes(choix.forme, (k) => { choix.forme = k; memo('forme', k); dessiner(); }))), f.panneau, f.actifs, zone,
    masques > 0 && h('p', { class: 'masques sous' }, choix.caches ? `${pluriel(masques, 'manga caché', 'mangas cachés')} par tes réglages, montrés pour le moment. ` : `${pluriel(masques, 'manga caché', 'mangas cachés')} par tes réglages. `, h('button', { type: 'button', class: 'discret', onclick: () => { choix.caches = !choix.caches; afficher(); } }, choix.caches ? 'Les cacher' : 'Les voir'))));
  dessiner();
}

/** Les chapitres sortis depuis mes dernières visites, pour ce que je suis. */
function nouveaux(tout) {
  const par = new Map(tout.map((e) => [String(e.fiche.id), e])), jour = (d) => { const n = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(d).setHours(0, 0, 0, 0)) / 864e5); return n < 1 ? 'aujourd’hui' : n === 1 ? 'hier' : `il y a ${n} jours`; };
  const l = api.sorties.filter((x) => { const e = par.get(x.id); return e && ['reading', 'rereading', 'paused'].includes(e.etat) && e.chapitre < x.a; }).slice(0, 20);
  if (!l.length) return '';
  return h('section', {}, h('h2', {}, 'Nouveaux chapitres'), rangee(l.map((x) => affiche(par.get(x.id).fiche, `${x.a - x.de > 1 ? `Ch. ${nb(Math.floor(x.de) + 1)} à ${nb(x.a)}` : `Ch. ${nb(x.a)}`}, ${jour(x.quand)}`))));
}
/** Une ligne qui défile de côté, au doigt, à la molette ou avec les flèches. */
function rangee(l) {
  const z = h('div', { class: 'rangee' }, l), saute = (n) => z.scrollBy({ left: n * z.clientWidth * 0.85, behavior: calme.matches ? 'auto' : 'smooth' });
  const g = h('button', { type: 'button', class: 'rond recule', 'aria-label': 'Voir les précédents', onclick: () => saute(-1) }, icone('suivant')), d = h('button', { type: 'button', class: 'rond avance', 'aria-label': 'Voir les suivants', onclick: () => saute(1) }, icone('suivant'));
  const voir = () => { g.hidden = z.scrollLeft < 8; d.hidden = z.scrollLeft + z.clientWidth > z.scrollWidth - 8; };
  z.addEventListener('scroll', voir, { passive: true }); new ResizeObserver(voir).observe(z); voir();
  return h('div', { class: 'autour' }, z, g, d);
}

/* Ce que je peux ranger d'un clic. Rien ne change tout seul. */
function aClasser(tout) {
  const an = Date.now() - 365 * 864e5;
  return tout.flatMap((e) => {
    const s = e.fiche, r = reste(e); let vers = null, raison;
    if (s.statut === 'completed' && s.chapitres && r === 0 && !['completed', 'dropped'].includes(e.etat)) { vers = 'completed'; raison = `L’histoire est finie et tu as lu les ${pluriel(s.chapitres, 'chapitre')}.`; }
    else if (e.etat === 'reading' && r > 0 && e.maj && new Date(e.maj) < an) { vers = 'paused'; raison = `Pas touché depuis ${Math.floor((Date.now() - new Date(e.maj)) / 2.63e9)} mois, ${pluriel(r, 'chapitre')} à lire.`; }
    return vers && reglages.laisses[s.id] !== vers ? [{ e, vers, raison }] : [];
  });
}
function rangement(tout) { const n = aClasser(tout).length; return n > 0 && h('a', { class: 'bouton ouvreur', href: '#/ranger' }, icone('range'), 'À ranger', h('small', {}, nb(n))); }
function aRanger() {
  if (!connecte) { bienvenue(); return; }
  const l = aClasser([...biblio.values()].filter((e) => !api.cacheeChezMoi(e))), zone = h('div', { class: 'a-ranger' });
  vue.append(h('h1', {}, 'À ranger'), h('p', { class: 'intro' }, 'Des mangas dont l’état n’a plus l’air juste. Rien ne change sans toi.'), zone);
  const fini = () => { if (!zone.querySelector('article')) zone.replaceChildren(vide('Tout est bien rangé.', h('a', { class: 'bouton', href: '#/' }, 'Retour à la bibliothèque'))); };
  for (const [but, nom] of [['completed', 'Terminés'], ['paused', 'À mettre en pause']]) {
    const ici = l.filter((x) => x.vers === but); if (!ici.length) continue;
    const bloc = h('section', {}), oter = (a) => { a.remove(); if (!bloc.querySelector('article')) bloc.remove(); fini(); };
    bloc.append(h('div', { class: 'outils' }, h('h2', {}, `${nom} (${nb(ici.length)})`), ici.length > 1 && bouton(`Tout passer dans « ${ETATS[but]} »`, async () => {
      const faits = ici.filter((x) => x.ligne.isConnected).map((x) => [x.e.fiche.id, x.e.etat]), r = await Promise.allSettled(faits.map(([id]) => api.modifier(id, { etat: but }))), bons = faits.filter((_, i) => r[i].status === 'fulfilled');
      avis(`${pluriel(bons.length, 'manga passé', 'mangas passés')} dans « ${ETATS[but]} ».${bons.length < faits.length ? ` ${nb(faits.length - bons.length)} n’ont pas pu changer.` : ''}`, { action: bouton('Annuler', async () => { await Promise.all(bons.map(([id, etat]) => api.modifier(id, { etat }))); avis('C’est annulé.'); if (vue.dataset.nom === 'ranger') afficher(); }) });
      if (vue.dataset.nom === 'ranger') afficher();
    })), ...ici.map((x) => (x.ligne = h('article', { class: 'mince' }, h('a', vers(x.e.fiche), couv(x.e.fiche), h('span', {}, h('strong', { class: 'titre' }, x.e.fiche.titre), h('span', { class: 'sous' }, x.raison))),
      bouton(ETATS[but], async () => { await changer(x.e.fiche.id, { etat: but }, `Passé dans « ${ETATS[but]} ».`); oter(x.ligne); }, 'fort'), bouton('Laisser', () => { api.regler({ laisses: { ...reglages.laisses, [x.e.fiche.id]: but } }); oter(x.ligne); })))));
    zone.append(bloc);
  }
  fini();
}

function connexion() {
  const champ = h('input', { type: 'password', autocomplete: 'off', spellcheck: 'false', placeholder: 'Colle ton jeton (mb-…)', 'aria-label': 'Jeton MangaBaka', onkeydown: (e) => { if (e.key === 'Enter') valider.click(); } });
  const valider = bouton('Connecter', async () => {
    await api.local('connecter', champ.value); champ.value = ''; connecte = true; avis('Compte connecté. Ta bibliothèque arrive.');
    await synchro(); if (location.hash === '#/' || !location.hash) afficher(); else location.hash = '#/';
  }, 'fort');
  return h('div', { class: 'connexion' }, h('ol', {}, h('li', {}, 'Ouvre ', h('a', { href: JETON }, 'la page des jetons de MangaBaka'), ' et connecte-toi.'), h('li', {}, 'Clique sur « New token », puis copie le jeton.')),
    h('div', { class: 'champ' }, champ, valider), h('p', { class: 'sous' }, api.tel ? 'Il reste dans Niohi, sur ce téléphone, et n’est envoyé qu’à MangaBaka.' : 'Il reste chiffré sur ce PC et n’est envoyé qu’à MangaBaka.'));
}
function bienvenue() {
  const mur = h('div', { class: 'mur', 'aria-hidden': 'true' });
  vue.append(h('section', { class: 'bienvenue' }, h('div', {}, h('h1', {}, 'Tous tes mangas, là où tu t’es arrêté'), h('p', {}, 'Connecte ton compte MangaBaka pour retrouver ta bibliothèque.'), connexion(), h('p', {}, h('a', { href: '#/decouvrir' }, 'Découvrir sans compte'))), mur));
  api.decouvrir({ tri: 'suivis' }).then((r) => mur.append(...r.fiches.filter((s) => s.couv.petite).slice(0, 18).map((s) => couv(s)))).catch(() => {});
}

/* ---------- Découvrir ---------- */

const quete = { forme: memo('formePalmares') ?? 'grille', q: '', tri: '', filtre: api.sansFiltre() };
function decouvrir(params) {
  if (params.has('genre') || params.has('q')) { Object.assign(quete, { q: params.get('q') ?? '', filtre: api.sansFiltre(), tri: 'suivis' }); if (params.get('genre')) quete.filtre.genre[cleGenre(params.get('genre'))] = 1; }
  if (!quete.tri || (quete.tri === 'toi' && !connecte)) quete.tri = 'une';
  const zone = h('div'), filtres = h('div', { class: 'droite' }); let ordre = 0, pause, attente;
  const lancer = async () => {
    const moi = ++ordre; clearTimeout(attente); filtres.hidden = f.panneau.parentNode.hidden = ['melange', 'une'].includes(quete.tri) && !quete.q.trim(); vues.hidden = !!quete.q.trim() || !['suivis', 'notes'].includes(quete.tri); barre.classList.toggle('cherche', !!quete.q.trim());
    if (quete.tri === 'une' && !quete.q.trim()) { alaUne(zone, choisir); return; }
    if (quete.tri === 'melange' && !quete.q.trim()) { melange(zone); return; }
    // Les couvertures grises n'apparaissent que si la réponse tarde.
    attente = setTimeout(() => zone.replaceChildren(fantomes()), zone.childElementCount ? 180 : 60); let page = 1; const vus = new Set();
    const lirePage = async () => {
      // Une page peut se vider quand on cache ce qu'on a déjà : on va alors voir les suivantes.
      for (let essai = 1; ; essai++) {
        const r = await api.decouvrir({ ...quete, q: quete.q.trim() }, page++), l = r.fiches.filter((s) => !vus.has(s.id) && vus.add(s.id));
        if (l.length || !r.suite || essai === 6 || moi !== ordre) return { ...r, fiches: l };
      }
    };
    try {
      const r = await lirePage(); if (moi !== ordre) return; clearTimeout(attente);
      if (!r.fiches.length) { zone.replaceChildren(vide(quete.tri === 'toi' && !quete.q ? 'MangaBaka n’a pas encore de suggestion pour toi. Note quelques mangas, puis reviens.' : 'Aucun manga trouvé. Essaie un autre titre ou retire un filtre.')); return; }
      const palmares = !quete.q && ['suivis', 'notes'].includes(quete.tri), enListe = quete.forme === 'liste'; let place = 0;
      const poserFiches = (l) => { g.append(...l.map((s) => (palmares ? (enListe ? classe : podium)(s, ++place) : affiche(s)))); if (palmares) api.compterAvis(l).then(() => l.forEach((s) => redessiner(s.id))).catch(() => {}); };
      const g = h('div', { class: palmares ? (enListe ? 'palmares' : 'grille podiums') : 'grille' }); zone.replaceChildren(g); poserFiches(r.fiches);
      if (r.suite) auBas(zone, async () => { const s = await lirePage(); if (moi !== ordre) return false; poserFiches(s.fiches); return s.suite; });
    } catch (e) { if (moi === ordre) { clearTimeout(attente); zone.replaceChildren(vide(e.message, bouton('Réessayer', lancer))); } }
  };
  const vues = formes(quete.forme, (k) => { quete.forme = k; memo('formePalmares', k); lancer(); });
  const poser = (v) => { quete.tri = v; lancer(); }, choisir = (v, type) => { quete.filtre = api.sansFiltre(); if (type) quete.filtre.type[type] = 1; quete.tri = v; afficher(); scrollTo(0, 0); }, f = filtrer(quete, listeGenres ?? [], lancer, false);
  const barre = h('div', { class: 'outils' }, onglets('Classement', [['une', 'À la une'], connecte && ['toi', 'Pour toi'], ['tendances', 'Tendances'], ['nouveautes', 'Nouveautés'], ['suivis', 'Les plus suivis'], ['notes', 'Les mieux notés'], ['hausse', 'En hausse'], ['pepites', 'Pépites'], ['hasard', 'Au hasard'], ['melange', 'Mélange']].filter(Boolean), quete.tri, poser), filtres);
  filtres.append(f.bouton, vues);
  vue.append(h('label', { class: 'grande-recherche' }, icone('loupe'), h('input', { type: 'search', placeholder: 'Un titre, dans n’importe quelle langue', 'aria-label': 'Chercher un manga', value: quete.q,
    oninput: (e) => { quete.q = e.target.value; clearTimeout(pause); pause = setTimeout(lancer, 500); }, onkeydown: (e) => { if (e.key === 'Enter') { clearTimeout(pause); lancer(); } } })), barre, h('div', {}, f.panneau, f.actifs), zone);
  if (!listeGenres) chargerGenres().then(f.genres).catch(() => {});
  lancer();
}

const PAYS = [['manga', 'Manga', 'Japon'], ['manhwa', 'Manhwa', 'Corée'], ['manhua', 'Manhua', 'Chine']];
const une = { zone: null, quand: 0, pour: '' };
/** L'accueil de Découvrir : quelques rangées, chargées quand elles approchent. Elle est gardée, pour revenir dessus sans attendre. */
function alaUne(zone, choisir) {
  const pour = JSON.stringify([connecte, reglages.montrer, reglages.regles]);
  if (une.zone && une.pour === pour && Date.now() - une.quand < 15 * 6e4) { une.choisir = choisir; rajeunir(une.zone); zone.replaceChildren(une.zone); return; }
  const z = h('div', { class: 'une-page' }); Object.assign(une, { zone: z, quand: Date.now(), pour, choisir });
  const attendre = new IntersectionObserver((l) => { for (const x of l) if (x.isIntersecting) { attendre.unobserve(x.target); x.target.charger(); } }, { rootMargin: '400px' });
  const ligne = (tri, nom, detail) => {
    const corps = h('div', { class: 'autour' }, h('div', { class: 'rangee' }, Array.from({ length: 9 }, () => h('div', { class: 'affiche fantome' }, h('span', { class: 'couv' })))));
    const s = h('section', { class: 'bande' }, h('header', {}, h('h2', {}, nom), h('p', { class: 'sous' }, detail), h('button', { type: 'button', class: 'discret', 'aria-label': `Tout voir : ${nom}`, onclick: () => une.choisir(tri) }, 'Tout voir', icone('suivant'))), corps);
    s.charger = async () => {
      try { const l = (await api.decouvrir({ tri })).fiches; if (!l.length) { s.remove(); return; } corps.replaceWith(rangee(l.map((x) => affiche(x)))); }
      catch (e) { une.quand = 0; corps.replaceChildren(vide(e.message, bouton('Réessayer', s.charger))); }
    };
    attendre.observe(s); return s;
  };
  const types = h('section', { class: 'pays', 'aria-label': 'Explorer par type' }, PAYS.filter(([k]) => reglages.regles[`type:${k}`] !== 'cache').map(([k, nom, pays]) => {
    const mur = h('span', { class: 'bandeau', 'aria-hidden': 'true' }), b = h('button', { type: 'button', onclick: () => une.choisir('suivis', k) }, mur, h('strong', {}, nom), h('small', {}, pays));
    b.charger = () => api.decouvrir({ tri: 'suivis', filtre: { ...api.sansFiltre(), type: { [k]: 1 } } }).then((r) => mur.append(...r.fiches.filter((s) => s.couv.petite && !api.aFlouter(s)).slice(0, 6).map((s) => couv(s)))).catch(() => {});
    attendre.observe(b); return b;
  }));
  z.append(...[connecte && ligne('toi', 'Pour toi', 'D’après ta bibliothèque'), ligne('tendances', 'Tendances', 'Les plus suivis cette semaine'), types, ligne('hausse', 'En hausse', 'Ils gagnent des places'), ligne('pepites', 'Pépites', 'Bien notés, encore peu connus'), ligne('nouveautes', 'Nouveautés', 'Commencés il y a peu'),
    h('section', { class: 'dormir' }, h('h2', {}, 'Pas d’idée ?'), bouton([icone('hasard'), 'Surprends-moi'], () => { let pot = null; return surprise(async () => { pot ??= (await api.decouvrir({ tri: 'hasard', filtre: { ...api.sansFiltre(), moyenne: 70, cacher: true } })).fiches; const s = pot.shift(); return s && [s, s.note ? `Noté ${nb(Math.round(s.note))} sur 100 sur MangaBaka.` : 'Tiré au sort.']; }); }, 'fort'))].filter(Boolean));
  zone.replaceChildren(z);
}

const graines = [];
function graine(s) {
  if (graines.some((g) => g.id === s.id)) { avis('Ce manga est déjà dans le mélange.'); return false; }
  if (graines.length >= 5) { avis('Cinq mangas au maximum. Retires-en un d’abord.', { erreur: true }); return false; }
  graines.push(s); return true;
}
function melange(zone) {
  const places = h('div', { class: 'places' }), resultat = h('div'); let ordre = 0;
  const calculer = async () => {
    const moi = ++ordre; if (graines.length < 2) { resultat.replaceChildren(); return; }
    resultat.replaceChildren(fantomes(6));
    try {
      const r = await api.melanger(graines.map((g) => g.id)); if (moi !== ordre) return; const l = r.fiches.filter((s) => !biblio.has(String(s.id)));
      resultat.replaceChildren(r.points.length ? h('p', { class: 'communs' }, `En commun : ${r.points.map(genre).join(', ')}`) : '', l.length ? h('div', { class: 'grille' }, l.map((s) => affiche(s))) : vide('Rien de nouveau avec ce mélange. Essaie d’autres mangas.'));
    } catch (e) { if (moi === ordre) resultat.replaceChildren(vide(e.message, bouton('Réessayer', calculer))); }
  };
  const dessiner = () => {
    places.replaceChildren(...Array.from({ length: Math.min(5, Math.max(2, graines.length + 1)) }, (_, i) => { const s = graines[i]; return s
      ? h('button', { type: 'button', class: 'place', 'aria-label': `Retirer ${s.titre}`, title: 'Retirer', onclick: () => { graines.splice(i, 1); dessiner(); } }, couv(s), h('span', { class: 'rond' }, icone('croix')))
      : h('button', { type: 'button', class: 'place libre', onclick: () => ouvrirPalette((x) => { if (graine(x)) dessiner(); }) }, icone('plus'), 'Choisir un manga'); }));
    calculer();
  };
  zone.replaceChildren(h('p', { class: 'intro' }, 'Réunis de deux à cinq mangas que tu aimes. Niohi trouve ce qui leur ressemble, sans ce que tu as déjà.'), places, resultat); dessiner();
}

/* ---------- Actus et Moi ---------- */

function actus(params, moi) {
  const zone = h('div', { class: 'actus' }), attente = h('p', { class: 'sous', role: 'status' }, 'Chargement'); let n = 1;
  vue.append(h('h1', {}, 'Actus'), zone, attente);
  const suite = async () => {
    const r = await api.actus(n); if (moi !== tour) return false; n++;
    zone.append(...r.articles.map((a) => { const s = a.fiches[0]; return h('article', {}, s ? h('a', { ...vers(s), title: s.titre, 'aria-label': `Fiche de ${s.titre}` }, couv(s)) : h('span'),
      h('div', {}, h('h2', {}, /^https?:/.test(a.url ?? '') ? h('a', { href: a.url }, a.titre) : a.titre), h('p', { class: 'sous' }, [a.source, a.date && new Date(a.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })].filter(Boolean).join(', ')))); }));
    return r.suite;
  };
  suite().then((encore) => { attente.remove(); if (encore && moi === tour) auBas(vue, suite); }).catch((e) => { if (moi === tour) attente.replaceWith(vide(e.message, bouton('Réessayer', afficher))); });
}
/** Les œuvres les plus lues, d'après Dokja. */
function tempsParOeuvre(l) {
  const t = l.map((e) => [e, api.tempsDe(e.fiche.id)]).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]); if (!t.length) return h('section', { hidden: true });
  const estime = t.reduce((n, [e]) => n + (api.temps.get(String(e.fiche.id)).estime ?? 0), 0);
  return h('section', {}, h('h2', {}, 'Temps de lecture'), h('p', { class: 'sous' }, `${duree(t.reduce((n, x) => n + x[1], 0))} dans ${pluriel(t.length, 'série')}, d’après Dokja${estime ? `, dont ${duree(estime)} en estimation` : ''}.`),
    h('ul', { class: 'barres' }, t.slice(0, 10).map(([e, s]) => h('li', {}, h('a', vers(e.fiche), e.fiche.titre), h('span', { class: 'jauge', var: { '--part': `${(s / t[0][1]) * 100}%` } }), h('b', {}, duree(s))))));
}
function moi() {
  if (!connecte) { vue.append(profil(), h('h1', {}, 'Connecter mon compte'), connexion(), affichage()); return; }
  const l = [...biblio.values()].filter((e) => !api.cacheeChezMoi(e)), lus = l.filter((e) => e.chapitre > 0), notes = l.filter((e) => e.note), parGenre = new Map(), parType = new Map();
  for (const e of lus) { parType.set(e.fiche.type, (parType.get(e.fiche.type) ?? 0) + e.chapitre); for (const g of new Set(e.fiche.genres.map(cleGenre))) parGenre.set(g, (parGenre.get(g) ?? 0) + 1); }
  const barres = (titre, m, nom, unite) => { const t = [...m].filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 8); return t.length ? h('section', {}, h('h2', {}, titre), h('ul', { class: 'barres' }, t.map(([k, n]) => h('li', {}, h('span', {}, nom(k)), h('span', { class: 'jauge', var: { '--part': `${(n / t[0][1]) * 100}%` } }), h('b', {}, unite(n)))))) : null; };
  vue.append(profil(), h('h1', { class: 'bilan' }, `${pluriel(lus.reduce((t, e) => t + e.chapitre, 0), 'chapitre lu', 'chapitres lus')} dans ${pluriel(lus.length, 'série')}`),
    h('p', { class: 'intro' }, `${pluriel(l.filter((e) => e.etat === 'completed').length, 'série terminée', 'séries terminées')}${notes.length ? `, et une note moyenne de ${nb(Math.round(notes.reduce((t, e) => t + e.note, 0) / notes.length))} sur 100` : ''}.`),
    h('div', { class: 'deux' }, barres('Chapitres par type', parType, (k) => TYPES[k] ?? 'Autre', nb), barres('Genres préférés', parGenre, genre, (n) => pluriel(n, 'série'))), minuteur(() => tempsParOeuvre(l)), parEtat(l), mesNotes(notes), faceAuxAutres(notes), mesMots(l), affichage(),
    h('section', {}, h('h2', {}, 'Compte MangaBaka'), h('p', { class: 'sous' }, `${pluriel(biblio.size, 'manga')} dans ta bibliothèque. La synchronisation se fait à chaque ouverture.`), h('div', { class: 'actions' },
      bouton([icone('synchro'), 'Synchroniser maintenant'], async () => { await synchro(); avis('Bibliothèque à jour.'); afficher(); }),
      bouton(`Déconnecter ${ICI}`, async () => { await api.local('deconnecter', ''); connecte = false; api.oublier(); graines.length = 0; avis(`Compte déconnecté de ${ICI}.`); location.hash = '#/'; }))),
    h('p', { class: 'sous' }, 'Données de ', h('a', { href: 'https://mangabaka.org' }, 'MangaBaka'), ' et de ses sources.'));
}

/* Mon profil reste ici : rien ne part vers MangaBaka. Une image, c'est une adresse, un cadrage et un zoom. */
const moiMeme = { nom: '', photo: null, banniere: null };
try { Object.assign(moiMeme, JSON.parse(memo('profil') ?? '{}')); } catch { localStorage.removeItem('niohi.profil'); }
function garderProfil(change) {
  const avant = { ...moiMeme }; Object.assign(moiMeme, change);
  try { memo('profil', JSON.stringify(moiMeme)); } catch { Object.assign(moiMeme, avant); throw new Error('Cette image est trop lourde. Essaie avec une autre.'); }
  coin();
}
function cadrer(img, i) { img.style.objectPosition = img.style.transformOrigin = `${i.x}% ${i.y}%`; img.style.transform = `scale(${i.z})`; }
function cadre(i) { const img = h('img', { src: i.src, alt: '', draggable: 'false', onerror: (e) => e.target.remove() }); cadrer(img, i); return img; }
/** La petite photo dans la barre. */
function coin() { const p = $('pp'); p.hidden = !moiMeme.photo; p.replaceChildren(moiMeme.photo ? cadre(moiMeme.photo) : ''); }
function profil() {
  const z = h('section', { class: 'profil', 'aria-label': 'Mon profil' });
  const dessiner = () => z.replaceChildren(
    h('button', { type: 'button', class: 'banniere', 'aria-label': 'Changer la bannière', title: 'Changer la bannière', onclick: () => choisirImage('banniere', dessiner) }, moiMeme.banniere ? cadre(moiMeme.banniere) : '', h('span', { class: 'rond' }, icone('photo'))),
    h('button', { type: 'button', class: 'pp', 'aria-label': 'Changer ma photo', title: 'Changer ma photo', onclick: () => choisirImage('photo', dessiner) }, moiMeme.photo ? cadre(moiMeme.photo) : h('b', {}, moiMeme.nom.trim().charAt(0).toUpperCase() || icone('photo')), h('span', { class: 'rond' }, icone('photo'))),
    h('input', { class: 'nom', type: 'text', maxlength: 30, placeholder: 'Ton pseudo', 'aria-label': 'Mon pseudo', spellcheck: 'false', autocomplete: 'off', value: moiMeme.nom, onkeydown: (e) => { if (e.key === 'Enter') e.target.blur(); }, onchange: (e) => { garderProfil({ nom: e.target.value.trim() }); dessiner(); } }));
  dessiner(); return z;
}
/** Réduit l'image avant de la garder. Un petit GIF reste tel quel, pour rester animé. */
async function preparer(fichier, cote) {
  if (fichier.type === 'image/gif' && fichier.size < 1.2e6) return new Promise((oui, non) => { const l = new FileReader(); l.onload = () => oui(l.result); l.onerror = non; l.readAsDataURL(fichier); });
  let im; try { im = await createImageBitmap(fichier); } catch { throw new Error('Niohi ne sait pas lire ce fichier. Choisis une image JPG, PNG, WebP ou GIF.'); }
  const k = Math.min(1, cote / Math.max(im.width, im.height)), c = h('canvas', { width: Math.max(1, Math.round(im.width * k)), height: Math.max(1, Math.round(im.height * k)) });
  c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); im.close();
  // Safari ne sait pas écrire le WebP : il rendrait un PNG, bien plus lourd.
  const w = c.toDataURL('image/webp', 0.86); return w.startsWith('data:image/webp') ? w : c.toDataURL('image/jpeg', 0.86);
}
function choisirImage(quoi, fini) {
  const boite = $('image'), rond = quoi === 'photo'; let i = moiMeme[quoi] && { ...moiMeme[quoi] };
  const apercu = h('div', { class: `apercu ${quoi}` }), pied = h('div', { class: 'actions' }), couvs = h('div', { class: 'choix-couv' });
  const zoom = h('input', { type: 'range', min: 1, max: 3, step: 0.05, 'aria-label': 'Zoom', oninput: (e) => { i.z = Number(e.target.value); regler(); } }), ligneZoom = h('label', { class: 'zoom' }, h('span', { class: 'sous' }, 'Zoom'), zoom);
  const regler = () => { zoom.style.setProperty('--part', `${(i.z - 1) * 50}%`); const m = apercu.querySelector('img'); if (m) cadrer(m, i); };
  const montrer = () => {
    apercu.replaceChildren(i ? cadre(i) : h('span', { class: 'sous' }, 'Aucune image')); ligneZoom.hidden = !i; if (i) { zoom.value = i.z; regler(); }
    pied.replaceChildren(bouton('Enregistrer', () => { garderProfil({ [quoi]: i }); boite.close(); fini(); avis(rond ? 'Photo changée.' : 'Bannière changée.'); }, 'fort'), ...(i ? [bouton('Retirer l’image', () => { i = null; montrer(); })] : []), bouton('Annuler', () => boite.close()));
  };
  const prendre = (src) => { i = { src, x: 50, y: rond ? 20 : 30, z: 1 }; montrer(); };
  // On glisse l'image pour la cadrer.
  let prise = null;
  apercu.addEventListener('pointerdown', (e) => { if (!i) return; prise = [e.clientX, e.clientY, i.x, i.y]; apercu.setPointerCapture(e.pointerId); });
  apercu.addEventListener('pointermove', (e) => { if (!prise) return; const borne = (v) => Math.max(0, Math.min(100, v)); i.x = borne(prise[2] - ((e.clientX - prise[0]) / apercu.offsetWidth) * 100); i.y = borne(prise[3] - ((e.clientY - prise[1]) / apercu.offsetHeight) * 100); regler(); });
  for (const n of ['pointerup', 'pointercancel']) apercu.addEventListener(n, () => { prise = null; });
  const fichier = h('input', { type: 'file', accept: 'image/*', hidden: true, onchange: async (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) try { prendre(await preparer(f, rond ? 512 : 1400)); } catch (x) { rate(x); } } });
  const trier = (q) => { q = sansAccent(q.trim()); couvs.replaceChildren(...[...biblio.values()].filter((e) => !api.cacheeChezMoi(e) && !(reglages.sansFlous && api.aFlouter(e.fiche)) && e.fiche.couv.grande && (!q || [e.fiche.titre, ...e.fiche.autres].some((t) => sansAccent(t).includes(q)))).sort((a, b) => (b.note ?? -1) - (a.note ?? -1) || parDate(a, b)).slice(0, 30).map((e) => h('button', { type: 'button', class: 'une-couv', 'aria-label': e.fiche.titre, title: e.fiche.titre, onclick: () => prendre(e.fiche.couv.grande) }, couv(e.fiche)))); };
  boite.setAttribute('aria-label', rond ? 'Changer ma photo' : 'Changer la bannière');
  boite.replaceChildren(h('h2', {}, rond ? 'Ma photo' : 'Ma bannière'), apercu, ligneZoom, fichier, bouton([icone('photo'), `Prendre une image de ${ICI}`], () => fichier.click()),
    ...(biblio.size ? [h('label', { class: 'filtre' }, icone('loupe'), h('input', { type: 'search', placeholder: 'Ou une couverture de ta bibliothèque', 'aria-label': 'Chercher une couverture', oninput: (e) => trier(e.target.value) })), couvs] : []), pied);
  trier(''); montrer(); boite.showModal();
}
$('image').addEventListener('click', (e) => { if (e.target === e.currentTarget) e.currentTarget.close(); });

const versBiblio = (change, tri) => { Object.assign(choix, { q: '', etat: 'tout', filtre: { ...api.sansFiltre(), ...change }, tri }); location.hash = '#/'; };
function parEtat(l) {
  const n = {}; for (const e of l) n[e.etat] = (n[e.etat] ?? 0) + 1; const t = Object.keys(ETATS).filter((k) => n[k]); if (t.length < 2) return '';
  return h('section', {}, h('h2', {}, 'Ma bibliothèque'), h('div', { class: 'segments' }, t.map((k) => h('button', { type: 'button', class: `s-${k}`, var: { '--n': n[k] }, title: `${ETATS[k]} : ${nb(n[k])}`, 'aria-label': `${ETATS[k]} : ${pluriel(n[k], 'manga')}`, onclick: () => { versBiblio({}, 'maj'); choix.etat = k; } }))),
    h('ul', { class: 'legende' }, t.map((k) => h('li', { class: `s-${k}` }, ETATS[k], h('b', {}, nb(n[k]))))));
}
/** Mes notes à côté de celles de MangaBaka : ce qui me ressemble, c'est surtout là où on n'est pas d'accord. */
function faceAuxAutres(notes) {
  const l = notes.filter((e) => e.fiche.note != null).map((e) => [e, Math.round(e.note - e.fiche.note)]); if (l.length < 5) return '';
  const m = Math.round(l.reduce((t, x) => t + x[1], 0) / l.length), cote = (nom, x) => (x.length ? h('div', {}, h('h3', {}, nom), x.map(([e, d]) => h('article', { class: 'mince' }, h('a', vers(e.fiche), couv(e.fiche), h('span', {}, h('strong', { class: 'titre' }, e.fiche.titre), h('span', { class: 'sous' }, `Toi ${nb(e.note)}, les autres ${nb(Math.round(e.fiche.note))}`))), h('b', {}, `${d > 0 ? '+' : '−'}${nb(Math.abs(d))}`)))) : '');
  l.sort((a, b) => b[1] - a[1]);
  return h('section', {}, h('h2', {}, 'Face aux autres'), h('p', { class: 'intro' }, m ? `Tu notes en moyenne ${pluriel(Math.abs(m), 'point')} ${m > 0 ? 'au-dessus' : 'en dessous'} des autres lecteurs.` : 'Tu notes en moyenne comme les autres lecteurs.'),
    h('div', { class: 'deux avis-autres' }, cote('Tu aimes bien plus', l.filter((x) => x[1] >= 5).slice(0, 4)), cote('Tu aimes bien moins', l.filter((x) => x[1] <= -5).slice(-4).reverse())));
}
function mesNotes(notes) {
  if (!notes.length) return h('section', {}, h('h2', {}, 'Mes notes'), h('p', { class: 'sous' }, 'Tu n’as encore noté aucun manga. La note se met sur la fiche.'));
  const tas = Array(10).fill(0); for (const e of notes) tas[Math.min(9, Math.floor(e.note / 10))]++;
  const haut = Math.max(...tas), top = [...notes].sort((a, b) => b.note - a.note || parDate(a, b)).slice(0, 12);
  return h('section', {}, h('h2', {}, 'Mes notes'),
    h('div', { class: 'tas' }, tas.map((n, i) => { const de = i * 10, a = i === 9 ? 100 : de + 9; return h('button', { type: 'button', class: 'colonne', disabled: !n, 'aria-label': `${pluriel(n, 'manga')} de ${de} à ${a}`, title: `De ${de} à ${a}`, var: { '--part': `${(n / haut) * 100}%` }, onclick: () => versBiblio({ maNote: de, maNoteMax: a }, 'note') }, h('b', {}, n ? nb(n) : ''), h('span'), h('small', {}, de)); })),
    h('div', { class: 'grille' }, top.map((e) => affiche(e.fiche))), h('div', { class: 'actions' }, bouton(`Voir les ${nb(notes.length)} mangas notés`, () => versBiblio({ notee: 'oui' }, 'note'))));
}
function mesMots(l) {
  const avec = l.filter((e) => e.memo).sort(parDate); if (!avec.length) return '';
  return h('section', {}, h('h2', {}, 'Mes mots'), h('div', { class: 'actus' }, avec.slice(0, 5).map((e) => h('article', {}, h('a', { ...vers(e.fiche), 'aria-label': e.fiche.titre }, couv(e.fiche)), h('div', {}, h('h2', {}, h('a', vers(e.fiche), e.fiche.titre)), h('p', {}, e.memo))))),
    avec.length > 5 && h('div', { class: 'actions' }, bouton(`Voir les ${nb(avec.length)}`, () => versBiblio({ mot: true }, 'maj'))));
}
function affichage() {
  const basculer = (cle, k) => { const l = reglages[cle]; api.regler({ [cle]: l.includes(k) ? l.filter((x) => x !== k) : [...l, k] }); reflouter(); };
  const inter = (nom, lu, geste, bloque) => { const b = h('button', { type: 'button', role: 'switch', class: 'inter', 'aria-label': nom, 'aria-checked': String(lu()), disabled: bloque, onclick: () => { geste(); b.setAttribute('aria-checked', String(lu())); } }); return b; };
  const table = h('div', { class: 'contenus' }), genres = h('div', { class: 'choix' }), themes = h('div', { class: 'choix' }), types = h('div', { class: 'choix' });
  const dessiner = () => table.replaceChildren(h('span'), h('span', { class: 'sous' }, 'Dans Découvrir'), h('span', { class: 'sous' }, 'Dans ma biblio'), h('span', { class: 'sous' }, 'Flouter'), ...api.CLASSEMENTS.flatMap((k) => [h('span', {}, CONTENUS[k]),
    inter(`Afficher : ${CONTENUS[k]}`, () => reglages.montrer.includes(k), () => { basculer('montrer', k); listeGenres = null; dessiner(); poser(); table.querySelector(`[aria-label="Afficher : ${CONTENUS[k]}"]`)?.focus(); }, reglages.montrer.length === 1 && reglages.montrer[0] === k),
    inter(`Dans ma bibliothèque : ${CONTENUS[k]}`, () => !reglages.cacher.includes(k), () => basculer('cacher', k)),
    inter(`Flouter : ${CONTENUS[k]}`, () => reglages.flouter.includes(k), () => basculer('flouter', k))]));
  // Un clic floute, un deuxième cache, un troisième remet normal.
  const puce = (k, t) => {
    const b = h('button', { type: 'button', onclick: () => { const r = { ...reglages.regles }, v = { flou: 'cache', cache: null }[r[k]]; if (v === undefined) r[k] = 'flou'; else if (v) r[k] = v; else delete r[k]; api.regler({ regles: r }); listeGenres = null; reflouter(); dire(); } });
    const dire = () => { const v = reglages.regles[k]; b.className = v === 'flou' ? 'flou' : v === 'cache' ? 'non' : 'neutre'; b.replaceChildren(v === 'flou' ? icone('barre') : v === 'cache' ? icone('croix') : '', t); b.setAttribute('aria-label', `${t}${v === 'flou' ? ', flouté' : v === 'cache' ? ', caché' : ''}`); };
    dire(); return b;
  };
  const poser = async () => {
    types.replaceChildren(...Object.entries(TYPES).map(([k, t]) => puce(`type:${k}`, t)));
    themes.replaceChildren(...[...new Set([...THEMES.map((x) => cleGenre(x[1])), ...Object.keys(reglages.regles).filter((k) => reglages.themes[k])])].map((k) => puce(k, theme(k))));
    try {
      const l = await chargerGenres(), tous = [...new Set([...l.map((x) => x[0]), ...Object.keys(reglages.regles).filter((k) => !k.startsWith('type:') && !reglages.themes[k])])];
      genres.replaceChildren(...tous.map((k) => [k, genre(k)]).sort((x, y) => x[1].localeCompare(y[1], 'fr')).map(([k, t]) => puce(k, t)));
    } catch (e) { genres.replaceChildren(h('p', { class: 'sous' }, e.message)); }
  };
  dessiner(); poser();
  const choisis = Object.keys(reglages.series).length;
  return h('section', { class: 'affichage' }, h('h2', {}, 'Affichage'), h('div', { class: 'ligne' }, h('span', {}, 'Voir mes notes sur les couvertures'), inter('Voir mes notes sur les couvertures', () => reglages.mesNotes, () => api.regler({ mesNotes: !reglages.mesNotes }))),
    h('div', { class: 'ligne' }, h('span', {}, 'Taille des couvertures'), onglets('Taille des couvertures', [['petit', 'Petite'], ['moyen', 'Moyenne'], ['grand', 'Grande']], reglages.taille, (k) => { api.regler({ taille: k }); document.documentElement.dataset.taille = k; })),
    h('h3', {}, 'Niveau de contenu'), table,
    h('h3', {}, 'Flouter ou cacher des catégories'), h('p', { class: 'sous' }, 'Un clic floute les couvertures. Un deuxième cache la catégorie partout, même dans ta bibliothèque. Un troisième la remet.'),
    h('h4', {}, 'Types'), types, h('h4', {}, 'Genres'), genres, h('h4', {}, 'Thèmes'), chercheTheme((k) => { api.regler({ regles: { ...reglages.regles, [k]: 'flou' } }); reflouter(); poser(); }), themes,
    choisis > 0 && h('p', { class: 'sous' }, `${pluriel(choisis, 'couverture réglée', 'couvertures réglées')} une par une avec l’œil. `, h('button', { type: 'button', class: 'discret', onclick: (e) => { api.regler({ series: {} }); reflouter(); e.target.parentNode.remove(); } }, 'Tout remettre')));
}

/* ---------- Fiche, dans le panneau ---------- */

const texteSimple = (t) => {
  // Les résumés mêlent HTML et Markdown : on n'en garde que le texte.
  const d = new DOMParser().parseFromString(t.replace(/<br\s*\/?>|<\/p>/gi, '\n'), 'text/html').body.textContent;
  return d.replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\*\*|__|~~/g, '').replace(/^\s*\*(.+)\*\s*$/gm, '$1').replace(/^\s*[-*_]{3,}\s*$/gm, '').split(/\n+/).map((x) => x.trim()).filter(Boolean);
};
let ouvert = null, retourVers = null;

/** La couverture cliquée glisse jusqu'au panneau. */
function ouvrir(s, depuis) {
  retourVers = document.activeElement;
  const cible = () => { history.pushState(null, '', `#/manga/${s.id}`); montrer(s.id, s); };
  if (!depuis || ouvert || !document.startViewTransition || calme.matches) { cible(); return; }
  depuis.style.viewTransitionName = 'couverture';
  glisser(() => { depuis.style.viewTransitionName = ''; cible(); });
}
function fermer(navigue = true) {
  if (!ouvert) return;
  ouvert = null; partir(panneau, voile); document.body.classList.remove('fige'); document.title = 'Niohi';
  if (navigue) history.pushState(null, '', derniere);
  if (retourVers?.isConnected) retourVers.focus({ preventScroll: true });
}
async function montrer(id, connu) {
  const jeton = ouvert = {}; for (const e of [panneau, voile]) { e.depart = null; for (const a of e.getAnimations()) if (a.id === 'part') a.cancel(); } panneau.hidden = voile.hidden = false; document.body.classList.add('fige'); panneau.scrollTop = 0;
  if (connu) dessinerFiche(connu, false); else panneau.replaceChildren(fermeture(), h('p', { class: 'sous attente', role: 'status' }, 'Chargement'));
  panneau.focus({ preventScroll: true });
  try {
    const s = await api.lireFiche(id); if (ouvert !== jeton) return;
    api.rafraichir(s);
    const ici = panneau.scrollTop; dessinerFiche(s, true); panneau.scrollTop = ici;
  } catch (e) { if (ouvert !== jeton) return; panneau.querySelector('.attente')?.remove(); panneau.append(vide(e.code === 404 ? 'Ce manga n’existe pas sur MangaBaka.' : e.message, e.code !== 404 && bouton('Réessayer', () => montrer(id, connu)))); }
}
const fermeture = () => h('button', { type: 'button', class: 'rond fermer', 'aria-label': 'Fermer la fiche', title: 'Fermer (Échap)', onclick: () => fermer() }, icone('croix'));

function dessinerFiche(s, complete) {
  document.title = `${s.titre} - Niohi`;
  const qui = [...new Set([...s.auteurs, ...s.dessinateurs])], faits = [infos(s), STATUTS[s.statut], s.tomes && pluriel(s.tomes, 'tome'), s.anime && 'Adapté en anime'].filter(Boolean);
  // Une saisie en cours ne doit pas disparaître quand les détails arrivent.
  const suivi = panneau.querySelector(`.suivi[data-manga="${s.id}"]`)?.contains(document.activeElement) ? panneau.querySelector('.suivi') : vivant(s.id, () => suiviDe(s));
  const image = couv(s, true); if (s.couv.grande) image.append(oeil(s, true));
  panneau.replaceChildren(fond(s) ?? '', fermeture(), h('header', {}, image, h('div', {}, h('h1', {}, s.titre), s.autres.length > 0 && h('p', { class: 'sous' }, s.autres.join(' / ')), qui.length > 0 && h('p', { class: 'auteurs' }, qui.join(', ')))),
    h('ul', { class: 'faits' }, faits.map((f) => h('li', {}, f))), chiffresDe(s), suivi, ...(complete ? details(s) : [h('p', { class: 'sous attente', role: 'status' }, 'Chargement des détails')]));
}
/** Les grands chiffres, d'un coup d'œil. */
function chiffresDe(s) {
  const l = [[s.note && nb(Math.round(s.note)), 'sur 100'], [s.place && `n° ${nb(s.place)}`, 'en popularité'], [s.chapitres && nb(s.chapitres), s.chapitres === 1 ? 'chapitre' : 'chapitres']].filter((x) => x[0]);
  return l.length ? h('div', { class: 'chiffres grands' }, l.map(([v, nom]) => h('span', {}, h('b', {}, v), h('small', {}, nom)))) : '';
}
const SOURCES = { anilist: 'AniList', anime_planet: 'Anime-Planet', anime_news_network: 'Anime News Network', kitsu: 'Kitsu', manga_updates: 'MangaUpdates', my_anime_list: 'MyAnimeList', shikimori: 'Shikimori' };
const langue = (l) => { try { return new Intl.DisplayNames('fr', { type: 'language' }).of(l); } catch { return l; } };
/** Les plateformes officielles connues de MangaBaka, le français d'abord. */
function ouLire(s) {
  const l = s.liens.filter((x) => x.genre === 'webplatform' && ['fr', 'en'].includes(x.langue)).sort((a, b) => (b.langue === 'fr') - (a.langue === 'fr')).filter((x, i, t) => x.langue === t[0].langue).slice(0, 5);
  return l.length ? h('div', { class: 'lire' }, h('h3', {}, l[0].langue === 'fr' ? 'Lire en français' : 'Lire en ligne, en anglais'), h('div', { class: 'puces' }, l.map((x) => h('a', { href: x.url }, x.nom, icone('dehors'))))) : '';
}

/* MangaBaka n'a ses résumés qu'en anglais. Le navigateur sait traduire sur le PC, sans rien envoyer. */
const traduits = new Map(), PAIRE = { sourceLanguage: 'en', targetLanguage: 'fr' }; let traducteur = null;
const dejaFrancais = (t) => (t.match(/\b(le|la|les|des|une|est|dans|qui|pour|avec|sur)\b/gi) ?? []).length > (t.match(/\b(the|and|of|to|is|in|with|his|her|for)\b/gi) ?? []).length;
async function traduire(paras, avance) {
  const cle = paras.join('\n'); if (traduits.has(cle)) return traduits.get(cle);
  traducteur ??= self.Translator.create({ ...PAIRE, monitor: (m) => m.addEventListener('downloadprogress', (e) => avance?.(e.loaded)) }).catch((e) => { traducteur = null; throw e; });
  const t = await traducteur, l = []; for (const p of paras) l.push(await t.translate(p));
  traduits.set(cle, l); return l;
}
function resume(paras) {
  const z = h('div', { class: 'resume' }), texte = (l) => l.map((p) => h('p', {}, p)), pied = (...x) => h('p', { class: 'sous' }, ...x), lien = (t, f) => h('button', { type: 'button', class: 'discret', onclick: f }, t);
  if (!paras.length) { z.append(pied('MangaBaka n’a pas de résumé pour ce manga.')); return z; }
  z.append(...texte(paras)); if (dejaFrancais(paras.join(' '))) return z;
  const original = () => z.replaceChildren(...texte(paras), pied(lien('Traduire en français', lancer)));
  const ailleurs = () => z.replaceChildren(...texte(paras), pied(h('a', { href: `https://translate.google.com/?sl=en&tl=fr&op=translate&text=${encodeURIComponent(paras.join('\n\n').slice(0, 3000))}` }, 'Traduire avec Google Traduction')));
  const lancer = async () => {
    const etat = pied('Traduction en cours'); z.replaceChildren(...texte(paras), etat);
    try { const l = await traduire(paras, (v) => { etat.textContent = `Téléchargement du français, une seule fois : ${Math.round(v * 100)} %`; }); z.replaceChildren(...texte(l), pied('Traduit automatiquement. ', lien('Voir l’original', original))); }
    catch { ailleurs(); }
  };
  if (!('Translator' in self)) { ailleurs(); return z; }
  self.Translator.availability(PAIRE).then((d) => (d === 'available' ? lancer() : d === 'unavailable' ? ailleurs() : original()), ailleurs);
  return z;
}
function details(s) {
  const zone = h('div', { class: 'contenu' }), paras = texteSimple(s.resume), prets = {}; let ordre = 0;
  const charge = (nom, charger, dessiner, rien) => async () => {
    const moi = ++ordre; zone.replaceChildren(prets[nom] ?? h('p', { class: 'sous', role: 'status' }, 'Chargement')); if (prets[nom]) return;
    try { const l = await charger(); prets[nom] = l.length ? dessiner(l) : h('p', { class: 'sous' }, rien); if (moi === ordre) zone.replaceChildren(prets[nom]); }
    catch (e) { if (moi === ordre) zone.replaceChildren(vide(e.message, bouton('Réessayer', vues[nom]))); }
  };
  const vues = {
    resume: () => { ordre++; zone.replaceChildren(resume(paras), s.ailleurs.length ? h('ul', { class: 'ailleurs' }, s.ailleurs.map(([k, v]) => h('li', {}, h('b', {}, nb(Math.round(v))), ' ', SOURCES[k] ?? joli(k)))) : '',
      s.genres.length ? h('div', { class: 'puces' }, s.genres.filter((g) => !/lolicon|shotacon/i.test(g)).map((g) => h('a', { href: `#/decouvrir?genre=${encodeURIComponent(cleGenre(g))}` }, genre(g)))) : '',
      s.tags.length ? h('details', {}, h('summary', {}, pluriel(s.tags.length, 'thème')), h('p', { class: 'sous' }, s.tags.map((t) => theme(cleGenre(t)) === joli(cleGenre(t)) ? t : theme(cleGenre(t))).join(', '))) : ''); },
    liees: charge('liees', () => api.relations(s.id), (l) => h('div', { class: 'grille' }, l.map((x) => affiche(x, RELATIONS[x.lien] ?? joli(x.lien)))), 'Aucune série liée.'),
    esprit: charge('esprit', () => api.semblables(s.id), (l) => h('div', { class: 'grille' }, l.map((x) => affiche(x))), 'Aucune série proche trouvée.'),
    liens: charge('liens', () => api.liens(s.id), (l) => { const lien = (x) => h('a', { href: x.url }, x.nom, x.langue && x.langue !== 'fr' && h('small', {}, langue(x.langue)), icone('dehors')), bloc = (t, m) => (m.length ? [h('h3', {}, t), h('div', { class: 'puces' }, m.slice(0, 40).map(lien))] : []), plate = l.filter((x) => x.genre === 'webplatform'), fr = (x) => x.langue === 'fr';
      return h('div', {}, bloc('Lire en français', plate.filter(fr)), bloc('Lire dans une autre langue', plate.filter((x) => !fr(x)).sort((x, y) => (y.langue === 'en') - (x.langue === 'en'))), bloc('Éditeurs', l.filter((x) => x.genre === 'publisher')), bloc('En savoir plus', l.filter((x) => !['webplatform', 'publisher'].includes(x.genre)))); }, 'Aucun lien.'),
  };
  vues.resume();
  return [ouLire(s), onglets('Détails', [['resume', 'Résumé'], ['liees', 'Séries liées'], ['esprit', 'Du même esprit'], ['liens', 'Liens']], 'resume', (k) => vues[k]()), zone,
    h('div', { class: 'actions bas' }, bouton([icone('plus'), 'Mettre dans le mélange'], () => { if (graine(s)) avis('Ajouté au mélange.', { action: h('a', { href: '#/decouvrir', onclick: () => { quete.tri = 'melange'; quete.q = ''; } }, 'Voir') }); }), h('a', { class: 'bouton', href: `https://mangabaka.org/${s.id}` }, icone('dehors'), 'Voir sur MangaBaka'))];
}
const duree = (s) => { const m = Math.floor(s / 60); return m < 1 ? '< 1 min' : m < 60 ? `${m} min` : `${nb(Math.floor(m / 60))} h ${String(m % 60).padStart(2, '0')}`; };
/** Combien de temps pour rattraper, à mon rythme sur ce manga. Rien si le rythme n'a pas l'air vrai. */
function rattrapage(e) {
  const r = reste(e), v = e.chapitre >= 3 ? api.tempsDe(e.fiche.id) / e.chapitre : 0;
  return r > 0 && v >= 45 && v <= 2700 ? h('p', { class: 'sous rattraper' }, `Environ ${duree(r * v)} pour rattraper, à ton rythme.`) : h('p', { hidden: true });
}
const ORIGINES = [['tachimanga', 'Tachimanga'], ['pc', 'Dokja sur PC'], ['iphone', 'Dokja sur iPhone'], ['estime', 'Tachimanga, estimé']];
/* Le temps change pendant que je lis dans Dokja. Seuls ces morceaux se refont, pour ne pas effacer un mot en train d'être écrit. */
function minuteur(dessin) { const e = dessin(); e.dataset.temps = ''; e.dessinTemps = dessin; return e; }
function rafraichirTemps() { for (const e of document.querySelectorAll('[data-temps]')) if (!e.contains(document.activeElement)) e.replaceWith(minuteur(e.dessinTemps)); }
const tempsCourt = (id) => minuteur(() => h('span', {}, api.tempsDe(id) ? duree(api.tempsDe(id)) : 'Pas de temps'));
/** Compté par Dokja. Rien si Dokja ne connaît pas cette œuvre. */
const tempsLu = (id) => minuteur(() => detailTemps(id) ?? h('div', { hidden: true }));
function detailTemps(id) {
  const t = api.temps.get(String(id)); if (!t) return null;
  return h('div', { class: 'temps' }, h('span', { class: 'sous' }, 'Temps de lecture'), h('strong', {}, duree(api.tempsDe(id))), h('span', { class: 'sous parts' }, ORIGINES.filter(([o]) => t[o] > 0).map(([o, nom]) => h('span', {}, `${nom} : ${duree(t[o])}`))));
}
function suiviDe(s) {
  const e = biblio.get(String(s.id));
  if (!connecte) return h('div', { class: 'suivi' }, h('div', { class: 'actions' }, h('a', { class: 'bouton fort', href: '#/moi' }, 'Connecter mon compte pour le suivre')));
  if (!e) return h('div', { class: 'suivi' }, h('div', { class: 'actions' }, bouton('Je le lis', () => ranger(s, 'reading'), 'fort', { 'data-geste': 'lis' }), bouton('À lire plus tard', () => ranger(s, 'plan_to_read'), '', { 'data-geste': 'tard' })));
  const poser = (change, message) => changer(s.id, change, message).catch(rate), entier = (v) => Math.max(0, Math.min(10000, Math.floor(Number(v)) || 0)), r = reste(e);
  const compteur = (nom, k, max) => { const n = Math.floor(e[k]), va = (v) => (k === 'chapitre' ? lire(e, v).catch(rate) : poser({ [k]: v }, `Tome ${nb(v)} noté.`)); return h('div', { class: 'compteur' }, h('span', { class: 'sous' }, nom), h('div', {}, h('button', { type: 'button', 'aria-label': `${nom} : un de moins`, 'data-geste': `${k}-`, disabled: n <= 0, onclick: () => va(n - 1) }, icone('moins')),
    h('input', { type: 'number', min: 0, value: e[k], 'aria-label': `${nom} lus`, 'data-geste': k, onfocus: (x) => x.target.select(), onchange: (x) => va(entier(x.target.value)) }), h('button', { type: 'button', 'aria-label': `${nom} : un de plus`, 'data-geste': `${k}+`, onclick: () => va(n + 1) }, icone('plus'))), max ? h('span', { class: 'sous' }, `sur ${nb(max)}`) : null); };
  const lu = h('output', {}, e.note ? `${e.note}` : '–'); let sur = false;
  const partir = h('button', { type: 'button', class: 'discret', onclick: async () => {
    if (!sur) { sur = true; partir.textContent = 'Confirmer : progression et note seront effacées'; partir.classList.add('danger'); return; }
    partir.disabled = true; try { await api.retirer(s.id); redessiner(s.id); avis('Retiré de ta bibliothèque.'); } catch (x) { partir.disabled = false; rate(x); }
  } }, 'Retirer de ma bibliothèque');
  return h('div', { class: 'suivi' }, h('div', { class: 'chemin' }, jauge(e), h('span', { class: r > 0 ? 'neuf' : '' }, r > 0 ? `${nb(r)} à lire` : r === 0 ? 'À jour' : '')), tempsLu(s.id), minuteur(() => rattrapage(e)),
    h('div', { class: 'compteurs' }, compteur('Chapitres', 'chapitre', s.chapitres), compteur('Tomes', 'tome', s.tomes), h('div', { class: 'compteur' }, h('span', { class: 'sous' }, 'État'), pilule('État', ETATS, e.etat, (v) => poser({ etat: v, ...(v === 'completed' && s.chapitres > e.chapitre && s.statut === 'completed' ? { chapitre: s.chapitres } : {}) }, `Passé dans « ${ETATS[v]} ».`), true))),
    h('label', { class: 'note' }, h('span', { class: 'sous' }, 'Ma note'), h('input', { type: 'range', min: 0, max: 100, step: 5, value: e.note ?? 0, 'data-geste': 'note', var: { '--part': `${e.note ?? 0}%` }, oninput: (x) => { lu.textContent = x.target.value; x.target.style.setProperty('--part', `${x.target.value}%`); }, onchange: (x) => poser({ note: Number(x.target.value) || null }, 'Note enregistrée.') }), lu),
    h('textarea', { rows: 1, 'aria-label': 'Mon mot', placeholder: 'Ajouter un mot pour toi', 'data-geste': 'memo', onchange: (x) => poser({ memo: x.target.value.trim() }, 'Mot enregistré.') }, e.memo), partir);
}

/* ---------- Recherche rapide ---------- */

let surChoix = null;
const lireRecents = () => { try { return JSON.parse(memo('recents') ?? '[]'); } catch { return []; } };
function ouvrirPalette(choisir = null) {
  if (palette.open) return; surChoix = choisir;
  const liste = h('div', { class: 'reponses', role: 'listbox', id: 'reponses', 'aria-label': 'Résultats' }); let rangs = [], ici = 0, ordre = 0, pause;
  const champ = h('input', { type: 'search', placeholder: choisir ? 'Quel manga ajouter au mélange ?' : 'Trouver un manga', 'aria-label': 'Trouver un manga', role: 'combobox', 'aria-expanded': 'true', 'aria-controls': 'reponses', autocomplete: 'off' });
  const viser = (n) => { ici = Math.max(0, Math.min(rangs.length - 1, n)); rangs.forEach((x, i) => x.e.setAttribute('aria-selected', String(i === ici))); const x = rangs[ici]; if (x) { champ.setAttribute('aria-activedescendant', x.e.id); x.e.scrollIntoView({ block: 'nearest' }); } };
  const prendre = (s) => { const c = surChoix, t = champ.value.trim(); if (t.length > 1) memo('recents', JSON.stringify([t, ...lireRecents().filter((x) => sansAccent(x) !== sansAccent(t))].slice(0, 6))); palette.close(); if (c) c(s); else { if (ouvert) fermer(false); ouvrir(s); } };
  const groupe = (titre, l) => l.length ? [h('p', { class: 'sous' }, titre), ...l.map((s) => { const x = biblio.get(String(s.id)), e = h('div', { role: 'option', id: `rep-${rangs.length}`, 'aria-selected': 'false', onclick: () => prendre(s) }, couv(s), h('span', {}, h('strong', { class: 'titre' }, s.titre), h('span', { class: 'sous' }, x ? `${ETATS[x.etat]}, ${position(x)}` : infos(s)))); const n = rangs.push({ s, e }) - 1; e.addEventListener('pointermove', () => { if (ici !== n) viser(n); }); return e; })] : [];
  const chercher = () => {
    const moi = ++ordre, q = sansAccent(champ.value.trim()); clearTimeout(pause);
    const miens = [...biblio.values()].filter((e) => !api.cacheeChezMoi(e)).filter((e) => !q || [e.fiche.titre, ...e.fiche.autres].some((t) => sansAccent(t).includes(q))).sort(parDate).slice(0, q ? 5 : 7).map((e) => e.fiche);
    const poser = (ailleurs, etat) => { rangs = []; liste.replaceChildren(...groupe('Ma bibliothèque', miens), ...groupe('Sur MangaBaka', ailleurs), etat ? h('p', { class: 'sous etat', role: 'status' }, etat) : ''); viser(Math.min(ici, Math.max(0, rangs.length - 1))); };
    ici = 0; poser([], q.length > 1 ? 'Recherche sur MangaBaka' : miens.length ? '' : 'Tape un titre, dans n’importe quelle langue.');
    const recents = lireRecents(); if (!q && recents.length) liste.prepend(h('div', { class: 'recents' }, h('p', { class: 'sous' }, 'Recherches récentes'), h('div', { class: 'puces' }, recents.map((t) => h('button', { type: 'button', onclick: () => { champ.value = t; chercher(); champ.focus(); } }, t)), h('button', { type: 'button', class: 'discret', onclick: () => { memo('recents', '[]'); chercher(); champ.focus(); } }, 'Effacer'))));
    if (q.length > 1) pause = setTimeout(async () => {
      try { const r = await api.decouvrir({ q: champ.value.trim() }); if (moi === ordre) { const l = r.fiches.filter((s) => !biblio.has(String(s.id))).slice(0, 7); poser(l, l.length || miens.length ? '' : 'Aucun manga trouvé.'); } }
      catch (e) { if (moi === ordre) poser([], e.message); }
    }, 450);
  };
  champ.addEventListener('input', chercher);
  champ.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); viser(ici + (e.key === 'ArrowDown' ? 1 : -1)); }
    else if (e.key === 'Enter' && rangs[ici]) { e.preventDefault(); prendre(rangs[ici].s); }
    else if (e.key === 'Escape') { e.preventDefault(); palette.close(); }
  });
  palette.onclose = () => { ordre++; clearTimeout(pause); };
  palette.replaceChildren(h('div', { class: 'saisie' }, icone('loupe'), champ, h('kbd', {}, 'Échap')), liste); chercher(); palette.showModal(); champ.focus();
}
palette.addEventListener('click', (e) => { if (e.target === palette) palette.close(); });

/* ---------- Menu d'un manga : clic droit, ou appui long au doigt ---------- */

/** Un élément disparaît en fondu, puis seulement est vidé. */
function partir(...l) {
  for (const e of l) {
    const moi = e.depart = {}, fin = () => { if (e.depart !== moi) return; e.hidden = true; if (e === panneau) e.replaceChildren(); };
    if (calme.matches || !e.animate) { fin(); continue; }
    const a = e.animate(e === panneau ? { transform: 'translateX(2rem)', opacity: 0 } : { opacity: 0 }, { duration: 130, easing: 'ease-in', id: 'part', fill: 'forwards' });
    a.onfinish = () => { fin(); a.cancel(); };
  }
}
const menu = $('menu'), hasard = $('surprise');
function ouvrirMenu(s, x, y) {
  const e = biblio.get(String(s.id)), n = e && Math.floor(e.chapitre) + 1, clic = (f) => () => { menu.close(); Promise.resolve(f()).catch(rate); };
  const ligne = (ic, t, f, actif) => h('button', { type: 'button', class: actif ? 'actif' : 'ligne-menu', 'aria-pressed': actif == null ? null : String(actif), onclick: clic(f) }, icone(ic), h('span', {}, t));
  const flou = api.floue(s);
  menu.replaceChildren(h('p', { class: 'titre' }, s.titre), h('p', { class: 'sous' }, e ? `${ETATS[e.etat]}, ${position(e)}` : infos(s)),
    ligne('liste', 'Ouvrir la fiche', () => ouvrir(s)), ...(e ? [ligne('plus', `Noter le chapitre ${nb(n)}`, () => lire(e, n)),
      reste(e) > 0 && ligne('coche', `Tout noter comme lu (${nb(e.fiche.chapitres)})`, () => lire(e, e.fiche.chapitres)),
      ligne('epingle', epinglee(s.id) ? 'Ne plus épingler' : 'Épingler en haut', () => { const id = String(s.id); api.regler({ epingles: epinglee(id) ? reglages.epingles.filter((k) => k !== id) : [...reglages.epingles, id] }); redessiner(id); if (vue.dataset.nom === 'lecture' && !ouvert) { const h0 = scrollY; afficher(); scrollTo(0, h0); } })] : connecte ? [ligne('plus', 'Je le lis', () => ranger(s, 'reading')), ligne('range', 'À lire plus tard', () => ranger(s, 'plan_to_read'))] : []),
    ligne(flou ? 'oeil' : 'barre', flou ? 'Voir la couverture' : 'Flouter la couverture', () => { api.regler({ flou: true, series: { ...reglages.series, [s.id]: !flou } }); reflouter(); }),
    ligne('copie', 'Copier le titre', async () => { await navigator.clipboard.writeText(s.titre); avis('Titre copié.'); }),
    e ? h('div', { class: 'etats', role: 'group', 'aria-label': 'État' }, Object.entries(ETATS).map(([k, t]) => h('button', { type: 'button', 'aria-pressed': String(k === e.etat), onclick: clic(() => k !== e.etat && changer(s.id, { etat: k }, `Passé dans « ${t} ».`)) }, t))) : '');
  menu.showModal();
  const l = menu.offsetWidth, ht = menu.offsetHeight;
  menu.style.setProperty('left', `${Math.max(8, Math.min(innerWidth - l - 8, x))}px`); menu.style.setProperty('top', `${Math.max(8, Math.min(innerHeight - ht - 8, y))}px`);
}
for (const d of [menu, hasard]) d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
menu.addEventListener('contextmenu', (e) => { e.preventDefault(); if (e.target === menu) menu.close(); });
menu.addEventListener('keydown', (e) => {
  if (!['ArrowDown', 'ArrowUp'].includes(e.key)) return;
  e.preventDefault(); const l = [...menu.querySelectorAll('button')], i = l.indexOf(document.activeElement); l[(i + (e.key === 'ArrowDown' ? 1 : -1) + l.length) % l.length].focus();
});
const mangaSous = (cible) => { const z = cible.closest?.('[data-manga]'); return z && !z.matches('.suivi') ? z.querySelector('.couv')?.serie : cible.closest?.('.couv')?.serie; };
addEventListener('contextmenu', (e) => {
  if (e.target.closest('input,textarea,dialog')) return;
  const s = mangaSous(e.target);
  if (s) { e.preventDefault(); if (!appui.fait) ouvrirMenu(s, e.clientX, e.clientY); } else if (FENETRE && !String(getSelection())) e.preventDefault(); // le menu du navigateur n'a rien à faire dans l'app
});
/* Safari ne connaît pas le clic droit : on compte une demi-seconde de doigt posé. */
const appui = { t: 0, fait: false, x: 0, y: 0 };
addEventListener('pointerdown', (e) => {
  clearTimeout(appui.t); appui.fait = false; if (e.pointerType !== 'touch' || e.target.closest('dialog,button,input')) return;
  const s = mangaSous(e.target); if (!s) return; appui.x = e.clientX; appui.y = e.clientY;
  appui.t = setTimeout(() => { appui.fait = true; ouvrirMenu(s, appui.x, appui.y); }, 480);
});
addEventListener('pointermove', (e) => { if (Math.hypot(e.clientX - appui.x, e.clientY - appui.y) > 9) clearTimeout(appui.t); }, { passive: true });
for (const n of ['pointerup', 'pointercancel', 'scroll']) addEventListener(n, () => clearTimeout(appui.t), { passive: true });
// Le doigt qui se lève après un appui long ne doit ni ouvrir la fiche, ni fermer le menu.
addEventListener('click', (e) => { if (appui.fait) { appui.fait = false; e.preventDefault(); e.stopPropagation(); } }, true);

/* La fiche se prépare dès que la souris s'attarde sur une couverture. */
let avance;
addEventListener('pointerover', (e) => {
  clearTimeout(avance); if (e.pointerType !== 'mouse') return; const a = e.target.closest?.('a[href^="#/manga/"]'); if (!a) return;
  const id = a.getAttribute('href').slice(8); if (!api.estLue(id)) avance = setTimeout(() => api.lireFiche(id).catch(() => {}), 140);
});

/* ---------- Au hasard ---------- */

/** Un manga de ma bibliothèque qui attend. Plus il attend, plus il a de chances. */
function tirage(l) {
  const mois = (e) => Math.max(0, (Date.now() - new Date(e.maj)) / 2.63e9) || 0;
  const pot = l.filter((e) => ['reading', 'rereading', 'paused', 'plan_to_read', 'considering'].includes(e.etat) && reste(e) !== 0).map((e) => [e, 1 + Math.min(12, mois(e)) + Math.min(4, (reste(e) ?? 0) / 25)]);
  return () => {
    if (!pot.length) return null; let n = Math.random() * pot.reduce((t, x) => t + x[1], 0), i = 0; while (i < pot.length - 1 && (n -= pot[i][1]) > 0) i++;
    const [e] = pot.splice(i, 1)[0], m = Math.floor(mois(e)), r = reste(e);
    return [e.fiche, ['plan_to_read', 'considering'].includes(e.etat) ? 'Il attend dans ta liste.' : m >= 2 ? `Tu n’y as pas touché depuis ${m} mois.${r ? ` ${pluriel(r, 'chapitre')} à lire.` : ''}` : r ? `${pluriel(r, 'chapitre')} à lire.` : 'Tu es en train de le lire.'];
  };
}
async function surprise(tirer) {
  const x = await tirer(); if (!x) { if (hasard.open) hasard.close(); avis('Plus rien à proposer.'); return; }
  const [s, raison] = x;
  hasard.replaceChildren(fond(s) ?? '', couv(s, true), h('div', {}, h('p', { class: 'sous' }, infos(s)), h('h2', {}, s.titre), h('p', {}, raison)),
    h('div', { class: 'actions' }, bouton('Ouvrir la fiche', () => { hasard.close(); ouvrir(s); }, 'fort'), bouton([icone('hasard'), 'Un autre'], () => surprise(tirer))));
  if (!hasard.open) hasard.showModal();
}

/* ---------- Reprendre les réglages laissés dans le navigateur ---------- */

const LAISSER = new Set(['niohi.biblio', 'niohi.jeton', 'niohi.repris']);
/** Dans l'ancien navigateur : dépose photo et réglages auprès du programme, une fois. */
async function deposer() {
  const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('niohi.') && !LAISSER.has(k)) o[k] = localStorage.getItem(k); }
  let texte = 'C’est repris. Tu peux fermer cette page, Niohi a maintenant sa propre fenêtre.';
  try { await api.local('deposer', JSON.stringify(o)); } catch (e) { texte = e.message; }
  document.body.replaceChildren(h('main', {}, vide(texte))); await new Promise(() => {});
}
function proposerReprise() {
  const b = h('section', { class: 'reprise-reglages', 'aria-label': 'Reprendre mes réglages' }, h('p', {}, h('b', {}, 'Niohi a maintenant sa propre fenêtre. '), 'Ta photo et tes réglages sont restés dans ton navigateur.'),
    h('div', { class: 'actions' }, bouton('Les reprendre', async () => {
      await api.local('reprendre', '');
      for (let i = 0; i < 45; i++) {
        await new Promise((f) => { setTimeout(f, 700); });
        const { valeur } = await (await fetch('/local/depot')).json(); if (!valeur) continue;
        for (const [k, v] of Object.entries(JSON.parse(valeur))) if (k.startsWith('niohi.') && !LAISSER.has(k) && typeof v === 'string') localStorage.setItem(k, v);
        memo('repris', '1'); location.reload(); return;
      }
      throw new Error('Le navigateur n’a pas répondu. Réessaie.');
    }, 'fort'), bouton('Non merci', () => { memo('repris', '1'); b.remove(); })));
  $('barre').after(b);
}

/* ---------- Verre ---------- */

/** Le bord de la barre dévie ce qui passe dessous, comme une goutte. La carte dit, pour chaque point, vers où regarder. */
function lentille() {
  const barre = $('barre'), l = Math.round(barre.offsetWidth), ht = Math.round(barre.offsetHeight), r = ht / 2, bord = ht * 0.42, c = document.createElement('canvas');
  c.width = l; c.height = ht; const x = c.getContext('2d'), im = x.createImageData(l, ht);
  for (let j = 0, i = 0; j < ht; j++) for (let k = 0; k < l; k++, i += 4) {
    const dx = k + 0.5 - Math.max(r, Math.min(l - r, k + 0.5)), dy = j + 0.5 - r, d = Math.hypot(dx, dy) || 1, t = Math.max(0, 1 - (r - d) / bord), f = Math.min(1, t) ** 2 * 127;
    im.data[i] = 128 - (dx / d) * f; im.data[i + 1] = 128 - (dy / d) * f; im.data[i + 2] = 128; im.data[i + 3] = 255;
  }
  x.putImageData(im, 0, 0);
  const carte = document.querySelector('#lentille feImage');
  for (const [k, v] of Object.entries({ x: 0, y: 0, width: l, height: ht, href: c.toDataURL() })) carte.setAttribute(k, v);
  barre.classList.add('lentille');
}
let taille; const surTaille = new ResizeObserver(() => { clearTimeout(taille); taille = setTimeout(lentille, 120); });
// Seuls Edge et Chrome savent dévier ce qui est derrière. Ailleurs, le verre reste simplement dépoli.
if (!api.tel && navigator.userAgentData && !matchMedia('(prefers-reduced-transparency:reduce)').matches) surTaille.observe($('barre'));

/* ---------- Navigation ---------- */

let derniere = '#/';
const hauteurs = new Map();
/** Passe d'un écran à l'autre en fondu, quand le navigateur sait le faire. */
function glisser(change) {
  if (!document.startViewTransition || calme.matches || document.hidden) { change(); return; }
  const t = document.startViewTransition(change); t.ready.catch(() => {}); t.finished.catch(() => {}); t.updateCallbackDone.catch(rate);
}
for (const a of document.querySelectorAll('nav a')) a.addEventListener('click', () => { if (a.getAttribute('aria-current') === 'page' && !ouvert) scrollTo({ top: 0, behavior: calme.matches ? 'auto' : 'smooth' }); });
function afficher() {
  const mien = ++tour, [chemin, params = ''] = (derniere.slice(1) || '/').split('?'), nom = chemin.split('/')[1] || 'lecture';
  vue.replaceChildren(); vue.dataset.nom = nom;
  for (const a of document.querySelectorAll('nav a')) if (a.dataset.vue === nom) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  ({ lecture, decouvrir, actus, moi, ranger: aRanger }[nom] ?? lecture)(new URLSearchParams(params), mien);
}
function router(premier = false) {
  const m = location.hash.match(/^#\/manga\/(\d+)$/);
  if (m) { if (premier) afficher(); montrer(m[1], biblio.get(m[1])?.fiche); return; }
  fermer(false); const neuve = location.hash || '#/';
  // Revenir d'une fiche ne recharge pas la liste : on la retrouve à la même place.
  if (premier) { derniere = neuve; afficher(); return; }
  if (neuve === derniere) return;
  hauteurs.set(derniere, scrollY); derniere = neuve;
  // Chaque page se retrouve là où on l'avait laissée. Recliquer sur son onglet remonte en haut.
  glisser(() => { if (derniere !== neuve) return; afficher(); scrollTo(0, hauteurs.get(neuve) ?? 0); });
}
async function synchro() {
  try { await api.synchroniser(); }
  catch (e) { if (e.code === 401) connecte = false; throw e; }
}

addEventListener('popstate', () => router());
$('rapide').addEventListener('click', () => ouvrirPalette());
$('flou').addEventListener('click', () => { api.regler({ flou: !reglages.flou }); reflouter(); avis(reglages.flou ? 'Le flou est remis.' : 'Toutes les couvertures sont montrées.'); });
reflouter();
$('theme').addEventListener('click', () => { const t = document.documentElement.dataset.theme === 'clair' ? 'sombre' : 'clair'; document.documentElement.dataset.theme = t; memo('theme', t); });
voile.addEventListener('click', () => fermer());
addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if ($('menu').open || $('image').open || $('surprise').open) return; if (palette.open) palette.close(); else ouvrirPalette(); return; }
  if (document.querySelector('dialog[open]')) return;
  if (e.key === 'Escape' && ouvert) { e.preventDefault(); document.activeElement?.blur(); fermer(); }
  else if (e.key === '/' && !e.target.closest('input,textarea,select')) { e.preventDefault(); ouvrirPalette(); }
  else if (e.key === 'Tab' && ouvert) {
    // Le clavier reste dans la fiche tant qu'elle est ouverte.
    const l = [...panneau.querySelectorAll('a[href],button:not(:disabled),input,select,textarea,summary')], bout = e.shiftKey ? l[0] : l.at(-1);
    if (document.activeElement === bout || !panneau.contains(document.activeElement)) { e.preventDefault(); (e.shiftKey ? l.at(-1) : l[0])?.focus(); }
  }
});
// Les liens vers le web s'ouvrent dans le navigateur habituel, là où les comptes sont déjà connectés.
addEventListener('click', (e) => {
  const a = e.target.closest?.('a[href^="http"]'); if (!a) return;
  if (api.tel) { a.target = '_blank'; a.rel = 'noopener'; return; }
  e.preventDefault(); api.local('ouvrir', a.href).catch(rate);
});
if (api.tel) navigator.serviceWorker?.register('hors-ligne.js').catch(() => {});
else setInterval(async () => { if (await api.lireTemps()) rafraichirTemps(); }, 30000);
coin();

if (location.search === '?reprise' && !FENETRE && !api.tel) await deposer();
api.relire(); await api.lireTemps();
try { connecte = (await api.local('etat')).connecte; } catch (e) { rate(e); }
if (!connecte) api.oublier();
router(true);
if (FENETRE && !memo('repris')) proposerReprise();
if (connecte) {
  const avant = JSON.stringify([...biblio.values()].map((e) => [e.fiche.id, e.etat, e.chapitre, e.note, e.fiche.chapitres, e.fiche.anime]));
  // On ne redessine la bibliothèque que si quelque chose a changé ailleurs.
  synchro().then(() => { if (avant !== JSON.stringify([...biblio.values()].map((e) => [e.fiche.id, e.etat, e.chapitre, e.note, e.fiche.chapitres, e.fiche.anime])) && vue.dataset.nom === 'lecture' && !vue.contains(document.activeElement?.closest('input'))) afficher(); }).catch((e) => { rate(e); if (!connecte) afficher(); });
}
