// ============================================================
// PIOCHE — Connexion
// ============================================================

document.getElementById("login-form").addEventListener("submit", async (e) => {
  e.preventDefault();

  const errorBox = document.getElementById("form-error");
  const successBox = document.getElementById("form-success");
  const submitBtn = document.getElementById("submit-btn");
  errorBox.style.display = "none";
  successBox.style.display = "none";

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  submitBtn.disabled = true;
  submitBtn.textContent = "Connexion...";

  const { error } = await supabase.auth.signInWithPassword({ email, password });

  submitBtn.disabled = false;
  submitBtn.textContent = "Se connecter";

  if (error) {
    errorBox.textContent = "E-mail ou mot de passe incorrect.";
    errorBox.style.display = "block";
    return;
  }

  // Redirection vers la page demandée, ou l'accueil
  const params = new URLSearchParams(window.location.search);
  const redirect = params.get("redirect") || "index.html";
  window.location.href = redirect;
});

// Si déjà connecté, redirige vers l'accueil
(async () => {
  const user = await getCurrentUser();
  if (user) window.location.href = "index.html";
})();
