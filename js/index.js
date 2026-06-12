// ============================================================
// PIOCHE — Page d'accueil
// ============================================================

let activeCategory = null;
let currentSearchTerm = "";

async function loadCategories() {
  const { data, error } = await supabase
    .from("categories")
    .select("id, nom, icone")
    .order("id");

  if (error) {
    console.error("Erreur chargement catégories:", error.message);
    return;
  }

  const container = document.getElementById("categories");
  container.innerHTML = `
    <button class="category-pill active" data-id="">Toutes</button>
    ${data.map(cat => `
      <button class="category-pill" data-id="${cat.id}">
        <span>${escapeHTML(cat.icone || "")}</span> ${escapeHTML(cat.nom)}
      </button>
    `).join("")}
  `;

  container.querySelectorAll(".category-pill").forEach(btn => {
    btn.addEventListener("click", () => {
      container.querySelectorAll(".category-pill").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      activeCategory = btn.dataset.id || null;
      loadListings();
    });
  });
}

async function loadListings() {
  const grid = document.getElementById("listings-grid");
  const emptyState = document.getElementById("empty-state");

  let query = supabase
    .from("listings")
    .select(`
      id, titre, prix, ville, created_at,
      listing_images ( url, ordre )
    `)
    .eq("statut", "active")
    .order("created_at", { ascending: false })
    .limit(60);

  if (activeCategory) {
    query = query.eq("categorie_id", activeCategory);
  }

  if (currentSearchTerm) {
    // Recherche simple sur le titre (échappée pour éviter les injections de pattern)
    const safeTerm = currentSearchTerm.replace(/[%_]/g, "");
    query = query.ilike("titre", `%${safeTerm}%`);
  }

  const { data, error } = await query;

  if (error) {
    console.error("Erreur chargement annonces:", error.message);
    grid.innerHTML = "";
    emptyState.classList.remove("hidden");
    return;
  }

  if (!data || data.length === 0) {
    grid.innerHTML = "";
    emptyState.classList.remove("hidden");
    return;
  }

  emptyState.classList.add("hidden");

  grid.innerHTML = data.map(listing => {
    const images = (listing.listing_images || []).sort((a, b) => a.ordre - b.ordre);
    const imgUrl = images[0]?.url || "https://placehold.co/400x300/F1EBE3/6B635A?text=Pas+de+photo";
    return `
      <a href="annonce.html?id=${encodeURIComponent(listing.id)}" class="listing-card">
        <div class="listing-card__img-wrap">
          <img class="listing-card__img" src="${escapeHTML(imgUrl)}" alt="${escapeHTML(listing.titre)}" loading="lazy" />
        </div>
        <div class="listing-card__body">
          <span class="listing-card__price">${formatPrice(listing.prix)}</span>
          <span class="listing-card__title">${escapeHTML(listing.titre)}</span>
          <span class="listing-card__meta">${escapeHTML(listing.ville)} · ${formatDate(listing.created_at)}</span>
        </div>
      </a>
    `;
  }).join("");
}

document.getElementById("search-form").addEventListener("submit", (e) => {
  e.preventDefault();
  currentSearchTerm = document.getElementById("search-input").value.trim();
  loadListings();
});

document.addEventListener("DOMContentLoaded", () => {
  loadCategories();
  loadListings();
});
