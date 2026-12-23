import type { enItaly } from "./en-italy";
/** French for the Italian website. */
export const frItaly: typeof enItaly = {
  skip: "Aller au contenu", menu: "Menu", close: "Fermer", enquire: "Nous écrire", home: "Accueil",
  search: {
    area: "Lieu", allAreas: "Tous les lieux", where: "Où", everywhere: "Toute l’Italie", allOf: (place) => `${place} : toutes les zones`, type: "Type de maison", allTypes: "Tous les types", maxPrice: "Prix maximum", noMax: "Tous les prix", submit: "Voir les maisons", showMe: "Montrez-moi", anyKind: "tout type de maison", in: "à", upTo: "jusqu’à", anyPrice: "tous les prix",
    filters: "Filtres", more: "Plus de filtres", clear: "Effacer tous les filtres", sort: "Trier par", grid: "Liste", map: "Carte", any: "Indifférent", from: "De", to: "À",
    price: "Prix", beds: "Chambres", baths: "Salles de bains", living: "Surface habitable (m²)", land: "Terrain (hectares)", condition: "État", features: "Équipements", lifestyle: "Cadre", region: "Région",
    show: (n) => (n < 2 ? `Voir ${n} maison` : `Voir ${n} maisons`), results: (n) => (n < 2 ? `${n} maison` : `${n} maisons`),
    empty: "Aucune maison ne correspond encore à tout cela.", emptyHelp: "En retirant l’un de ces filtres, vous trouverez des maisons :", emptyNone: "Retirer un seul filtre ne suffit pas. Effacez les filtres, ou dites-nous ce que vous cherchez et nous interrogerons les agences avec lesquelles nous travaillons.",
    similar: "Des maisons proches de votre demande", tell: "Dites-nous ce que vous cherchez",
  },
  property: {
    onRequest: "Prix sur demande", featured: "En vedette", reserved: "Réservée", sold: "Vendue", beds: "chambres", bed: "chambre", baths: "salles de bains", bath: "salle de bains", nBeds: (n) => (n < 2 ? `${n} chambre` : `${n} chambres`), nBaths: (n) => (n < 2 ? `${n} salle de bains` : `${n} salles de bains`), ofLand: (x) => `${x} de terrain`,
    photos: (n) => `Voir les ${n} photos`, share: "Partager", copied: "Lien copié", reference: "Référence", about: "À propos de cette maison", specs: "La maison", features: "Ce qu’elle offre",
    costs: "Coûts annuels", media: "Plans, vidéo et documents", location: "Emplacement", approx: "Le cercle indique le secteur, pas la maison exacte. L’agence communique l’adresse quand une visite est organisée.",
    nearby: "À proximité", similar: "Maisons similaires", back: "Retour aux résultats", enquire: "Se renseigner sur cette maison",
    soldNote: "Cette maison a été vendue. Ces maisons similaires sont disponibles.", reservedNote: "Cette maison est réservée : un acheteur s’est engagé, mais la vente n’est pas conclue. Vous pouvez tout de même signaler votre intérêt.",
  },
  form: {
    name: "Nom complet", email: "Adresse e-mail", phone: "Numéro de téléphone", optional: "facultatif", message: "Message", contactBy: "Comment vous contacter ?", preferredArea: "Zone préférée", budget: "Budget",
    timeframe: "Quand souhaitez-vous acheter ?", noPreference: "Sans préférence", location: "Où se trouve le bien ?", askingPrice: "Prix demandé", extra: "Autre chose à nous dire ?",
    marketing: "Envoyez-moi les nouvelles maisons et des guides d’achat. Je peux me désinscrire à tout moment.", privacy: "Nous utilisons vos coordonnées pour répondre à votre demande et, si nécessaire, vous présenter l’agence locale.", privacyLink: "Lire notre politique de confidentialité",
    sending: "Envoi…", failed: "Votre message n’a pas été envoyé. Vérifiez votre connexion et réessayez.", check: "Vérifiez les champs signalés.",
    thanks: "Merci, nous avons bien reçu votre demande", thanksText: (email) => `Nous avons envoyé une confirmation à ${email}. Une personne lira votre message et vous répondra.`, another: "Envoyer une autre demande",
  },
  areas: { homes: (n) => (n < 2 ? `${n} maison à vendre` : `${n} maisons à vendre`) },
  guides: { read: (n) => `${n} min de lecture`, updated: "Mis à jour", contents: "Dans ce guide", related: "À lire ensuite" },
  notFound: { title: "Cette page est introuvable", text: "L’adresse a peut-être changé, ou la page a été supprimée." },
};
