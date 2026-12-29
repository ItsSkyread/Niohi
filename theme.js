// Avant l'affichage, pour éviter un éclair de la mauvaise couleur.
document.documentElement.dataset.theme = localStorage.getItem('niohi.theme') || 'sombre';
try { document.documentElement.dataset.taille = JSON.parse(localStorage.getItem('niohi.reglages') ?? '{}').taille ?? 'moyen'; } catch { /* réglages illisibles : app.js les remet à zéro */ }
