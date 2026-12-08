// Dictionnaires : valeur enregistrée -> texte à afficher
const LIBELLES_TYPE = {
  route: "Route dégradée",
  ordures: "Dépôt sauvage d'ordures",
  lampadaire: "Lampadaire défectueux",
  caniveau: "Caniveau bouché"
};

const LIBELLES_STATUT = {
  "recu": "Reçu",
  "en-cours": "En cours",
  "resolu": "Résolu"
};

// Ordre des étapes d'un signalement
const ORDRE_STATUTS = ["recu", "en-cours", "resolu"];

const liste = document.getElementById("liste");
const filtre = document.getElementById("filtre-statut");

// Premier chargement : on prépare quelques signalements de démonstration
if (localStorage.getItem("signalements") === null) {
  const exemples = [
    { id: 1, type: "route", quartier: "Talangaï", description: "Plusieurs nids-de-poule rendent la circulation dangereuse, surtout à la saison des pluies.", auteur: "Jean", date: "20/11/2026", statut: "en-cours" },
    { id: 2, type: "ordures", quartier: "Poto-Poto", description: "Un tas d'ordures s'accumule depuis deux semaines près du marché.", auteur: "Marie", date: "24/11/2026", statut: "recu" },
    { id: 3, type: "lampadaire", quartier: "Bacongo", description: "Le lampadaire du carrefour de l'école ne s'allume plus le soir.", auteur: "Anonyme", date: "02/11/2026", statut: "resolu" },
    { id: 4, type: "caniveau", quartier: "Mfilou", description: "Le caniveau est plein de déchets, l'eau déborde après chaque pluie.", auteur: "Paul", date: "28/11/2026", statut: "recu" }
  ];
  localStorage.setItem("signalements", JSON.stringify(exemples));
}

// Signalement qu'on vient de créer (0 s'il n'y en a pas)
const dernierId = Number(localStorage.getItem("dernierSignalement"));
localStorage.removeItem("dernierSignalement");

// Si on arrive depuis le formulaire, on affiche le message de confirmation
if (dernierId) {
  document.getElementById("confirmation").hidden = false;
}

// Fait passer un signalement à l'étape suivante
function faireAvancer(id) {
  // On relit TOUS les signalements (pas seulement ceux du filtre)
  const signalements = JSON.parse(localStorage.getItem("signalements")) || [];

    // Compteurs (calculés sur tous les signalements)
  const nbEnCours = signalements.filter(function (s) { return s.statut === "en-cours"; }).length;
  const nbResolus = signalements.filter(function (s) { return s.statut === "resolu"; }).length;
  document.getElementById("compteurs").textContent =
    signalements.length + " signalement(s) – " + nbEnCours + " en cours – " + nbResolus + " résolu(s)";

  const signalement = signalements.find(function (s) { return s.id === id; });
  if (!signalement) return;

  const position = ORDRE_STATUTS.indexOf(signalement.statut);
  if (position < ORDRE_STATUTS.length - 1) {
    signalement.statut = ORDRE_STATUTS[position + 1];
  }

  localStorage.setItem("signalements", JSON.stringify(signalements));
  afficher();
}

function afficher() {
  // 1. Lire les signalements enregistrés
  const signalements = JSON.parse(localStorage.getItem("signalements")) || [];

  // 2. Appliquer le filtre, les plus récents en premier
  const choix = filtre.value;
  const visibles = signalements
    .filter(function (s) { return choix === "" || s.statut === choix; })
    .reverse();

  // 3. Vider la liste avant de la remplir
  liste.innerHTML = "";

  // Aucun résultat : on affiche un message
  if (visibles.length === 0) {
    const vide = document.createElement("li");
    vide.className = "vide";
    vide.textContent = "Aucun signalement à afficher pour le moment.";
    liste.appendChild(vide);
    return;
  }

  // 4. Créer une carte par signalement
  visibles.forEach(function (s) {
    const carte = document.createElement("li");
    carte.className = "signalement " + s.statut;
        if (s.id === dernierId) {
      carte.classList.add("nouveau");
    }

    const entete = document.createElement("div");
    entete.className = "entete";

    const titre = document.createElement("h3");
    titre.textContent = LIBELLES_TYPE[s.type] || s.type;

    const statut = document.createElement("span");
    statut.className = "statut";
    statut.textContent = LIBELLES_STATUT[s.statut];

    entete.appendChild(titre);
    entete.appendChild(statut);

    const infos = document.createElement("p");
    infos.className = "infos";
    infos.textContent = s.quartier + " – " + s.date + " – Signalé par " + s.auteur;

    const description = document.createElement("p");
    description.textContent = s.description;

    carte.appendChild(entete);
    carte.appendChild(infos);
    carte.appendChild(description);

    // Bouton pour simuler l'avancement (pas pour les signalements résolus)
    if (s.statut !== "resolu") {
      const bouton = document.createElement("button");
      bouton.type = "button";
      bouton.className = "bouton-statut";
      bouton.textContent = s.statut === "recu" ? "Passer en cours" : "Marquer comme résolu";
      bouton.addEventListener("click", function () {
        faireAvancer(s.id);
      });
      carte.appendChild(bouton);
    }

    liste.appendChild(carte);
  });
}

// Bouton : tout effacer (avec confirmation)
document.getElementById("effacer").addEventListener("click", function () {
  if (confirm("Supprimer tous les signalements ?")) {
    localStorage.setItem("signalements", "[]");
    afficher();
  }
});

// Quand on change le filtre, on réaffiche
filtre.addEventListener("change", afficher);

// Affichage au chargement de la page
afficher();