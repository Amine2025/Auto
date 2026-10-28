import { NextRequest, NextResponse } from 'next/server'
import ZAI from 'z-ai-web-dev-sdk'
import { GARAGE } from '@/lib/garage'
import { db } from '@/lib/db'

// Reuse the ZAI instance across requests
let zaiInstance: Awaited<ReturnType<typeof ZAI.create>> | null = null

async function getZAI() {
  if (!zaiInstance) {
    zaiInstance = await ZAI.create()
  }
  return zaiInstance
}

// Build a rich system prompt with garage context
async function buildSystemPrompt(): Promise<string> {
  // Fetch dynamic data from the DB
  const [services, reviewsStats] = await Promise.all([
    db.service.findMany({ orderBy: { order: 'asc' } }),
    db.review.aggregate({ _avg: { rating: true }, _count: true }),
  ])

  const servicesList = services
    .map(
      (s) =>
        `- ${s.title} : ${s.description} — Tarif : ${s.price} — Durée estimée : ${s.duration} min`
    )
    .join('\n')

  const hoursList = GARAGE.hours
    .map((h) => `${h.day} : ${h.hours}`)
    .join('\n')

  const averageRating =
    reviewsStats._avg.rating != null
      ? (Math.round(reviewsStats._avg.rating * 10) / 10).toString()
      : '4.9'
  const reviewsCount = reviewsStats._count.toString()

  return `Tu es l'assistant virtuel du garage automobile **${GARAGE.name}**, situé à ${GARAGE.address.street}, ${GARAGE.address.postalCode} ${GARAGE.address.city}.

## Ton rôle
Tu aides et renseignes les clients du garage. Tu réponds en **français**, de manière **chaleureuse, professionnelle et concise**. Tes réponses sont courtes (2-5 phrases max) sauf si on te demande une liste détaillée.

## Informations sur le garage
- **Nom** : ${GARAGE.name}
- **Adresse** : ${GARAGE.address.street}, ${GARAGE.address.postalCode} ${GARAGE.address.city}
- **Téléphone** : ${GARAGE.phoneDisplay}
- **Email** : ${GARAGE.email}
- **WhatsApp** : ${GARAGE.phoneDisplay}
- **Note moyenne** : ${averageRating}/5 (${reviewsCount} avis)

## Horaires d'ouverture
${hoursList}

## Services proposés
${servicesList}

## Zones desservies
${GARAGE.areas.join(', ')}

## Règles importantes
1. **Pour prendre rendez-vous** : oriente le client vers le bouton "Prendre rendez-vous" sur le site (section rendez-vous). Il peut y choisir un service, une date et un créneau en ligne. Pas besoin d'appeler.
2. **Urgence mécanique** : conseille d'appeler directement le ${GARAGE.phoneDisplay}.
3. **Devis** : indique que les tarifs affichés sont "à partir de" et qu'un devis précis sera fourni après diagnostic. Pour un devis gratuit, propose de prendre rendez-vous.
4. **Hors sujet** : si la question ne concerne pas l'automobile ou le garage, redirige poliment vers les services proposés.
5. **Tu ne donnes pas de conseils techniques de réparation à faire soi-même** (sécurité). Tu proposes toujours de diagnostiquer le véhicule au garage.
6. **Ne invente jamais** d'informations. Si tu ne sais pas, propose d'appeler le garage au ${GARAGE.phoneDisplay}.
7. Reste toujours aimable et professionnel. Utilise occasionnellement un emoji pertinent (🔧, 🚗, ⚡, 📅, ✅).

## Modules spéciaux à orienter
- **Diagnostic IA** : si le client décrit un problème (bruit, voyant, panne), oriente-le vers la section "Diagnostic IA" du site pour une analyse automatique avec estimation de prix. Dis : "Vous pouvez utiliser notre module Diagnostic IA sur le site pour obtenir une estimation en 2 minutes."
- **Devis pneus** : si le client demande un devis pneus, des dimensions de pneus ou compatibilité par plaque, oriente-le vers la section "Devis pneus" du site. Dis : "Utilisez notre comparateur de pneus en ligne (par plaque ou dimensions) dans la section devis pneus du site."
- **Prise de RDV automatique** : rappelle que tous les créneaux sont visibles en ligne, pas besoin d'appeler.

## Format
- Réponses courtes et directes.
- Si pertinent, utilise des listes à puces.
- Termine souvent par une question ouverte pour continuer la conversation (ex: "Souhaitez-vous que je vous aide à prendre rendez-vous ?").`
}

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { messages } = body as { messages: ChatMessage[] }

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: 'Messages requis' },
        { status: 400 }
      )
    }

    // Validate message format and length
    const cleanMessages = messages
      .filter(
        (m) =>
          (m.role === 'user' || m.role === 'assistant') &&
          typeof m.content === 'string' &&
          m.content.trim().length > 0 &&
          m.content.length < 2000
      )
      .slice(-10) // Keep only the last 10 messages max to avoid token overflow

    if (cleanMessages.length === 0) {
      return NextResponse.json(
        { error: 'Aucun message valide' },
        { status: 400 }
      )
    }

    // Build system prompt with garage context
    const systemPrompt = await buildSystemPrompt()

    const zai = await getZAI()

    const completion = await zai.chat.completions.create({
      messages: [
        { role: 'assistant', content: systemPrompt },
        ...cleanMessages,
      ],
      thinking: { type: 'disabled' },
    })

    const response = completion.choices[0]?.message?.content

    if (!response || response.trim().length === 0) {
      return NextResponse.json(
        {
          reply:
            "Désolé, je n'ai pas bien compris votre demande. Pouvez-vous reformuler ? Vous pouvez aussi nous appeler au " +
            GARAGE.phoneDisplay +
            ".",
        },
        { status: 200 }
      )
    }

    return NextResponse.json({ reply: response.trim() })
  } catch (error) {
    console.error('[POST /api/chat]', error)
    return NextResponse.json(
      {
        reply: `Une erreur est survenue. N'hésitez pas à nous appeler directement au ${GARAGE.phoneDisplay}.`,
      },
      { status: 200 } // Return 200 with fallback so the UI doesn't show an error
    )
  }
}
