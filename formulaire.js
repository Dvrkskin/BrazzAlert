const formulaire = document.getElementById("formulaire");

formulaire.addEventListener("submit", function (event) {
  // Empêche la page de se recharger à l'envoi
  event.preventDefault();

  // Vérification de la description
  const champDescription = document.getElementById("description");
  const description = champDescription.value.trim();
  const messageErreur = document.getElementById("erreur-description");

  if (description.length < 10) {
    messageErreur.textContent = "Écrivez au moins 10 caractères (les espaces seuls ne comptent pas).";
    champDescription.focus();
    return; // on arrête ici : rien n'est enregistré
  }
  messageErreur.textContent = "";

  // On crée l'objet qui représente le signalement
  const signalement = {
    id: Date.now(),
    type: document.getElementById("type").value,
    quartier: document.getElementById("quartier").value,
    description: description,
    auteur: document.getElementById("auteur").value.trim() || "Anonyme",
    date: new Date().toLocaleDateString("fr-FR"),
    statut: "recu"
  };

  // On récupère les anciens signalements, on ajoute le nouveau, on sauvegarde
  const signalements = JSON.parse(localStorage.getItem("signalements")) || [];
  signalements.push(signalement);
  localStorage.setItem("signalements", JSON.stringify(signalements));

    // On retient quel signalement vient d'être créé, puis on va vers la liste
  localStorage.setItem("dernierSignalement", signalement.id);
  window.location.href = "signalements.html";
});