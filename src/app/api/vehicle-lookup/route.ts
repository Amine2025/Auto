import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"

/**
 * API de recherche d'un véhicule à partir de sa plaque d'immatriculation française.
 *
 * ┌─────────────────────────────────────────────────────────────────────────┐
 * │ Comment configurer une vraie API (au choix) :                          │
 * ├─────────────────────────────────────────────────────────────────────────┤
 * │                                                                         │
 * │  Option A — apiplaqueimmatriculation.com (SIV complet)                  │
 * │    1. Créer un compte sur https://apiplaqueimmatriculation.com          │
 * │    2. Ajouter dans .env :                                               │
 * │         VEHICLE_API_PROVIDER=apiplaqueimmatriculation                  │
 * │         VEHICLE_API_KEY=VotreCleIci                                    │
 * │                                                                         │
 * │  Option B — apiplaque.com (SIV complet)                                 │
 * │    1. Créer un compte sur https://apiplaque.com                         │
 * │    2. Ajouter dans .env :                                               │
 * │         VEHICLE_API_PROVIDER=apiplaque                                 │
 * │         VEHICLE_API_KEY=VotreCleIci                                    │
 * │                                                                         │
 * │  Option C — siv-auto.com (SIV + historique)                             │
 * │    1. Créer un compte sur https://siv-auto.com                         │
 * │    2. Ajouter dans .env :                                               │
 * │         VEHICLE_API_PROVIDER=siv-auto                                  │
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
  // Champs SIV officiels additionnels
  vin: string | null
  color: string | null
  firstRegistration: string | null
  critair: string | null
  energy: string | null
  cv: number | null
  ptac: string | null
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
    vin: "VF3LAHNZJMS123456",
    color: "Gris",
    firstRegistration: "2021-03-15",
    critair: "2",
    energy: "GO",
    cv: 7,
    ptac: "1860 kg",
  },
  CD456EF: {
    brand: "Renault",
    model: "Clio 5",
    year: 2022,
    fuelType: "Essence",
    power: "100 ch",
    vin: "VF1BHAHJ657890123",
    color: "Rouge",
    firstRegistration: "2022-06-08",
    critair: "1",
    energy: "ES",
    cv: 5,
    ptac: "1545 kg",
  },
  EF789GH: {
    brand: "Volkswagen",
    model: "Golf 8",
    year: 2020,
    fuelType: "Diesel",
    power: "150 ch",
    vin: "WVWZZZAUZGW123456",
    color: "Noir",
    firstRegistration: "2020-11-22",
    critair: "2",
    energy: "GO",
    cv: 8,
    ptac: "2010 kg",
  },
  GH012IJ: {
    brand: "Toyota",
    model: "Yaris Hybrid",
    year: 2023,
    fuelType: "Hybride",
    power: "116 ch",
    vin: "JTDKARFP503456789",
    color: "Bleu",
    firstRegistration: "2023-01-12",
    critair: "1",
    energy: "ES/EL",
    cv: 6,
    ptac: "1620 kg",
  },
  IJ345KL: {
    brand: "Tesla",
    model: "Model 3",
    year: 2022,
    fuelType: "Électrique",
    power: "283 ch",
    vin: "5YJ3E1EA7NF123456",
    color: "Blanc",
    firstRegistration: "2022-09-30",
    critair: "0",
    energy: "EL",
    cv: 11,
    ptac: "2010 kg",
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
  const colors = ["Gris", "Noir", "Blanc", "Bleu", "Rouge", "Vert"]
  const hash = normalizedPlate.split("").reduce((a, c) => a + c.charCodeAt(0), 0)
  const year = 2018 + (hash % 7)
  return {
    plate: normalizedPlate,
    brand: brands[hash % brands.length],
    model: models[hash % models.length],
    year,
    fuelType: fuels[hash % fuels.length],
    power: `${90 + (hash % 100)} ch`,
    vin: `VF${hash}${year}DEMO${normalizedPlate.slice(0, 4)}`.padEnd(17, "0").slice(0, 17),
    color: colors[hash % colors.length],
    firstRegistration: `${year}-0${(hash % 9) + 1}-1${hash % 9}`,
    critair: String(hash % 5),
    energy: fuels[hash % fuels.length] === "Électrique" ? "EL" : fuels[hash % fuels.length] === "Diesel" ? "GO" : "ES",
    cv: 4 + (hash % 8),
    ptac: `${1500 + (hash % 500)} kg`,
    source: "demo",
  }
}

// ──────────────────────────────────────────────────────────────────────────
// PROVIDERS RÉELS — implémentation SIV complète
// ──────────────────────────────────────────────────────────────────────────

/** Mappe une réponse API générique vers VehicleInfo avec tous les champs SIV */
function mapToVehicleInfo(
  plate: string,
  data: Record<string, unknown>
): VehicleInfo {
  return {
    plate,
    brand: (data.brand as string) ?? (data.marque as string) ?? "Inconnu",
    model: (data.model as string) ?? (data.modele as string) ?? "",
    year: (data.year as number) ?? (data.annee as number) ?? null,
    fuelType:
      (data.fuel as string) ?? (data.carburant as string) ?? (data.energy as string) ?? null,
    power: (data.power as string) ?? (data.puissance as string) ?? null,
    vin: (data.vin as string) ?? (data.num_serie as string) ?? null,
    color: (data.color as string) ?? (data.couleur as string) ?? null,
    firstRegistration:
      (data.firstRegistration as string) ??
      (data.date_premiere_immat as string) ??
      (data.premiere_circulation as string) ??
      null,
    critair: (data.critair as string) ?? (data.vignette_critair as string) ?? null,
    energy: (data.energy as string) ?? (data.energie as string) ?? null,
    cv: (data.cv as number) ?? (data.puissance_fiscale as number) ?? null,
    ptac: (data.ptac as string) ?? (data.ptac_kg as string) ?? null,
    source: "live",
  }
}

async function lookupApiPlaqueImmatriculation(
  plate: string,
  apiKey: string
): Promise<VehicleInfo | null> {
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
    return mapToVehicleInfo(plate, data)
  } catch {
    return null
  }
}

async function lookupApiPlaque(plate: string, apiKey: string): Promise<VehicleInfo | null> {
  try {
    const res = await fetch(`https://api.apiplaque.com/lookup?plate=${plate}`, {
      headers: { "X-API-Key": apiKey },
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) return null
    const data = await res.json()
    return mapToVehicleInfo(plate, data)
  } catch {
    return null
  }
}

async function lookupSivAuto(plate: string, apiKey: string): Promise<VehicleInfo | null> {
  try {
    const res = await fetch(
      `https://api.siv-auto.com/v1/plaque/${plate}`,
      {
        headers: {
          Authorization: `Token ${apiKey}`,
          "Content-Type": "application/json",
        },
        signal: AbortSignal.timeout(8000),
      }
    )
    if (!res.ok) return null
    const data = await res.json()
    // siv-auto retourne data.data.vehicule dans la plupart des cas
    const vehicule = (data.data?.vehicule ?? data.vehicule ?? data) as Record<string, unknown>
    return mapToVehicleInfo(plate, vehicule)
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
      } else if (provider === "siv-auto") {
        vehicle = await lookupSivAuto(normalized, apiKey)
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
