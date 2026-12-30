(function () {
  "use strict";

  // Réglages de la vitrine
  const CONFIG = {
    email: "valentin.auffray@proton.me",
    prixBase: 690,
    prixLancement: 390,
    placesLancement: 3,
    placesRestantes: 3, // à baisser à chaque devis signé ; à 0, tout repasse au prix de base
    prixModification: 30,
    seuilTroisFois: 750,
  };

  const LANCEMENT = CONFIG.placesRestantes > 0;
  const PRIX = LANCEMENT ? CONFIG.prixLancement : CONFIG.prixBase;
  const PLACES = CONFIG.placesRestantes === 1
    ? "plus qu'une place"
    : CONFIG.placesRestantes < CONFIG.placesLancement
      ? `plus que ${CONFIG.placesRestantes} places`
      : `${CONFIG.placesRestantes} places`;

  const MODELES = [
    {
      id: "cafe",
      nom: "Café, bar, restaurant",
      pour: "Cafés, bars, brasseries, restaurants",
      points: ["Carte avec allergènes et filtre", "Ouvert ou fermé en temps réel", "Horaires, plan et itinéraire"],
    },
    {
      id: "commerce",
      nom: "Petit commerce",
      pour: "Épiceries, boutiques, fleuristes, cavistes",
      points: ["Vitrine de produits en photos", "Horaires et jours d'ouverture", "Réseaux sociaux et accès"],
    },
    {
      id: "artisan",
      nom: "Artisan, atelier",
      pour: "Menuisiers, boulangers, ateliers, fabriques",
      points: ["Galerie de réalisations", "Étapes du savoir-faire", "Demande de devis par mail ou téléphone"],
    },
  ];

  const INCLUS = [
    "Le modèle de votre choix, à vos couleurs, avec votre logo et vos photos",
    "Jusqu'à 5 sections : présentation, carte ou produits, galerie, horaires, accès",
    "Un affichage soigné sur téléphone, tablette et ordinateur",
    "Deux séries de corrections",
    "Des photos libres de droits si vous n'en avez pas",
    "La mise en ligne et le branchement de votre nom de domaine",
    "Les mentions légales",
  ];

  // Options payantes : affichées sur la page Tarifs et utilisées pour l'estimation du formulaire
  const TARIFS = {
    page: { nom: "Page supplémentaire", prix: 60, unite: "par page" },
    surmesure: { nom: "Modèle sur mesure, différent des modèles proposés", prix: 150 },
    textes: { nom: "Rédaction des textes", prix: 60 },
    logoPropre: { nom: "Récupération et remise au propre d'un logo existant", prix: 25 },
    logoCreation: { nom: "Création d'un logo simple, à partir de votre nom", prix: 90 },
    grandeCarte: { nom: "Saisie d'une grande carte (plus de 40 plats)", prix: 30 },
    anglais: { nom: "Version en anglais", prix: 100 },
    reservation: { nom: "Réservation ou prise de rendez-vous en ligne, avec votre outil (TheFork, Planity, Calendly...)", prix: 60 },
    contact: { nom: "Formulaire de contact", prix: 40 },
    paiement: { nom: "Paiement en ligne de quelques produits (jusqu'à 10)", prix: 150 },
  };

  // Fonctionnalités proposées dans le formulaire (tarif = clé de TARIFS, absent = inclus)
  const FONCTIONS = [
    { nom: "Carte ou menu" },
    { nom: "Galerie photos" },
    { nom: "Liens vers mes réseaux sociaux" },
    { nom: "Mon propre nom de domaine (ex. moncommerce.fr)" },
    { nom: "Réservation ou prise de rendez-vous en ligne", tarif: "reservation" },
    { nom: "Formulaire de contact", tarif: "contact" },
    { nom: "Paiement en ligne de quelques produits", tarif: "paiement" },
    { nom: "Version en anglais", tarif: "anglais" },
    { nom: "Une grande carte (plus de 40 plats)", tarif: "grandeCarte" },
  ];

  const POLICES = [
    { id: "fraunces", nom: "Classique", famille: "'Fraunces', Georgia, serif" },
    { id: "bricolage", nom: "Moderne", famille: "'Bricolage Grotesque', system-ui, sans-serif" },
    { id: "archivo", nom: "Affirmé", famille: "'Archivo', system-ui, sans-serif" },
  ];

  const $ = (id) => document.getElementById(id);
  const form = $("formulaire");

  function esc(valeur) {
    return String(valeur ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  }

  const euros = (n) => `${n} €`;
  const plus = (cle) => `+${euros(TARIFS[cle].prix)}`;

  // ---------- Page de présentation ----------

  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function exemples() {
    const noms = { cafe: "Café", commerce: "Épicerie", artisan: "Menuisier" };
    const ordi = $("vue-ordi"), tel = $("vue-tel");
    $("onglets").innerHTML = MODELES.map((m) => `<button type="button" data-id="${m.id}">${noms[m.id]}</button>`).join("");
    const choisir = (id) => {
      ordi.src = `apercus/${id}-o.webp`;
      tel.src = `apercus/${id}-t.webp`;
      ordi.alt = `Site d'exemple, ${noms[id]}, sur ordinateur`;
      tel.alt = `Le même site sur téléphone`;
      $("ouvrir-demo").href = `demos/${id}/index.html`;
      $("onglets").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.id === id));
    };
    $("onglets").addEventListener("click", (e) => { if (e.target.dataset.id) choisir(e.target.dataset.id); });
    choisir("artisan");
  }

  function calculateur() {
    const LISTE = [
      ["surmesure", "Design sur mesure", "Une mise en page créée pour vous"],
      ["textes", "Rédaction des textes", "À partir de nos échanges"],
      ["logoPropre", "Logo existant remis au propre", ""],
      ["logoCreation", "Création d'un logo simple", "À partir de votre nom"],
      ["reservation", "Réservation en ligne", "Avec votre outil : TheFork, Planity, Calendly..."],
      ["contact", "Formulaire de contact", ""],
      ["paiement", "Paiement en ligne", "Jusqu'à 10 produits"],
      ["grandeCarte", "Grande carte", "Plus de 40 plats à saisir"],
      ["anglais", "Version en anglais", ""],
    ];
    const PAGES = ["L'équipe", "Traiteur", "Galerie", "Actualités", "Recrutement"];
    const choix = new Set();
    let pages = 0;
    const base = PRIX;

    $("options").innerHTML = `
      <div class="option option--base"><span>Le site<small>Une page complète, à vos couleurs</small></span><b>${euros(base)}</b></div>
      <div class="option option--pages"><span>Pages supplémentaires<small>${euros(TARIFS.page.prix)} par page</small></span>
        <span class="pas"><button type="button" data-pas="-1" aria-label="Retirer une page">−</button><output id="nb-pages" aria-live="polite">0</output><button type="button" data-pas="1" aria-label="Ajouter une page">+</button></span></div>` +
      LISTE.map(([cle, nom, aide]) => `
      <label class="option"><input type="checkbox" value="${cle}"><span>${nom}${aide ? `<small>${aide}</small>` : ""}</span><b>${plus(cle)}</b></label>`).join("");

    const mini = (neuf) => {
      const a = (cle) => choix.has(cle);
      const n = (cle) => (neuf === cle ? " neuf" : "");
      const nom = $("nom-commerce").value.trim() || "Le Café du Coin";
      const plats = [["Croque-monsieur", "11 €"], ["Salade de saison", "13 €"], ["Plat du jour", "15 €"], ["Tarte maison", "7 €"]];
      if (a("grandeCarte")) plats.push(["Soupe à l'oignon", "9 €"], ["Omelette, frites", "12 €"], ["Entrecôte", "22 €"], ["Poisson du marché", "19 €"], ["Assiette de fromages", "10 €"], ["Mousse au chocolat", "7 €"], ["Café gourmand", "9 €"], ["Glace artisanale", "6 €"]);
      const logo = a("logoCreation") || a("logoPropre")
        ? `<span class="mini__logo${a("logoPropre") ? " mini__logo--propre" : ""}${n("logoCreation")}${n("logoPropre")}">${esc(nom.replace(/^(le|la|les|l'|au|aux|chez)\s*/i, "").charAt(0).toUpperCase() || nom.charAt(0))}</span>` : "";
      $("mini").className = "mini" + (a("surmesure") ? " mini--mesure" : "");
      $("mini").innerHTML = `
        <div class="mini__tete"><span class="mini__nom">${logo}${esc(nom)}</span><span>La carte</span><span>Horaires</span>
          ${PAGES.slice(0, pages).map((p, i) => `<span class="${i === pages - 1 ? n("page") : ""}">${p}</span>`).join("")}
          ${a("anglais") ? `<span class="${n("anglais")}"><b>FR</b> / EN</span>` : ""}</div>
        <div class="mini__heros${n("surmesure")}"><div><strong>Du café le matin, une terrasse le soir</strong>
          ${a("textes") ? `<span class="${n("textes")}">On vous accueille dès le petit-déjeuner, avec une cuisine simple et des produits du marché.</span>` : `<span class="mini__attente"><i></i><i></i><i></i></span>`}
          ${a("reservation") ? `<span class="mini__bouton${n("reservation")}">Réserver une table</span>` : ""}</div>
          <img src="demos/cafe/img/salle.jpg" alt=""></div>
        ${a("paiement") ? `<div class="mini__bloc${n("paiement")}"><strong>À emporter</strong><div class="mini__produits"><span>Café en grains<em>Acheter, 9 €</em></span><span>Brunch pour 2<em>Acheter, 38 €</em></span><span>Bon cadeau<em>Acheter, 30 €</em></span></div></div>` : ""}
        ${a("contact") ? `<div class="mini__bloc${n("contact")}"><strong>Nous écrire</strong><div class="mini__champs"><span>Votre nom</span><span>Votre mail</span><span class="long">Votre message</span></div></div>` : ""}
        <div class="mini__bloc${n("grandeCarte")}"><strong>La carte</strong><div class="mini__carte">${plats.map(([p, x]) => `<span>${p}<b>${x}</b></span>`).join("")}</div></div>`;
      const cible = $("mini").querySelector(".neuf");
      const haut = cible && cible.closest(".mini__bloc") ? cible.offsetTop - $("mini").offsetTop - 62 : 0;
      $("mini").scrollTo({ top: Math.max(0, haut), behavior: calme ? "auto" : "smooth" });
    };

    // Compteur : chaque chiffre roule jusqu'à sa nouvelle valeur
    const compteur = (total) => {
      const t = String(total), zone = $("total");
      if (zone.children.length !== t.length + 1) {
        zone.innerHTML = [...t].map(() => `<span class="chiffre">${"0123456789".split("").map((c) => `<i>${c}</i>`).join("")}</span>`).join("") + "<span>€</span>";
        zone.offsetWidth;
      }
      [...t].forEach((c, i) => { zone.children[i].style.transform = `translateY(-${c}em)`; });
    };

    const maj = (neuf) => {
      const options = [...choix].reduce((s, cle) => s + TARIFS[cle].prix, 0) + pages * TARIFS.page.prix;
      compteur(base + options);
      $("total-lu").textContent = `Total : ${euros(base + options)}`;
      $("total-titre").textContent = LANCEMENT ? `Offre de lancement, ${PLACES}` : "Votre site";
      $("total-note").innerHTML = LANCEMENT
        ? `Tarif normal : ${euros(CONFIG.prixBase + options)}.<span> En échange : un avis et votre accord pour montrer le site.</span>`
        : "Prix définitif fixé dans le devis.";
      $("nb-pages").textContent = pages;
      $("options").querySelector('[data-pas="-1"]').disabled = pages === 0;
      $("options").querySelector('[data-pas="1"]').disabled = pages === PAGES.length;
      const q = new URLSearchParams();
      if (choix.size) q.set("options", [...choix].join(","));
      if (pages) q.set("pages", pages);
      $("envoyer").href = "demande.html" + (q.size ? "?" + q : "");
      mini(neuf);
    };

    $("options").addEventListener("submit", (e) => e.preventDefault());
    $("options").addEventListener("change", (e) => {
      const cle = e.target.value;
      if (e.target.checked) choix.add(cle); else choix.delete(cle);
      // Un seul des deux choix de logo à la fois
      const oppose = { logoPropre: "logoCreation", logoCreation: "logoPropre" }[cle];
      if (oppose && e.target.checked) {
        choix.delete(oppose);
        $("options").querySelector(`[value="${oppose}"]`).checked = false;
      }
      maj(e.target.checked ? cle : null);
    });
    $("options").addEventListener("click", (e) => {
      const pas = Number(e.target.dataset.pas);
      if (!pas) return;
      pages = Math.min(PAGES.length, Math.max(0, pages + pas));
      maj(pas > 0 ? "page" : null);
    });
    $("nom-commerce").addEventListener("input", (e) => {
      mini();
      try { sessionStorage.setItem("commerce", e.target.value.trim()); } catch { /* stockage bloqué : sans effet */ }
    });
    $("options").reset();
    maj();
  }

  if ($("onglets")) {
    exemples();
    calculateur();
    $("inclus").innerHTML = INCLUS.map((i) => `<li>${esc(i)}</li>`).join("");
    $("prix-modif").textContent = euros(CONFIG.prixModification);
    $("paiement").textContent = `Jusqu'à ${euros(CONFIG.seuilTroisFois)}, la moitié à la commande et la moitié avant la mise en ligne. Au-delà, en trois fois. TVA non applicable, article 293 B du CGI.`;
    $("contact").innerHTML = `<a href="mailto:${CONFIG.email}">${CONFIG.email}</a>`;
  }

  // ---------- Commun aux deux pages ----------

  $("annee").textContent = new Date().getFullYear();
  if ($("mentions-contact")) $("mentions-contact").innerHTML = `<a href="mailto:${CONFIG.email}">${CONFIG.email}</a>`;

  // ---------- Page de demande ----------

  if (!form) return;

  $("adresse").textContent = CONFIG.email;

  $("choix-modele").innerHTML = MODELES.map((m, i) => `
    <label class="choix__option"><input type="radio" name="modele" value="${m.id}"${i === 0 ? " checked" : ""}> ${esc(m.nom)}</label>`
  ).join("") + `
    <label class="choix__option"><input type="radio" name="modele" value="aucun"> Je ne sais pas encore</label>
    <label class="choix__option autre"><input type="radio" name="modele" value="autre"> Autre, sur mesure (${plus("surmesure")}) :
      <input type="text" name="modele_autre" data-autre="modele" placeholder="ex. coiffeur, garage, association..."></label>`;

  $("options").innerHTML = FONCTIONS.map((f, i) => `
    <label class="choix__option"><input type="checkbox" name="options" value="${i}"> ${esc(f.nom)}
      <span class="prix-option">${f.tarif ? plus(f.tarif) : "inclus"}</span></label>`).join("") + `
    <label class="choix__option">Pages en plus <input type="number" name="pages" min="0" max="10" value="0" style="width: 72px">
      <span class="prix-option">${plus("page")} par page</span></label>`;

  $("choix-police").innerHTML = POLICES.map((p, i) => `
    <label class="police">
      <input type="radio" name="police" value="${p.id}"${i === 0 ? " checked" : ""}>
      <span class="police__exemple" style="font-family: ${p.famille}">Aa</span>
      <span>${p.nom}</span>
    </label>`).join("") + `
    <label class="police">
      <input type="radio" name="police" value="libre">
      <span class="police__exemple">?</span>
      <span>Choisissez pour moi</span>
    </label>`;

  // Prix affichés à côté des choix qui en ont un
  form.querySelectorAll("[data-tarif]").forEach((el) => {
    el.insertAdjacentHTML("beforeend", ` <span class="prix-option">${plus(el.dataset.tarif)}</span>`);
  });

  const modeleDemande = new URLSearchParams(location.search).get("modele");
  const radioModele = form.querySelector(`input[name="modele"][value="${CSS.escape(modeleDemande || "")}"]`);
  if (radioModele) radioModele.checked = true;

  // Choix faits dans le calculateur de la page d'accueil
  const recus = new URLSearchParams(location.search);
  const cocher = (nom, val) => { form.querySelector(`input[name="${nom}"][value="${val}"]`).checked = true; };
  (recus.get("options") || "").split(",").forEach((cle) => {
    if (cle === "surmesure") cocher("modele", "autre");
    if (cle === "textes") cocher("textes", "libre");
    if (cle === "logoPropre") cocher("logo", "recuperer");
    if (cle === "logoCreation") cocher("logo", "creer");
    const i = FONCTIONS.findIndex((f) => f.tarif && f.tarif === cle);
    if (i >= 0) cocher("options", i);
  });
  try { form.elements.etablissement.value ||= sessionStorage.getItem("commerce") || ""; } catch { /* stockage bloqué */ }
  form.elements.pages.value = Math.min(10, Math.max(0, parseInt(recus.get("pages"), 10) || 0));

  // ---------- Mail ----------

  const nbPages = () => Math.min(10, Math.max(0, parseInt(valeur("pages"), 10) || 0));

  function valeur(nom) {
    const champ = form.elements[nom];
    return champ ? String(champ.value || "").trim() : "";
  }

  // Taper dans un champ « Autre » sélectionne automatiquement l'option correspondante
  form.querySelectorAll("[data-autre]").forEach((champ) => {
    champ.addEventListener("input", () => {
      const radio = form.querySelector(`input[name="${champ.dataset.autre}"][value="autre"]`);
      if (champ.value.trim()) radio.checked = true;
    });
  });

  function autre(groupe) {
    return valeur(groupe) === "autre" ? valeur(groupe + "_autre") || "à préciser" : "";
  }

  function estimation() {
    const lignes = [];
    if (valeur("modele") === "autre") lignes.push("surmesure");
    if (valeur("logo") === "recuperer") lignes.push("logoPropre");
    if (valeur("logo") === "creer") lignes.push("logoCreation");
    if (valeur("textes") === "libre") lignes.push("textes");
    form.querySelectorAll('input[name="options"]:checked').forEach((c) => {
      const f = FONCTIONS[Number(c.value)];
      if (f.tarif) lignes.push(f.tarif);
    });
    const base = PRIX;
    const total = lignes.reduce((somme, cle) => somme + TARIFS[cle].prix, base) + nbPages() * TARIFS.page.prix;
    return { lignes, total, base };
  }

  function composerMail() {
    const etablissement = valeur("etablissement") || "[nom de l'établissement]";
    const nom = valeur("nom") || "[votre nom]";
    const modele = MODELES.find((m) => m.id === valeur("modele"));
    const police = POLICES.find((p) => p.id === valeur("police"));

    const joints = [];
    const delegues = [];
    const precisions = [];
    const autorisations = [];

    const logo = valeur("logo");
    if (logo === "joint") joints.push("Logo");
    else if (logo === "recuperer") delegues.push("Logo : récupérez-le et remettez-le au propre");
    else if (logo === "creer") delegues.push("Logo : créez-moi un logo simple");
    else if (logo === "autre") precisions.push("Logo : " + autre("logo"));
    else delegues.push("Logo : je n'en ai pas, mettez simplement mon nom");

    if (valeur("photos") === "joint") joints.push("Photos");
    else if (valeur("photos") === "autre") precisions.push("Photos : " + autre("photos"));
    else {
      delegues.push("Photos");
      autorisations.push("utiliser des photos libres de droits");
    }

    if (police) {
      joints.push(`Style d'écriture : ${police.nom}`);
    } else if (valeur("police") === "autre") {
      precisions.push("Style d'écriture : " + autre("police"));
    } else {
      delegues.push("Style d'écriture");
      autorisations.push("choisir des polices de caractères gratuites");
    }

    if (valeur("couleurs") === "choisi") {
      joints.push(`Couleurs : ${valeur("couleur1")} (principale), ${valeur("couleur2")} (fond)`);
    } else if (valeur("couleurs") === "autre") {
      precisions.push("Couleurs : " + autre("couleurs"));
    } else {
      delegues.push("Couleurs");
      autorisations.push("choisir les couleurs");
    }

    if (valeur("textes") === "joint") joints.push("Textes");
    else if (valeur("textes") === "autre") precisions.push("Textes : " + autre("textes"));
    else {
      delegues.push("Textes");
      autorisations.push("rédiger les textes à partir de nos échanges");
    }

    const lignes = [
      "Bonjour Valentin,",
      "",
      `Je souhaite un site internet pour ${etablissement}.`,
      "",
      `Établissement : ${etablissement}`,
      valeur("activite") ? `Activité : ${valeur("activite")}` : null,
      `Contact : ${nom}${valeur("telephone") ? ", " + valeur("telephone") : ""}`,
      `Modèle choisi : ${modele ? modele.nom : valeur("modele") === "autre" ? "sur mesure, " + autre("modele") : "je ne sais pas encore"}`,
    ];

    if (joints.length) lignes.push("", "Ce que je vous fournis :", ...joints.map((j) => "- " + j));
    if (precisions.length) lignes.push("", "Mes précisions :", ...precisions.map((p) => "- " + p));

    if (delegues.length) {
      lignes.push("", "Ce que je vous laisse faire :", ...delegues.map((d) => "- " + d));
    }
    if (autorisations.length) {
      const avecA = autorisations.map((a, i) => (i === 0 ? a : "à " + a));
      const liste = avecA.length > 1
        ? avecA.slice(0, -1).join(", ") + " et " + avecA[avecA.length - 1]
        : avecA[0];
      lignes.push("", `Je vous autorise à ${liste} pour mon site.`);
    }

    const options = [...form.querySelectorAll('input[name="options"]:checked')].map((c) => FONCTIONS[Number(c.value)].nom);
    if (valeur("options_autre")) options.push(valeur("options_autre"));
    if (options.length) lignes.push("", "Ce que j'aimerais sur le site :", ...options.map((o) => "- " + o));

    const { lignes: supplements, total, base } = estimation();
    lignes.push("", `Estimation indicative : ${euros(total)}`, `- Site vitrine : ${euros(base)}${LANCEMENT ? ` (offre de lancement, tarif normal ${euros(CONFIG.prixBase)})` : ""}`);
    if (nbPages()) lignes.push(`- Pages supplémentaires : ${nbPages()} x ${euros(TARIFS.page.prix)}`);
    supplements.forEach((cle) => lignes.push(`- ${TARIFS[cle].nom} : ${plus(cle)}`));

    lignes.push(
      "",
      "Informations utiles :",
      "Adresse : ",
      "Horaires : ",
      "Réseaux sociaux : ",
      modele && modele.id === "cafe" ? "Carte : en pièce jointe (photo ou PDF)" : null,
      modele && modele.id === "commerce" ? "Produits phares : " : null,
      modele && modele.id === "artisan" ? "Réalisations à mettre en avant : " : null
    );

    if (valeur("remarques")) lignes.push("", "Remarques :", valeur("remarques"));

    lignes.push("", "Cordialement,", nom);

    return {
      objet: `Demande de site internet, ${etablissement}`,
      corps: lignes.filter((l) => l !== null).join("\n"),
    };
  }

  function majApercu() {
    $("couleurs").hidden = valeur("couleurs") !== "choisi";
    const { objet, corps } = composerMail();
    $("apercu").textContent = `Objet : ${objet}\n\n${corps}`;
    $("ouvrir-mail").href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(objet)}&body=${encodeURIComponent(corps)}`;
    $("estimation").textContent = euros(estimation().total);
  }

  $("copier").addEventListener("click", async () => {
    const { objet, corps } = composerMail();
    const texte = `${objet}\n\n${corps}`;
    try {
      await navigator.clipboard.writeText(texte);
      $("info-copie").textContent = `Texte copié. Collez-le dans un mail à ${CONFIG.email}.`;
    } catch {
      $("info-copie").textContent = "La copie automatique n'a pas fonctionné : sélectionnez le texte ci-dessus et copiez-le.";
    }
  });

  form.addEventListener("input", majApercu);
  form.addEventListener("change", majApercu);

  majApercu();
})();
