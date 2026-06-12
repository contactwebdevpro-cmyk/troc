// ============================================================
// PIOCHE — Fonctions partagées (auth, header, helpers)
// ============================================================

/**
 * Échappe le HTML pour éviter les injections XSS lors de
 * l'affichage de contenu fourni par les utilisateurs
 * (titres d'annonces, messages, pseudos, etc.)
 */
function escapeHTML(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/** Formate un prix en euros */
function formatPrice(value) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(value);
}

/** Formate une date relative simple */
function formatDate(dateStr) {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now - date;
  const diffMin = Math.floor(diffMs / 60000);
  const diffH = Math.floor(diffMin / 60);
  const diffD = Math.floor(diffH / 24);

  if (diffMin < 1) return "à l'instant";
  if (diffMin < 60) return `il y a ${diffMin} min`;
  if (diffH < 24) return `il y a ${diffH} h`;
  if (diffD < 30) return `il y a ${diffD} j`;
  return date.toLocaleDateString("fr-FR");
}

/** Affiche une notification toast temporaire */
function showToast(message) {
  const existing = document.querySelector(".toast");
  if (existing) existing.remove();
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

/** Récupère l'utilisateur connecté (ou null) */
async function getCurrentUser() {
  const { data, error } = await supabase.auth.getUser();
  if (error) return null;
  return data.user;
}

/** Met à jour le header selon l'état de connexion */
async function renderAuthHeader() {
  const user = await getCurrentUser();
  const actionsEl = document.getElementById("header-actions");
  if (!actionsEl) return;

  if (user) {
    actionsEl.innerHTML = `
      <a href="messages.html" class="btn btn-ghost" title="Messages">💬</a>
      <a href="favoris.html" class="btn btn-ghost" title="Favoris">♡</a>
      <a href="deposer.html" class="btn btn-primary">Déposer une annonce</a>
      <a href="profil.html" class="btn btn-secondary">Mon compte</a>
    `;
  } else {
    actionsEl.innerHTML = `
      <a href="deposer.html" class="btn btn-primary">Déposer une annonce</a>
      <a href="connexion.html" class="btn btn-secondary">Se connecter</a>
    `;
  }
}

/** Protège une page : redirige vers la connexion si non connecté */
async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) {
    window.location.href = "connexion.html?redirect=" + encodeURIComponent(window.location.pathname);
    return null;
  }
  return user;
}

/** Déconnexion */
async function signOut() {
  await supabase.auth.signOut();
  window.location.href = "index.html";
}

// Initialise le header sur chaque page au chargement
document.addEventListener("DOMContentLoaded", renderAuthHeader);
