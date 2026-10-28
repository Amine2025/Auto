import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth-options"

/**
 * GET /api/siv/status
 * Retourne l'état de configuration du SIV (admin only).
 *
 * Permet à l'admin de savoir si le SIV est activé et quel provider est utilisé.
 */

const PROVIDERS = {
  apiplaqueimmatriculation: {
    name: "apiplaqueimmatriculation.com",
    url: "https://apiplaqueimmatriculation.com",
    docs: "https://apiplaqueimmatriculation.com/documentation",
    cost: "~0,10€/requête",
    features: ["Marque", "Modèle", "Année", "Carburant", "VIN", "Crit'Air"],
  },
  apiplaque: {
    name: "apiplaque.com",
    url: "https://apiplaque.com",
    docs: "https://apiplaque.com/docs",
    cost: "~0,08€/requête",
    features: ["Marque", "Modèle", "Année", "SIV", "Crit'Air", "Vignette"],
  },
  "siv-auto": {
    name: "siv-auto.com",
    url: "https://siv-auto.com",
    docs: "https://siv-auto.com/api-docs",
    cost: "Sur devis",
    features: ["SIV complet", "Historique", "Sinistres", "Vignette Crit'Air"],
  },
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session || (session.user as { role?: string })?.role !== "admin") {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
    }

    const provider = process.env.VEHICLE_API_PROVIDER
    const apiKey = process.env.VEHICLE_API_KEY
    const configured = !!(provider && apiKey)

    return NextResponse.json({
      configured,
      mode: configured ? "live" : "demo",
      provider: provider ?? null,
      providerName: provider ? PROVIDERS[provider as keyof typeof PROVIDERS]?.name ?? provider : null,
      hasApiKey: !!apiKey,
      apiKeyPreview: apiKey ? `${apiKey.slice(0, 6)}...${apiKey.slice(-4)}` : null,
      availableProviders: PROVIDERS,
      lastCheck: new Date().toISOString(),
    })
  } catch (error) {
    console.error("[GET /api/siv/status]", error)
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    )
  }
}
