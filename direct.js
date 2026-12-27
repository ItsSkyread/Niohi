// Sur iPhone, pas de programme derrière la page : c'est elle qui parle à MangaBaka. Même rôle et mêmes règles que MangaBaka.cs sur le PC.

const ADRESSE = 'https://api.mangabaka.org', CLE = 'niohi.jeton', FRAICHEUR = 10 * 60 * 1000;
const ECRITURE = /^\/v1\/my\/library\/\d+$/, LECTURE = /^\/v[12]\/[a-z0-9/-]+$/, COMPTE = /^\/v[12]\/my\//, JETON = /^mb-[\x21-\x7e]{8,300}$/;

/** Laisse passer quatre demandes d'un coup, puis une par intervalle : 30 recherches et 180 autres demandes par minute. */
function rythme(intervalle) {
  let prochain = 0;
  return {
    attendre() { const ici = Date.now(), quand = Math.max(prochain - intervalle * 3, ici); prochain = Math.max(prochain, quand) + intervalle; return new Promise((f) => { setTimeout(f, quand - ici); }); },
    suspendre(t) { prochain = Math.max(prochain, Date.now() + t + intervalle * 3); },
  };
}
const recherche = rythme(2100), general = rythme(350), ecriture = rythme(350), memoire = new Map();
const reponse = (status, corps) => ({ status, ok: status >= 200 && status < 300, text: async () => corps, json: async () => JSON.parse(corps) });

async function envoyer(methode, chemin, cle, corps, jeton) {
  // Un chapitre noté ne doit pas attendre derrière une longue synchronisation.
  const r = methode !== 'GET' ? ecriture : /^\/v\d\/series\/search$/.test(chemin) ? recherche : general;
  for (let essai = 0; ; essai++) {
    await r.attendre();
    // Pas de redirection : le jeton ne doit jamais partir vers une autre adresse.
    const x = await fetch(ADRESSE + cle, { method: methode, redirect: 'error', credentials: 'omit', signal: AbortSignal.timeout(30000), body: corps || undefined, headers: { ...(jeton ? { 'x-api-key': jeton } : {}), ...(corps ? { 'Content-Type': 'application/json' } : {}) } });
    if (x.status === 429 && essai < 2) { const pause = Number(x.headers.get('Retry-After')) || 5; if (pause <= 20) { r.suspendre(pause * 1000); continue; } }
    return reponse(x.status, await x.text());
  }
}

async function connecter(jeton) {
  jeton = jeton.trim();
  if (!JETON.test(jeton)) return 'Un jeton MangaBaka commence par « mb- ». Vérifie que tu l’as copié en entier.';
  let code; try { code = (await envoyer('GET', '/v1/my/library', '/v1/my/library?limit=1', null, jeton)).status; } catch { return 'MangaBaka ne répond pas. Vérifie ta connexion internet.'; }
  if (code === 401 || code === 403) return 'MangaBaka refuse ce jeton. Crées-en un nouveau.';
  if (code !== 200) return `MangaBaka a répondu avec une erreur (${code}). Réessaie dans un moment.`;
  localStorage.setItem(CLE, jeton); return null;
}

/** Mêmes adresses que le programme du PC : /api/… part vers MangaBaka, /local/… reste ici. */
export async function demander(cible, { method = 'GET', body } = {}) {
  if (cible.startsWith('/local/')) {
    const action = cible.slice(7); let erreur = null;
    if (action === 'connecter') erreur = await connecter(JSON.parse(body).valeur); else if (action === 'deconnecter') localStorage.removeItem(CLE); else if (action !== 'etat') return reponse(404, '{}');
    return reponse(200, JSON.stringify({ connecte: localStorage.getItem(CLE) != null, erreur }));
  }
  const cle = cible.slice(4), chemin = cle.split('?')[0], compte = COMPTE.test(chemin), jeton = compte ? localStorage.getItem(CLE) : null;
  if (!(method === 'GET' ? LECTURE : ECRITURE).test(chemin)) return reponse(404, '{}');
  if (compte && !jeton) return reponse(401, '{}');
  const m = !compte && memoire.get(cle); if (m && Date.now() - m.quand < FRAICHEUR) return m.r;
  let r; try { r = await envoyer(method, chemin, cle, body, jeton); } catch { return reponse(502, '{}'); }
  // Le tri au hasard doit changer à chaque fois.
  if (!compte && r.status === 200 && !cle.includes('sort_by=random')) { memoire.set(cle, { quand: Date.now(), r }); if (memoire.size > 200) memoire.delete(memoire.keys().next().value); }
  return r;
}
