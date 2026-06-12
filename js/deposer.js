// ============================================================
// PIOCHE — Déposer une annonce
// ⚠️  Ce fichier était manquant dans le projet d'origine.
//     Complétez la logique ci-dessous selon votre schéma Supabase.
// ============================================================

document.addEventListener("DOMContentLoaded", async () => {
  // Vérifie que l'utilisateur est connecté
  const user = await requireAuth();
  if (!user) return;

  // Charge les catégories dans le <select>
  const { data: categories, error } = await supabase
    .from("categories")
    .select("id, nom, icone")
    .order("id");

  if (!error && categories) {
    const select = document.getElementById("categorie");
    categories.forEach((cat) => {
      const opt = document.createElement("option");
      opt.value = cat.id;
      opt.textContent = `${cat.icone || ""} ${cat.nom}`;
      select.appendChild(opt);
    });
  }

  // Gestion des photos (jusqu'à 5)
  const MAX_PHOTOS = 5;
  const uploadedFiles = [];

  document.getElementById("photo-input").addEventListener("change", (e) => {
    const files = Array.from(e.target.files);
    files.forEach((file) => {
      if (uploadedFiles.length >= MAX_PHOTOS) return;
      uploadedFiles.push(file);
      renderPhotoSlots();
    });
    e.target.value = "";
  });

  function renderPhotoSlots() {
    const container = document.getElementById("photo-upload");
    container.innerHTML = "";

    uploadedFiles.forEach((file, i) => {
      const url = URL.createObjectURL(file);
      const slot = document.createElement("div");
      slot.className = "photo-upload__preview";
      slot.innerHTML = `
        <img src="${url}" alt="Photo ${i + 1}" />
        <button type="button" class="photo-remove" data-index="${i}" title="Supprimer">✕</button>
      `;
      container.appendChild(slot);
    });

    if (uploadedFiles.length < MAX_PHOTOS) {
      const addLabel = document.createElement("label");
      addLabel.className = "photo-upload__slot";
      addLabel.id = "photo-slot-add";
      addLabel.innerHTML = `＋<input type="file" id="photo-input" accept="image/jpeg,image/png,image/webp" multiple style="display:none" />`;
      addLabel.querySelector("input").addEventListener("change", (e) => {
        const files = Array.from(e.target.files);
        files.forEach((file) => {
          if (uploadedFiles.length >= MAX_PHOTOS) return;
          uploadedFiles.push(file);
          renderPhotoSlots();
        });
        e.target.value = "";
      });
      container.appendChild(addLabel);
    }

    container.querySelectorAll(".photo-remove").forEach((btn) => {
      btn.addEventListener("click", () => {
        uploadedFiles.splice(Number(btn.dataset.index), 1);
        renderPhotoSlots();
      });
    });
  }

  // Soumission du formulaire
  document.getElementById("listing-form").addEventListener("submit", async (e) => {
    e.preventDefault();

    const errorBox = document.getElementById("form-error");
    const successBox = document.getElementById("form-success");
    const submitBtn = document.getElementById("submit-btn");
    errorBox.style.display = "none";
    successBox.style.display = "none";

    submitBtn.disabled = true;
    submitBtn.textContent = "Publication en cours...";

    try {
      // Insère l'annonce
      const { data: listing, error: listingError } = await supabase
        .from("listings")
        .insert({
          titre: document.getElementById("titre").value.trim(),
          categorie_id: document.getElementById("categorie").value,
          prix: parseFloat(document.getElementById("prix").value),
          ville: document.getElementById("ville").value.trim(),
          description: document.getElementById("description").value.trim(),
          user_id: user.id,
          statut: "active",
        })
        .select()
        .single();

      if (listingError) throw listingError;

      // Upload des photos dans Supabase Storage
      for (let i = 0; i < uploadedFiles.length; i++) {
        const file = uploadedFiles[i];
        const ext = file.name.split(".").pop();
        const path = `${listing.id}/${i}.${ext}`;

        const { data: upload, error: uploadError } = await supabase.storage
          .from("listing-images")
          .upload(path, file, { upsert: true });

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from("listing-images")
          .getPublicUrl(path);

        await supabase.from("listing_images").insert({
          listing_id: listing.id,
          url: publicUrl,
          ordre: i,
        });
      }

      successBox.textContent = "Annonce publiée ! Redirection...";
      successBox.style.display = "block";
      setTimeout(() => (window.location.href = `annonce.html?id=${listing.id}`), 1500);
    } catch (err) {
      errorBox.textContent = "Erreur : " + err.message;
      errorBox.style.display = "block";
      submitBtn.disabled = false;
      submitBtn.textContent = "Publier l'annonce";
    }
  });
});
