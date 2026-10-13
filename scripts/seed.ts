import { db } from '@/lib/db'

const services = [
  {
    slug: 'mecanique-generale',
    title: 'Mécanique générale',
    description: 'Entretien complet et réparations toutes marques.',
    longDescription: 'Diagnostic, réparation et entretien de votre véhicule toutes marques confondues. Nos mécaniciens qualifiés prennent soin de votre auto avec un équipement professionnel.',
    price: 'À partir de 59€',
    duration: 60,
    image: '/images/service-mecanique.jpg',
    icon: 'wrench',
    featured: true,
    order: 1,
  },
  {
    slug: 'vehicules-hybrides',
    title: 'Véhicules hybrides',
    description: 'Spécialiste hybride Toyota, Lexus, Honda, etc.',
    longDescription: 'Maintenance et réparation de véhicules hybrides. Batterie haute tension, système hybride, contrôle électronique avancé par techniciens certifiés.',
    price: 'À partir de 89€',
    duration: 90,
    image: '/images/service-hybride.jpg',
    icon: 'zap',
    featured: true,
    order: 2,
  },
  {
    slug: 'vehicules-electriques',
    title: 'Véhicules électriques',
    description: 'Entretien et diagnostic VE et PHEV.',
    longDescription: 'Entretien, diagnostic et réparation de véhicules électriques. Compatible Tesla, Renault Zoe, Peugeot e-208 et tous VE du marché.',
    price: 'À partir de 99€',
    duration: 90,
    image: '/images/service-electrique.jpg',
    icon: 'battery-charging',
    featured: true,
    order: 3,
  },
  {
    slug: 'diagnostic-electronique',
    title: 'Diagnostic électronique',
    description: 'Valise de diagnostic multi-marques OBD2.',
    longDescription: 'Diagnostic électronique complet avec valise professionnelle multi-marques. Lecture et effacement des codes défauts, contrôle des calculateurs.',
    price: '49€',
    duration: 45,
    image: '/images/service-diagnostic.jpg',
    icon: 'activity',
    featured: true,
    order: 4,
  },
  {
    slug: 'freinage',
    title: 'Freinage',
    description: 'Plaquettes, disques et système de freinage.',
    longDescription: 'Remplacement plaquettes, disques, étriers et purge du liquide de frein. Sécurité garantie avec pièces de qualité OEM.',
    price: 'À partir de 79€',
    duration: 60,
    image: '/images/service-freinage.jpg',
    icon: 'disc',
    featured: false,
    order: 5,
  },
  {
    slug: 'vidange-entretien',
    title: 'Vidange & entretien',
    description: 'Vidange moteur et filtres toutes marques.',
    longDescription: 'Vidange moteur avec huile de qualité supérieure, remplacement filtre à huile, filtre à air et filtre habitacle. Carnet d\'entretien mis à jour.',
    price: 'À partir de 59€',
    duration: 60,
    image: '/images/service-vidange.jpg',
    icon: 'droplet',
    featured: false,
    order: 6,
  },
  {
    slug: 'pneumatiques',
    title: 'Pneumatiques',
    description: 'Montage, équilibrage et permutation.',
    longDescription: 'Vente et montage de pneus toutes marques. Équilibrage, permutation et contrôle de la pression. Stockage des pneus saisonniers possible.',
    price: 'À partir de 39€',
    duration: 45,
    image: '/images/service-pneus.jpg',
    icon: 'circle',
    featured: false,
    order: 7,
  },
  {
    slug: 'carte-grise',
    title: 'Carte grise express',
    description: 'Démarche carte grise en ligne agréée.',
    longDescription: 'Service de carte grise express agréé par l\'ANTS. Démarches administratives complètes : changement de titulaire, duplicata, changement d\'adresse.',
    price: 'Selon démarche',
    duration: 30,
    image: '/images/service-carte-grise.jpg',
    icon: 'file-text',
    featured: true,
    order: 8,
  },
]

const reviews = [
  {
    authorName: 'Karim Bensalem',
    rating: 5,
    comment: 'Excellent garage ! J\'y suis allé pour une révision de ma Toyota Yaris Hybride. Travail soigné, prix correct et accueil très professionnel. Je recommande vivement.',
    vehicleModel: 'Toyota Yaris Hybrid',
    serviceSlug: 'vehicules-hybrides',
  },
  {
    authorName: 'Sophie Marchand',
    rating: 5,
    comment: 'Diagnostic électronique précis et rapide. Mon Peugeot 208 avait un voyant moteur récalcitrant, ils ont trouvé le problème en 30 minutes. Top !',
    vehicleModel: 'Peugeot 208',
    serviceSlug: 'diagnostic-electronique',
  },
  {
    authorName: 'Mehdi Ouali',
    rating: 5,
    comment: 'Changement de plaquettes de frein fait rapidement et proprement. Bon rapport qualité-prix. Garage sérieux à Lisses.',
    vehicleModel: 'Volkswagen Golf 7',
    serviceSlug: 'freinage',
  },
  {
    authorName: 'Laurence Dubois',
    rating: 4,
    comment: 'Très bon service pour ma vidange. Ils m\'ont expliqué chaque étape. Petite attente mais le travail est soigné.',
    vehicleModel: 'Renault Clio 5',
    serviceSlug: 'vidange-entretien',
  },
  {
    authorName: 'Thomas Lefevre',
    rating: 5,
    comment: 'Carte grise faite en express, vraiment rapide et sans tracas. L\'équipe est super sympa et compétente. Je reviendrai !',
    serviceSlug: 'carte-grise',
  },
  {
    authorName: 'Nadia Benali',
    rating: 5,
    comment: 'Diagnostic de ma Tesla Model 3, garage rare à proposer ce service dans le 91. Très pro, je recommande pour les véhicules électriques.',
    vehicleModel: 'Tesla Model 3',
    serviceSlug: 'vehicules-electriques',
  },
  {
    authorName: 'Frédéric Rousseau',
    rating: 5,
    comment: 'Mécaniciens au top, ils ont réparé mon moteur qui cassait souvent chez d\'autres garages. Enfin un garage qui sait ce qu\'il fait !',
    vehicleModel: 'Audi A3',
    serviceSlug: 'mecanique-generale',
  },
  {
    authorName: 'Catherine Petit',
    rating: 4,
    comment: 'Pneus montés correctement, bon prix. Prise de rendez-vous facile par téléphone. Je reviendrai pour la prochaine permutation.',
    vehicleModel: 'Citroën C3',
    serviceSlug: 'pneumatiques',
  },
]

async function seed() {
  console.log('🌱 Seeding database...')

  // Clean
  await db.review.deleteMany()
  await db.appointment.deleteMany()
  await db.service.deleteMany()

  // Services
  for (const s of services) {
    await db.service.create({ data: s })
  }
  console.log(`✅ ${services.length} services created`)

  // Reviews
  for (const r of reviews) {
    await db.review.create({
      data: {
        authorName: r.authorName,
        rating: r.rating,
        comment: r.comment,
        vehicleModel: r.vehicleModel ?? null,
        serviceSlug: r.serviceSlug ?? null,
        approved: true,
      },
    })
  }
  console.log(`✅ ${reviews.length} reviews created`)

  console.log('🎉 Seed complete!')
}

seed()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })
