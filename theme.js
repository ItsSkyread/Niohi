// Avant l'affichage, pour éviter un éclair de la mauvaise couleur.
document.documentElement.dataset.theme = localStorage.getItem('niohi.theme') || 'sombre';
