// ================================
//  FICHIER : script.js — NoteOnline
// ================================

// ── VARIABLES CENTRALES ──
let notes       = [];
let idEnEdition = null;
let filtreActif = 'tous';

// ─────────────────────────────────
//  AJOUTER OU MODIFIER UNE NOTE
// ─────────────────────────────────
function sauvegarderNote() {
  const titre     = document.getElementById('titre').value.trim();
  const contenu   = document.getElementById('contenu').value.trim();
  const categorie = document.getElementById('categorie').value;

  if (!titre || !contenu) {
    afficherToast('⚠️ Remplis le titre et le contenu !');
    return;
  }

  if (idEnEdition !== null) {
    // MODE MODIFICATION
    const note = notes.find(n => n.id === idEnEdition);
    note.titre     = titre;
    note.contenu   = contenu;
    note.categorie = categorie;
    idEnEdition    = null;
    afficherToast('✅ Note modifiée !');
  } else {
    // MODE AJOUT
    notes.push({
      id:        Date.now(),
      titre:     titre,
      contenu:   contenu,
      categorie: categorie,
      date:      new Date().toLocaleDateString('fr-FR')
    });
    afficherToast('✅ Note ajoutée !');
  }

  document.getElementById('titre').value   = '';
  document.getElementById('contenu').value = '';
  document.getElementById('btn-ajouter').textContent   = '➕ Ajouter la note';
  document.getElementById('btn-annuler').style.display = 'none';

  sauvegarder();
  afficherNotes();
}

// ─────────────────────────────────
//  MODIFIER UNE NOTE
// ─────────────────────────────────
function modifierNote(id) {
  const note = notes.find(n => n.id === id);

  document.getElementById('titre').value     = note.titre;
  document.getElementById('contenu').value   = note.contenu;
  document.getElementById('categorie').value = note.categorie;

  idEnEdition = id;
  document.getElementById('btn-ajouter').textContent   = '💾 Enregistrer';
  document.getElementById('btn-annuler').style.display = 'inline-block';

  document.getElementById('formulaire').scrollIntoView({ behavior: 'smooth' });
}

// ─────────────────────────────────
//  ANNULER LA MODIFICATION
// ─────────────────────────────────
function annulerModif() {
  idEnEdition = null;
  document.getElementById('titre').value   = '';
  document.getElementById('contenu').value = '';
  document.getElementById('btn-ajouter').textContent   = '➕ Ajouter la note';
  document.getElementById('btn-annuler').style.display = 'none';
}

// ─────────────────────────────────
//  SUPPRIMER UNE NOTE
// ─────────────────────────────────
function supprimerNote(id) {
  notes = notes.filter(n => n.id !== id);
  if (idEnEdition === id) annulerModif();
  sauvegarder();
  afficherNotes();
  afficherToast('🗑️ Note supprimée');
}

// ─────────────────────────────────
//  RECHERCHER UNE NOTE
// ─────────────────────────────────
function rechercherNote() {
  const q = document.getElementById('recherche').value.toLowerCase();
  const resultats = notes.filter(n =>
    n.titre.toLowerCase().includes(q) ||
    n.contenu.toLowerCase().includes(q)
  );
  afficherNotes(resultats);
}

// ─────────────────────────────────
//  FILTRER PAR CATÉGORIE
// ─────────────────────────────────
function filtrer(categorie, bouton) {
  filtreActif = categorie;

  document.querySelectorAll('.filtre-btn').forEach(btn => {
    btn.classList.remove('actif');
  });
  bouton.classList.add('actif');

  afficherNotes();
}

// ─────────────────────────────────
//  AFFICHER LES NOTES
// ─────────────────────────────────
function afficherNotes(liste = filtreActif === 'tous' ? notes : notes.filter(n => n.categorie === filtreActif)) {
  const zone     = document.getElementById('liste-notes');
  const compteur = document.getElementById('compteur');
  const labels   = { maths:'Maths', histoire:'Histoire', sciences:'Sciences', autre:'Autre' };

  compteur.textContent = liste.length + ' note(s)';

  if (liste.length === 0) {
    zone.innerHTML = `
      <div class="vide">
        <div class="emoji">📭</div>
        <p>Aucune note trouvée.</p>
      </div>`;
    return;
  }

  zone.innerHTML = liste.map(n => `
    <div class="note-card cat-${n.categorie}">
      <h3>${n.titre}</h3>
      <p>${n.contenu}</p>
      <small>
        <span class="tag tag-${n.categorie}">${labels[n.categorie] || n.categorie}</span>
        · ${n.date}
      </small>
      <div class="card-btns">
        <button class="btn-modifier" onclick="modifierNote(${n.id})">✏️ Modifier</button>
        <button class="btn-supprimer" onclick="supprimerNote(${n.id})">🗑️ Supprimer</button>
      </div>
    </div>
  `).join('');
}

// ─────────────────────────────────
//  MODE SOMBRE
// ─────────────────────────────────
function toggleTheme() {
  document.body.classList.toggle('dark');
  const btn = document.getElementById('btn-theme');
  if (document.body.classList.contains('dark')) {
    btn.textContent = '☀️';
    localStorage.setItem('theme', 'dark');
  } else {
    btn.textContent = '🌙';
    localStorage.setItem('theme', 'light');
  }
}

function chargerTheme() {
  if (localStorage.getItem('theme') === 'dark') {
    document.body.classList.add('dark');
    document.getElementById('btn-theme').textContent = '☀️';
  }
}

// ─────────────────────────────────
//  SAUVEGARDER / CHARGER
// ─────────────────────────────────
function sauvegarder() {
  localStorage.setItem('noteonline_notes', JSON.stringify(notes));
}

function charger() {
  const data = localStorage.getItem('noteonline_notes');
  if (data) notes = JSON.parse(data);
  afficherNotes();
}

// ─────────────────────────────────
//  NOTIFICATION TOAST
// ─────────────────────────────────
function afficherToast(msg) {
  const t = document.getElementById('notif');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2000);
}

// ─────────────────────────────────
//  DÉMARRAGE
// ─────────────────────────────────
chargerTheme();
charger();