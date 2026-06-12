// ============================================================
// PIOCHE — Inscription
// ============================================================

document.getElementById("signup-form").addEventListener("submit", async (e) => {
  e.preventDefault();

  const errorBox = document.getElementById("form-error");
  const successBox = document.getElementById("form-success");
  const submitBtn = document.getElementById("submit-btn");
  errorBox.style.display = "none";
  successBox.style.display = "none";

  const pseudo = document.getElementById("pseudo").value.trim();
  const email = document.getElementById("email").value.trim();
  const ville = document.getElementById("ville").value.trim();
  const password = document.getElementById("password").value;

  // Validation simple côté client (la validation réelle est faite par Supabase + RLS)
  if (!/^[a-zA-Z0-9_\-\séèàçùâêîôûäëïöü]{3,30}$/i.test(pseudo)) {
    errorBox.textContent = "Le pseudo doit contenir entre 3 et 30 caractères.";
    errorBox.style.display = "block";
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "Création...";

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { pseudo: pseudo }, // utilisé par le trigger handle_new_user()
    },
  });

  submitBtn.disabled = false;
  submitBtn.textContent = "Créer mon compte";

  if (error) {
    if (error.message.includes("already registered")) {
      errorBox.textContent = "Un compte existe déjà avec cet e-mail.";
    } else {
      errorBox.textContent = "Erreur lors de la création du compte : " + error.message;
    }
    errorBox.style.display = "block";
    return;
  }

  // Met à jour la ville du profil créé par le trigger
  if (data.user) {
    await supabase.from("profiles").update({ ville }).eq("id", data.user.id);
  }

  successBox.textContent = "Compte créé ! Vérifiez votre boîte mail pour confirmer votre adresse, puis connectez-vous.";
  successBox.style.display = "block";
  document.getElementById("signup-form").reset();
});

// Si déjà connecté, redirige vers l'accueil
(async () => {
  const user = await getCurrentUser();
  if (user) window.location.href = "index.html";
})();
