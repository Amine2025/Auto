import { NextRequest, NextResponse } from "next/server"
import ZAI from "z-ai-web-dev-sdk"
import { db } from "@/lib/db"
import { z } from "zod"

let zaiInstance: Awaited<ReturnType<typeof ZAI.create>> | null = null
async function getZAI() {
  if (!zaiInstance) {
    zaiInstance = await ZAI.create()
  }
  return zaiInstance
}

const diagnosticSchema = z.object({
  symptoms: z.array(z.string()).min(1, "Sélectionnez au moins un symptôme"),
  noiseType: z.string().optional(),
  warningLight: z.string().optional(),
  breakdownType: z.string().optional(),
  vehicleModel: z.string().optional(),
  vehiclePlate: z.string().optional(),
  since: z.string().optional(), // quand le problème a commencé
  context: z.string().optional(), // description libre
})

export interface DiagnosticResult {
  problem: string
  severity: "low" | "medium" | "high" | "urgent"
  priceRange: { min: number; max: number; currency: string }
  recommendedService: {
    title: string
    slug: string | null
    price: string
    duration: number
  } | null
  explanation: string
  recommendations: string[]
  urgency: string
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const parsed = diagnosticSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Données invalides" },
        { status: 400 }
      )
    }
    const data = parsed.data

    // Récupère les services disponibles pour les recommander
    const services = await db.service.findMany({ orderBy: { order: "asc" } })
    const servicesList = services
      .map((s) => `- ${s.title} (slug: ${s.slug}, prix: ${s.price}, durée: ${s.duration}min)`)
      .join("\n")

    const zai = await getZAI()

    const systemPrompt = `Tu es un expert en diagnostic automobile pour le garage Mécanique Auto à Paris.
Analyse les symptômes décrits par le client et propose un diagnostic préliminaire.

Voici les services disponibles au garage :
${servicesList}

RÈGLES STRICTES :
1. Réponds UNIQUEMENT au format JSON valide (pas de markdown, pas de texte autour).
2. Le JSON doit avoir cette structure exacte :
{
  "problem": "Description courte du problème probable (max 80 caractères)",
  "severity": "low" | "medium" | "high" | "urgent",
  "priceRange": { "min": nombre_en_euros, "max": nombre_en_euros, "currency": "EUR" },
  "recommendedService": { "title": "titre du service", "slug": "slug du service ou null", "price": "prix affiché", "duration": durée_en_minutes },
  "explanation": "Explication claire et pédagogique du problème (2-4 phrases)",
  "recommendations": ["action 1", "action 2", "action 3"],
  "urgency": "Conseil sur l'urgence d'intervention (1 phrase)"
}

3. Si le problème nécessite un diagnostic électronique, recommande "Diagnostic électronique".
4. Les prix sont en euros TTC, fourchette réaliste pour un garage français.
5. Si le symptôme suggère un danger (freins, direction, voyant rouge), severity = "urgent".
6. Les recommandations doivent être des actions concrètes pour le client.
7. Garde un ton professionnel, rassurant et clair.`

    const userPrompt = `Analyse ce diagnostic automobile :

- Symptômes : ${data.symptoms.join(", ")}
${data.noiseType ? `- Type de bruit : ${data.noiseType}` : ""}
${data.warningLight ? `- Voyant allumé : ${data.warningLight}` : ""}
${data.breakdownType ? `- Type de panne suspectée : ${data.breakdownType}` : ""}
${data.vehicleModel ? `- Véhicule : ${data.vehicleModel}` : ""}
${data.vehiclePlate ? `- Plaque : ${data.vehiclePlate}` : ""}
${data.since ? `- Depuis quand : ${data.since}` : ""}
${data.context ? `- Description du client : ${data.context}` : ""}

Réponds uniquement avec le JSON demandé.`

    const completion = await zai.chat.completions.create({
      messages: [
        { role: "assistant", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      thinking: { type: "disabled" },
    })

    const raw = completion.choices[0]?.message?.content ?? ""

    // Extract JSON from response (handles code fences or extra text)
    const jsonMatch = raw.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      return NextResponse.json({
        diagnostic: {
          problem: "Analyse impossible",
          severity: "medium",
          priceRange: { min: 50, max: 300, currency: "EUR" },
          recommendedService: null,
          explanation:
            "Nous n'avons pas pu analyser automatiquement vos symptômes. Nous vous recommandons de prendre rendez-vous pour un diagnostic électronique complet.",
          recommendations: [
            "Prendre rendez-vous pour un diagnostic électronique",
            "Éviter de rouler si un voyant rouge est allumé",
          ],
          urgency: "Diagnostic recommandé sous 7 jours",
        },
      })
    }

    let diagnostic: DiagnosticResult
    try {
      diagnostic = JSON.parse(jsonMatch[0])
    } catch {
      return NextResponse.json(
        { error: "Réponse IA illisible" },
        { status: 500 }
      )
    }

    // Validation minimale du schéma
    if (!diagnostic.problem || !diagnostic.severity || !diagnostic.priceRange) {
      return NextResponse.json(
        { error: "Diagnostic incomplet" },
        { status: 500 }
      )
    }

    // Tente de faire correspondre le service recommandé à un vrai service en DB
    if (diagnostic.recommendedService?.title) {
      const match = services.find(
        (s) =>
          s.title.toLowerCase() ===
          diagnostic.recommendedService!.title.toLowerCase()
      )
      if (match) {
        diagnostic.recommendedService = {
          title: match.title,
          slug: match.slug,
          price: match.price,
          duration: match.duration,
        }
      }
    }

    return NextResponse.json({ diagnostic })
  } catch (error) {
    console.error("[POST /api/diagnostic]", error)
    return NextResponse.json(
      { error: "Erreur lors du diagnostic" },
      { status: 500 }
    )
  }
}
