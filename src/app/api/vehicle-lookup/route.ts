import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"

/**
 * API de recherche d'un véhicule à partir de sa plaque d'immatriculation française.
 *
 * ┌─────────────────────────────────────────────────────────────────────────┐
 * │ Comment configurer une vraie API (au choix) :                          │
 * ├─────────────────────────────────────────────────────────────────────────┤
 * │                                                                         │
 * │  Option A — apiplaqueimmatriculation.com                                │
 * │    1. Créer un compte sur https://apiplaqueimmatriculation.com          │
 * │    2. Ajouter dans .env :                                               │
 * │         VEHICLE_API_PROVIDER=apiplaqueimmatriculation                  │
 * │         VEHICLE_API_KEY=VotreCleIci                                    │
 * │                                                                         │
 * │  Option B — apiplaque.com                                               │
 * │    1. Créer un compte sur https://apiplaque.com                         │
 * │    2. Ajouter dans .env :                                               │
 * │         VEHICLE_API_PROVIDER=apiplaque                                 │
 * │         VEHICLE_API_KEY=VotreCleIci                                    │
 * │                                                                         │
 * │  Sans clé configurée → mode démo (mock data) pour démonstration.       │
 * └─────────────────────────────────────────────────────────────────────────┘
 */

const lookupSchema = z.object({
  plate: z.string().min(5, "Plaque invalide").max(20, "Plaque invalide"),
})

interface VehicleInfo {
  plate: string
  brand: string
  model: string
  year: number | null
  fuelType: string | null
  power: string | null
  source: "live" | "demo"
}

/** Normalise la plaque : XX-123-XX → XX123XX (format SIV) */
function normalizePlate(input: string): string {
  return input.toUpperCase().replace(/[^A-Z0-9]/g, "")
}

/** Valide le format plaque française SIV (AA-123-AA) ou FNI (123 ABC 75) */
function isValidFrenchPlate(plate: string): boolean {
  const normalized = normalizePlate(plate)
  // SIV : 2 lettres + 3 chiffres + 2 lettres (ex: AB123CD)
  const sivRegex = /^[A-Z]{2}[0-9]{3}[A-Z]{2}$/
  // FNI ancien : chiffres + lettres + département (variable)
  const fniRegex = /^[0-9]{2,4}[A-Z]{2,3}[0-9]{2,3}$/
  return sivRegex.test(normalized) || fniRegex.test(normalized)
}

// ──────────────────────────────────────────────────────────────────────────
// MOCK DATA pour le mode démo (sans clé API)
// ──────────────────────────────────────────────────────────────────────────

const DEMO_VEHICLES: Record<string, Omit<VehicleInfo, "plate" | "source">> = {
  AB123CD: {
    brand: "Peugeot",
    model: "308",
    year: 2021,
    fuelType: "Diesel",
    power: "130 ch",
  },
  CD456EF: {
    brand: "Renault",
    model: "Clio 5",
    year: 2022,
    fuelType: "Essence",
    power: "100 ch",
  },
  EF789GH: {
    brand: "Volkswagen",
    model: "Golf 8",
    year: 2020,
    fuelType: "Diesel",
    power: "150 ch",
  },
  GH012IJ: {
    brand: "Toyota",
    model: "Yaris Hybrid",
    year: 2023,
    fuelType: "Hybride",
    power: "116 ch",
  },
  IJ345KL: {
    brand: "Tesla",
    model: "Model 3",
    year: 2022,
    fuelType: "Électrique",
    power: "283 ch",
  },
}

function getDemoVehicle(normalizedPlate: string): VehicleInfo | null {
  // Si la plaque exacte est dans la liste démo, on la retourne
  if (DEMO_VEHICLES[normalizedPlate]) {
    return { ...DEMO_VEHICLES[normalizedPlate], plate: normalizedPlate, source: "demo" }
  }
  // Sinon, on génère un véhicule plausible basé sur le hash de la plaque
  const brands = ["Peugeot", "Renault", "Citroën", "Volkswagen", "BMW", "Audi"]
  const models = ["208", "Clio", "C3", "Golf", "Série 1", "A3"]
  const fuels = ["Essence", "Diesel", "Hybride", "Électrique"]
  const hash = normalizedPlate.split("").reduce((a, c) => a + c.charCodeAt(0), 0)
  return {
    plate: normalizedPlate,
    brand: brands[hash % brands.length],
    model: models[hash % models.length],
    year: 2018 + (hash % 7),
    fuelType: fuels[hash % fuels.length],
    power: `${90 + (hash % 100)} ch`,
    source: "demo",
  }
}

// ──────────────────────────────────────────────────────────────────────────
// PROVIDERS RÉELS (à décommenter quand vous avez une clé API)
// ──────────────────────────────────────────────────────────────────────────

async function lookupApiPlaqueImmatriculation(
  plate: string,
  apiKey: string
): Promise<VehicleInfo | null> {
  // Exemple d'appel à apiplaqueimmatriculation.com
  // Voir la documentation officielle pour le format exact
  try {
    const res = await fetch(
      `https://api.apiplaqueimmatriculation.com/v1/plate/${plate}`,
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        signal: AbortSignal.timeout(8000),
      }
    )
    if (!res.ok) return null
    const data = await res.json()
    return {
      plate,
      brand: data.brand ?? data.marque ?? null,
      model: data.model ?? data.modele ?? null,
      year: data.year ?? data.annee ?? null,
      fuelType: data.fuel ?? data.carburant ?? null,
      power: data.power ?? data.puissance ?? null,
      source: "live",
    }
  } catch {
    return null
  }
}

async function lookupApiPlaque(plate: string, apiKey: string): Promise<VehicleInfo | null> {
  // Exemple d'appel à apiplaque.com
  try {
    const res = await fetch(`https://api.apiplaque.com/lookup?plate=${plate}`, {
      headers: { "X-API-Key": apiKey },
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) return null
    const data = await res.json()
    return {
      plate,
      brand: data.make ?? data.marque ?? null,
      model: data.model ?? data.modele ?? null,
      year: data.year ?? data.annee ?? null,
      fuelType: data.fuel ?? data.carburant ?? null,
      power: data.power ?? data.puissance ?? null,
      source: "live",
    }
  } catch {
    return null
  }
}

// ──────────────────────────────────────────────────────────────────────────
// Route handler
// ──────────────────────────────────────────────────────────────────────────

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const parsed = lookupSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Plaque invalide" },
        { status: 400 }
      )
    }

    const normalized = normalizePlate(parsed.data.plate)
    if (!isValidFrenchPlate(normalized)) {
      return NextResponse.json(
        {
          error:
            "Format de plaque invalide. Exemple attendu : AB-123-CD (format SIV français)",
        },
        { status: 400 }
      )
    }

    const provider = process.env.VEHICLE_API_PROVIDER
    const apiKey = process.env.VEHICLE_API_KEY

    // ─── Mode live : appeler la vraie API si configurée ───
    if (provider && apiKey) {
      let vehicle: VehicleInfo | null = null
      if (provider === "apiplaqueimmatriculation") {
        vehicle = await lookupApiPlaqueImmatriculation(normalized, apiKey)
      } else if (provider === "apiplaque") {
        vehicle = await lookupApiPlaque(normalized, apiKey)
      }
      if (vehicle) {
        return NextResponse.json({ vehicle })
      }
      // Si l'API live échoue, on bascule sur le mode démo
      const demoVehicle = getDemoVehicle(normalized)
      return NextResponse.json({
        vehicle: demoVehicle,
        warning: "API live indisponible, réponse en mode démo",
      })
    }

    // ─── Mode démo : mock data sans clé API ───
    const demoVehicle = getDemoVehicle(normalized)
    return NextResponse.json({
      vehicle: demoVehicle,
      info: "Mode démo — configurez VEHICLE_API_KEY pour des données réelles",
    })
  } catch (error) {
    console.error("[POST /api/vehicle-lookup]", error)
    return NextResponse.json(
      { error: "Erreur lors de la recherche du véhicule" },
      { status: 500 }
    )
  }
}
