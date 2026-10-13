export const GARAGE = {
  name: "Mécanique Auto",
  legalName: "MÉCANIQUE AUTO",
  tagline: "Mécanique • Hybride • Électrique",
  phone: "+33775533946",
  phoneDisplay: "07 75 53 39 46",
  email: "contact@mecanique-auto.fr",
  address: {
    street: "17 Rue Charles de Gaulle",
    city: "Paris",
    postalCode: "75008",
    region: "Île-de-France",
    country: "FR",
  },
  geo: {
    lat: 48.8738,
    lng: 2.295,
  },
  mapsUrl: "https://www.google.com/maps/place/17+Rue+Charles+de+Gaulle,+75008+Paris",
  whatsapp: "https://wa.me/33775533946",
  social: {
    instagram: "https://www.instagram.com/mecanique.auto",
    snapchat: "https://www.snapchat.com/add/mecaniqueauto",
  },
  hours: [
    { day: "Lundi", hours: "09:30 – 18:30" },
    { day: "Mardi", hours: "09:30 – 18:30" },
    { day: "Mercredi", hours: "09:30 – 18:30" },
    { day: "Jeudi", hours: "09:30 – 18:30" },
    { day: "Vendredi", hours: "09:30 – 18:30" },
    { day: "Samedi", hours: "10:00 – 16:30" },
    { day: "Dimanche", hours: "Fermé", closed: true },
  ],
  siren: "",
  areas: [
    "Paris 8e",
    "Paris 17e",
    "Neuilly-sur-Seine",
    "Levallois-Perret",
    "Courbevoie",
    "Puteaux",
    "Saint-Denis",
    "Boulogne-Billancourt",
  ],
}

export type Garage = typeof GARAGE
