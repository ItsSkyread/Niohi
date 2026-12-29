// Tout ce qui touche aux données : appels, mise en forme des fiches, bibliothèque gardée sur ce PC.

export class Erreur extends Error { constructor(texte, code) { super(texte); this.code = code; } }

const MESSAGES = {
  401: 'MangaBaka ne reconnaît plus ton compte. Reconnecte-le dans l’onglet Moi.',
  403: 'MangaBaka refuse cette action.',
  404: 'MangaBaka ne trouve pas cette page.',
  429: 'Trop de demandes d’un coup. Attends une minute.',
  502: 'MangaBaka ne répond pas. Vérifie ta connexion internet.',
};

/** Sur le PC, la page parle au programme. En ligne (iPhone), elle s'adresse directement à MangaBaka. */
export const tel = location.protocol === 'https:';
const envoyer = tel ? (await import('./direct.js')).demander : fetch;

export async function appel(chemin, parametres = {}, options = {}) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(parametres)) for (const x of [v].flat()) if (x != null && x !== '') p.append(k, x);
  let r;
  try {
    r = await envoyer(`/api${chemin}${p.size ? `?${p}` : ''}`, {
      method: options.methode ?? 'GET',
      body: options.corps ? JSON.stringify(options.corps) : undefined,
      headers: options.corps ? { 'Content-Type': 'application/json' } : {},
    });
  } catch { throw new Erreur('Niohi est arrêté. Relance le programme.', 0); }
  if (!r.ok) throw new Erreur(MESSAGES[r.status] ?? `MangaBaka a répondu avec une erreur (${r.status}).`, r.status);
  const texte = await r.text();
  try { return texte ? JSON.parse(texte) : {}; } catch { throw new Erreur('La réponse de MangaBaka est illisible.', r.status); }
}

export async function local(action, valeur) {
  const r = await envoyer(`/local/${action}`, valeur === undefined ? {} : { method: 'POST', body: JSON.stringify({ valeur }), headers: { 'Content-Type': 'application/json' } });
  if (!r.ok) throw new Erreur('Niohi n’a pas pu faire cette action.', r.status);
  const j = await r.json();
  if (j.erreur) throw new Erreur(j.erreur);
  return j;
}

/* ---------- Fiches ---------- */

const nombre = (v) => { const n = parseFloat(v); return Number.isFinite(n) ? n : null; };
const noms = (l) => (Array.isArray(l) ? l.map((x) => (typeof x === 'string' ? x : x?.name)).filter(Boolean) : []);

function couverture(s) {
  const c = s.cover ?? s.cover_image;
  if (!c) return { petite: null, grande: null };
  const lire = (v) => (typeof v === 'string' ? v : v?.x1 ?? v?.url) || null;
  // Adresse à taille choisie, quand MangaBaka en donne une.
  const taille = (l) => (typeof c.url_template === 'string' ? c.url_template.replace('{width}', l).replace('{format}', 'avif') : null);
  if (c.url_template) return { petite: taille(360), grande: taille(560) };
  const grande = lire(c.x350) ?? lire(c.x250) ?? lire(c.x150) ?? lire(c.raw);
  return { petite: lire(c.x250) ?? grande, grande };
}

// La v1 donne des titres tout prêts, la v2 une liste par langue.
function titres(s) {
  const l = (Array.isArray(s.titles) ? s.titles : []).filter((t) => t?.title);
  const a = (t, x) => (t.traits ?? []).includes(x);
  const latin = (t) => /-latn$/i.test(t.language ?? '');
  const romanise = s.romanized_title || (l.find((t) => latin(t) && a(t, 'native')) ?? l.find(latin))?.title;
  const francais = l.find((t) => t.language === 'fr')?.title;
  const anglais = l.find((t) => t.language === 'en' && a(t, 'official')) ?? null;
  const natif = s.native_title || l.find((t) => a(t, 'native') && !latin(t))?.title;
  // MangaBaka écrit « unknown title » quand il hésite : mieux vaut alors un titre d'une autre langue.
  const titre = (/^unknown title/i.test(s.title ?? '') ? null : s.title) || anglais?.title || romanise || l.find((t) => t.language === 'en')?.title || natif || l[0]?.title || 'Sans titre';
  return { titre, autres: [...new Set([francais, romanise, natif])].filter((t) => t && t !== titre) };
}

/** Les étiquettes qui révèlent l'histoire, et celles à peine présentes, restent cachées. */
function themes(s) {
  const l = [s.tags_v2, s.tags].find((t) => typeof t?.[0] === 'object') ?? [];
  return { genres: s.genres?.length ? noms(s.genres) : l.filter((t) => t.is_genre).map((t) => t.name), tags: l.filter((t) => !t.is_genre && !t.is_spoiler && t.weight !== 'incidental').map((t) => t.name) };
}

const tousLiens = (l) => (Array.isArray(l) ? l : []).filter((x) => /^https?:/.test(x?.url ?? '')).map((x) => ({ url: x.url, nom: x.name_display || x.name || new URL(x.url).hostname, genre: x.type, langue: (x.language ?? '').toLowerCase() }));

export function fiche(s) {
  return {
    id: s.id ?? s.series_id, ...titres(s), couv: couverture(s),
    type: (s.type ?? s.media_type ?? '').toLowerCase(), statut: (s.status ?? '').toLowerCase(),
    annee: s.year ?? s.published_year ?? (Number(s.published?.start_date?.slice(0, 4)) || null), note: nombre(s.rating),
    chapitres: nombre(s.total_chapters), tomes: nombre(s.final_volume),
    ...themes(s),
    auteurs: noms(s.authors), dessinateurs: noms(s.artists), resume: s.description ?? '',
    classement: s.content_rating ?? null, anime: s.anime?.exists ?? (s.has_anime == null ? null : /^(true|yes|1)$/i.test(String(s.has_anime))),
    place: s.popularity?.global?.current ?? null, placeAvant: s.popularity?.global?.history?.['1mo'] ?? null, avis: nombre(s.rating_count),
    ailleurs: Object.entries(s.source ?? {}).map(([k, v]) => [k, v?.rating_normalized]).filter((x) => x[1] != null), liens: tousLiens(s.links_v2 ?? s.links), fusion: s.state === 'merged' ? s.merged_with : null,
  };
}

const liste = (j) => (Array.isArray(j.data) ? j.data : Array.isArray(j.results) ? j.results : []);
const fiches = (j) => liste(j).map((x) => fiche(x.series ?? x)).filter((s) => s.id != null);

/* ---------- Réglages d'affichage, gardés sur ce PC ---------- */

export const cleGenre = (g) => g.toLowerCase().replace(/['’]/g, '').replace(/[\s-]+/g, '_');
export const CLASSEMENTS = ['safe', 'suggestive', 'erotica', 'pornographic'];
const JAMAIS = ['lolicon', 'shotacon']; // jamais proposés, quels que soient les réglages
// `regles` : 'flou' ou 'cache' par catégorie (genre ou thème), ou par type avec « type: » devant. `series` : mon choix pour un manga précis.
export const reglages = { montrer: ['safe', 'suggestive'], flouter: ['erotica', 'pornographic'], cacher: [], regles: {}, series: {}, themes: {}, flou: true, sansFlous: false, mesNotes: true, taille: 'moyen', epingles: [], laisses: {} };
try { Object.assign(reglages, JSON.parse(localStorage.getItem('niohi.reglages') ?? '{}')); } catch { localStorage.removeItem('niohi.reglages'); }
for (const k of reglages.genresFlous ?? []) reglages.regles[k] ??= 'flou'; // réglage de la version 2.2
delete reglages.genresFlous;
export function regler(change) { Object.assign(reglages, change); localStorage.setItem('niohi.reglages', JSON.stringify(reglages)); }

const categories = (s) => [...s.genres, ...s.tags].map(cleGenre);
const regle = (s, r) => reglages.regles[`type:${s.type}`] === r || categories(s).some((k) => reglages.regles[k] === r);
export const floue = (s) => reglages.flou && aFlouter(s);
/** Mon réglage pour cette couverture, même quand le flou est levé d'un coup. */
export function aFlouter(s) {
  if (s.id in reglages.series) return reglages.series[s.id];
  // Sans classement connu, on floute dès que des séries plus osées ont pu passer.
  const c = s.classement ? reglages.flouter.includes(s.classement) : reglages.flouter.some((x) => reglages.montrer.includes(x));
  return c || regle(s, 'flou') || categories(s).some((k) => JAMAIS.includes(k));
}
export const cachee = (s) => regle(s, 'cache');
export const cacheeChezMoi = (e) => cachee(e.fiche) || reglages.cacher.includes(e.fiche.classement);
const caches = () => Object.keys(reglages.regles).filter((k) => reglages.regles[k] === 'cache');
const base = () => ({ content_rating: reglages.montrer });
const calme = (l) => l.filter((s) => (!s.classement || reglages.montrer.includes(s.classement)) && !cachee(s) && !categories(s).some((k) => JAMAIS.includes(k)));

export const genres = async () => liste(await appel('/v1/genres')).filter((x) => x.value && !JAMAIS.includes(cleGenre(x.value)));

/* ---------- Filtres : 1 pour inclure, -1 pour exclure ---------- */

export const sansFiltre = () => ({ type: {}, statut: {}, genre: {}, theme: {}, moyenne: 0, de: '', a: '', anime: '', maNote: 0, maNoteMax: 100, notee: '', mot: false, cacher: false });
const cote = (o, v) => Object.keys(o).filter((k) => o[k] === v);
const GENRES_API = new Set('action adult adventure avant_garde award_winning boys_love comedy doujinshi drama ecchi erotica fantasy gender_bender girls_love gourmet harem hentai historical horror josei lolicon mahou_shoujo martial_arts mature mecha music mystery psychological romance school_life sci_fi seinen shotacon shoujo shoujo_ai shounen shounen_ai slice_of_life smut sports supernatural suspense thriller tragedy yaoi yuri'.split(' '));
const idTheme = (k) => reglages.themes[k]?.id;
const enGenres = (l) => l.map((k) => (k === 'sci_fi' ? 'sci-fi' : k));
const demande = (f) => ({
  type: cote(f.type, 1), type_not: [...new Set([...cote(f.type, -1), ...caches().filter((k) => k.startsWith('type:')).map((k) => k.slice(5))])], status: cote(f.statut, 1), status_not: cote(f.statut, -1),
  genre: enGenres(cote(f.genre, 1)), genre_not: enGenres([...new Set([...cote(f.genre, -1), ...caches().filter((k) => GENRES_API.has(k)), ...JAMAIS])]),
  tag: cote(f.theme, 1).map(idTheme).filter(Boolean), tag_not: [...new Set([...cote(f.theme, -1), ...caches().filter((k) => !GENRES_API.has(k))].map(idTheme).filter(Boolean))].slice(0, 100), rating_lower: f.moyenne || null,
  published_start_date_lower: f.de || null, published_start_date_upper: f.a ? `${f.a}-12-31` : null, has_anime: f.anime || null,
});
const accepte = (o, l) => { const oui = cote(o, 1); return (!oui.length || oui.some((k) => l.includes(k))) && !cote(o, -1).some((k) => l.includes(k)); };
/** Le même tri que MangaBaka, sur ma bibliothèque : un des types choisis, mais tous les genres choisis. */
export function passe(f, e) {
  const s = e.fiche, g = s.genres.map(cleGenre), t = categories(s);
  return accepte(f.type, [s.type]) && accepte(f.statut, [s.statut]) && cote(f.genre, 1).every((k) => g.includes(k)) && !cote(f.genre, -1).some((k) => g.includes(k))
    && cote(f.theme, 1).every((k) => t.includes(k)) && !cote(f.theme, -1).some((k) => t.includes(k))
    && (!f.moyenne || (s.note ?? 0) >= f.moyenne) && (!f.de || (s.annee ?? 0) >= Number(f.de)) && (!f.a || (s.annee ?? 9999) <= Number(f.a)) && (!f.anime || s.anime === (f.anime === 'true'))
    && ((!f.maNote && f.maNoteMax === 100) || (e.note != null && e.note >= f.maNote && e.note <= f.maNoteMax)) && (!f.notee || (e.note != null) === (f.notee === 'oui')) && (!f.mot || !!e.memo);
}

const graineHasard = (Math.random() * 2 - 1).toFixed(4); // un même hasard de page en page, sans doublon
export const TRIS = {
  tendances: { sort_by: 'trending_7d' }, nouveautes: { sort_by: 'published_start_date_desc', rating_lower: 1 }, suivis: { sort_by: 'popularity_asc' },
  notes: { sort_by: 'score_desc', rating_lower: 1 }, longs: { sort_by: 'chapters_desc' }, hasard: { sort_by: 'random', random_seed: graineHasard },
};
const VITRINES = { hausse: '/v2/series/discover/rising', pepites: '/v2/series/discover/hidden-gems' };
/** Ajoute le nombre d'avis, que la recherche ne donne pas. */
export async function compterAvis(l) {
  const j = await appel('/v2/series/batch', { id: l.map((s) => s.id).slice(0, 50) }), n = new Map(liste(j).map((x) => [x.id, nombre(x.rating_count)]));
  for (const s of l) s.avis = n.get(s.id) ?? s.avis;
}
export async function chercherThemes(q) {
  return liste(await appel('/v1/tags', { q, is_genre: false, limit: 30, content_rating: reglages.montrer })).filter((t) => !t.is_spoiler && !t.merged_with && t.series_count > 0 && !JAMAIS.includes(cleGenre(t.name))).slice(0, 12).map((t) => ({ id: t.id, nom: t.name, cle: cleGenre(t.name), n: t.series_count }));
}
/** Une page de séries. `f.tri` vaut 'toi' pour les recommandations du compte. Avec des mots, MangaBaka classe par pertinence. */
export async function decouvrir(f, page = 1) {
  if (!f.q && VITRINES[f.tri]) {
    // Ces deux sélections de MangaBaka n'ont qu'une page et presque aucun filtre : on trie ici.
    const j = await appel(VITRINES[f.tri], { limit: 20, schema: 'full', ...base() });
    return { fiches: calme(fiches(j)).filter((s) => passe({ ...sansFiltre(), ...f.filtre }, { fiche: s, note: null }) && !(f.filtre?.cacher && biblio.has(String(s.id)))), suite: false };
  }
  const p = { ...demande(f.filtre ?? sansFiltre()), page, limit: 30, ...base() };
  const j = f.q ? await appel('/v1/series/search', { ...p, q: f.q })
    : f.tri === 'toi' ? await appel('/v1/my/series/recommendations', p) : await appel('/v1/series/search', { ...p, ...TRIS[f.tri], rating_lower: Math.max(p.rating_lower ?? 0, TRIS[f.tri]?.rating_lower ?? 0) || null });
  return { fiches: calme(fiches(j)).filter((s) => !f.filtre?.cacher || !biblio.has(String(s.id))), suite: j.pagination?.next != null, total: j.pagination?.count ?? null };
}

async function chercherFiche(id, sauts = 0) {
  const s = fiche((await appel(`/v1/series/${id}`)).data ?? {});
  return s.fusion && sauts < 3 ? chercherFiche(s.fusion, sauts + 1) : s;
}
const lues = new Map();
/** Une fiche déjà lue revient tout de suite pendant cinq minutes. Le survol d'une couverture s'en sert pour prendre de l'avance. */
export function lireFiche(id) {
  id = String(id); const m = lues.get(id); if (m && Date.now() - m.quand < 3e5) return m.s;
  const s = chercherFiche(id); lues.set(id, { quand: Date.now(), s }); s.catch(() => lues.delete(id));
  if (lues.size > 120) lues.delete(lues.keys().next().value);
  return s;
}
export const estLue = (id) => lues.has(String(id));
export const semblables = async (id) => calme(fiches(await appel(`/v1/series/${id}/similar`, { limit: 20 })));
export const liens = async (id) => tousLiens(liste(await appel(`/v1/series/${id}/links`)));
export const relations = async (id) => liste(await appel(`/v1/series/${id}/relationships`, { limit: 50 }))
  .filter((x) => x.series).map((x) => ({ ...fiche(x.series), lien: x.relation_type })).filter((s) => calme([s]).length);

export async function melanger(ids) {
  const j = await appel('/v1/series/mix', { series: ids, limit: 24, ...base() });
  return { fiches: calme(fiches(j)), points: (j.dna ?? []).filter((d) => d.name).sort((a, b) => b.weight - a.weight).slice(0, 8).map((d) => d.name) };
}

export async function actus(page) {
  const j = await appel('/v1/news', { page, limit: 20 });
  return {
    articles: liste(j).filter((n) => n.title).map((n) => ({
      titre: n.title, url: n.url, auteur: n.author, date: n.published_at,
      source: { ann: 'Anime News Network', mal: 'MyAnimeList', anidb: 'AniDB' }[n.source_name?.toLowerCase()] ?? n.source_name,
      fiches: calme((n.series ?? []).map(fiche).filter((s) => s.id != null)),
    })),
    suite: j.pagination?.next != null,
  };
}

/* ---------- Bibliothèque ---------- */

const CLE = 'niohi.biblio';
export const biblio = new Map();
let lue = false;

/* Les chapitres sortis depuis la dernière visite : MangaBaka ne donne que le total, on compare donc avec celui d'avant. */
export const sorties = [];
try { sorties.push(...JSON.parse(localStorage.getItem('niohi.sorties') ?? '[]')); } catch { localStorage.removeItem('niohi.sorties'); }
function noterSortie(id, avant, apres) {
  if (!(avant > 0 && apres > avant)) return;
  const i = sorties.findIndex((x) => x.id === id), vieille = i < 0 ? null : sorties.splice(i, 1)[0];
  sorties.unshift({ id, de: vieille?.de ?? avant, a: apres, quand: new Date().toISOString() });
  const limite = new Date(Date.now() - 30 * 864e5).toISOString(), l = sorties.filter((x) => x.quand > limite).slice(0, 150);
  sorties.splice(0, sorties.length, ...l); localStorage.setItem('niohi.sorties', JSON.stringify(l));
}
/** La fiche complète remplace celle de la bibliothèque. */
export function rafraichir(s) {
  const e = biblio.get(String(s.id)); if (!e) return;
  noterSortie(String(s.id), e.fiche.chapitres, s.chapitres); e.fiche = { ...s }; garder();
}

function garder() {
  // Résumés et liens prendraient trop de place : on les relit sur la fiche. Les thèmes servent aux filtres.
  const l = [...biblio.values()].map((e) => ({ ...e, fiche: { ...e.fiche, resume: '', liens: [], ailleurs: [] } }));
  try { localStorage.setItem(CLE, JSON.stringify(l)); } catch { localStorage.removeItem(CLE); }
}
export function relire() {
  if (lue) return; lue = true;
  try { for (const e of JSON.parse(localStorage.getItem(CLE) ?? '[]')) biblio.set(String(e.fiche.id), e); } catch { localStorage.removeItem(CLE); }
}
export function oublier() { biblio.clear(); sorties.length = 0; localStorage.removeItem('niohi.sorties'); localStorage.removeItem(CLE); }

const entree = (x) => {
  const e = x.entry ?? x, s = x.Series ?? x.series;
  if (!s) return null;
  return { fiche: fiche(s), etat: e.state, chapitre: nombre(e.progress_chapter) ?? 0, tome: nombre(e.progress_volume) ?? 0, note: nombre(e.rating), memo: e.note ?? '', maj: e.updated_at ?? e.created_at ?? '' };
};

/** Temps de lecture par œuvre, compté par Dokja sur ce PC : { tachimanga, pc, iphone, estime } en secondes. Vide sur iPhone et sans Dokja. */
export const temps = new Map();
export async function lireTemps() {
  if (tel) return false;
  let o; try { o = (await (await fetch('/local/temps')).json()).oeuvres; } catch { return false; }
  // Fichier absent ou illisible à cet instant : on garde ce qu'on savait.
  if (!o || typeof o !== 'object') return false;
  const avant = JSON.stringify([...temps]); temps.clear();
  for (const [id, t] of Object.entries(o)) { const l = Object.entries(t ?? {}).filter(([, s]) => Number.isFinite(s) && s > 0); if (l.length) temps.set(id, Object.fromEntries(l)); }
  return avant !== JSON.stringify([...temps]);
}
export const tempsDe = (id) => Object.values(temps.get(String(id)) ?? {}).reduce((n, s) => n + s, 0);

const ecritures = new Map(); // une écriture à la fois par manga, sinon deux « +1 » rapides peuvent arriver dans le désordre
let revision = 0;

export async function synchroniser() {
  for (let essai = 0; ; essai++) {
    const depart = revision, recue = new Map();
    for (let page = 1; page <= 200; page++) {
      const j = await appel('/v2/my/library', { page, limit: 100, schema: 'full' });
      const l = liste(j);
      for (const x of l) { const e = entree(x); if (e?.fiche.id != null) recue.set(String(e.fiche.id), e); }
      if (j.pagination?.next == null || !l.length) break;
    }
    // Une lecture notée pendant la synchro serait écrasée par une réponse plus ancienne : on relit.
    if ((depart !== revision || ecritures.size) && essai < 2) { await Promise.allSettled([...ecritures.values()]); continue; }
    if (depart !== revision || ecritures.size) return;
    for (const [k, v] of recue) noterSortie(k, biblio.get(k)?.fiche.chapitres, v.fiche.chapitres);
    biblio.clear(); for (const [k, v] of recue) biblio.set(k, v);
    garder(); return;
  }
}

function ecrire(id, tache) {
  revision++;
  const suite = (ecritures.get(id) ?? Promise.resolve()).catch(() => {}).then(tache);
  ecritures.set(id, suite);
  const fin = () => { if (ecritures.get(id) === suite) ecritures.delete(id); };
  suite.then(fin, fin);
  return suite;
}

const CHAMPS = { etat: 'state', chapitre: 'progress_chapter', tome: 'progress_volume', note: 'rating', memo: 'note' };

/** Change la fiche tout de suite, puis prévient MangaBaka. En cas de refus, l'ancienne valeur revient. */
export async function modifier(id, change) {
  id = String(id);
  const e = biblio.get(id); if (!e) throw new Erreur('Ce manga n’est pas dans ta bibliothèque.');
  const avant = Object.fromEntries(Object.keys(change).map((k) => [k, e[k]])), maj = e.maj;
  Object.assign(e, change, { maj: new Date().toISOString() }); garder();
  try {
    await ecrire(id, () => appel(`/v1/my/library/${id}`, {}, { methode: 'PUT', corps: Object.fromEntries(Object.entries(change).map(([k, v]) => [CHAMPS[k], v === '' ? null : v])) }));
  } catch (x) {
    // Seulement si rien de plus récent n'a été noté entre-temps.
    if (Object.keys(change).every((k) => e[k] === change[k])) { Object.assign(e, avant, { maj }); garder(); }
    throw x;
  }
}

export async function ajouter(f, etat) {
  const id = String(f.id);
  await ecrire(id, () => appel(`/v1/my/library/${id}`, {}, { methode: 'POST', corps: { state: etat } }));
  biblio.set(id, { fiche: f, etat, chapitre: 0, tome: 0, note: null, memo: '', maj: new Date().toISOString() }); garder();
}
export async function retirer(id) {
  id = String(id);
  await ecrire(id, () => appel(`/v1/my/library/${id}`, {}, { methode: 'DELETE' }));
  biblio.delete(id); garder();
}
