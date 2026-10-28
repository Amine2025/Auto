import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"

/**
 * API de devis pneus.
 *
 * Deux modes d'entrée :
 * 1. Par plaque d'immatriculation → appelle /api/vehicle-lookup pour récupérer le véhicule
 * 2. Par dimensions manuelles (largeur/profil/diamètre)
 *
 * Retourne une liste de pneus compatibles avec prix.
 */

const tireQuoteSchema = z.object({
  plate: z.string().optional(),
  dimensions: z
    .object({
      width: z.string().optional(),
      profile: z.string().optional(),
      diameter: z.string().optional(),
      season: z.enum(["ete", "hiver", "4saisons"]).optional(),
    })
    .optional(),
}).refine((d) => d.plate || d.dimensions, {
  message: "Indiquez une plaque ou des dimensions",
})

interface Tire {
  brand: string
  model: string
  price: number
  season: "ete" | "hiver" | "4saisons"
  rating: number
  stock: boolean
}

// Mock tire database (dans une vraie appli, viendrait d'un fournisseur comme pneuyr, allopneus, etc.)
const TIRE_DB: Tire[] = [
  { brand: "Michelin", model: "Primacy 4", price: 89, season: "ete", rating: 4.8, stock: true },
  { brand: "Michelin", model: "CrossClimate 2", price: 95, season: "4saisons", rating: 4.9, stock: true },
  { brand: "Michelin", model: "Alpin 6", price: 102, season: "hiver", rating: 4.7, stock: true },
  { brand: "Bridgestone", model: "Turanza T005", price: 78, season: "ete", rating: 4.6, stock: true },
  { brand: "Bridgestone", model: "Weather Control A005", price: 85, season: "4saisons", rating: 4.5, stock: true },
  { brand: "Continental", model: "PremiumContact 6", price: 82, season: "ete", rating: 4.7, stock: true },
  { brand: "Continental", model: "WinterContact TS870", price: 92, season: "hiver", rating: 4.8, stock: true },
  { brand: "Goodyear", model: "EfficientGrip Performance 2", price: 75, season: "ete", rating: 4.6, stock: true },
  { brand: "Goodyear", model: "Vector 4Seasons Gen-3", price: 88, season: "4saisons", rating: 4.7, stock: true },
  { brand: "Pirelli", model: "Cinturato P7", price: 80, season: "ete", rating: 4.5, stock: false },
  { brand: "Hankook", model: "Ventus Prime 4", price: 65, season: "ete", rating: 4.4, stock: true },
  { brand: "Hankook", model: "Winter i*cept RS3", price: 72, season: "hiver", rating: 4.5, stock: true },
  { brand: "Kleber", model: "Krisalp HP3", price: 58, season: "hiver", rating: 4.3, stock: true },
  { brand: "Kumho", model: "Ecsta HS51", price: 55, season: "ete", rating: 4.2, stock: true },
]

const SEASON_LABELS: Record<string, string> = {
  ete: "Été",
  hiver: "Hiver",
  "4saisons": "4 saisons",
}

function normalizePlate(input: string): string {
  return input.toUpperCase().replace(/[^A-Z0-9]/g, "")
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const parsed = tireQuoteSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Données invalides" },
        { status: 400 }
      )
    }
    const data = parsed.data

    let vehicle: { brand: string; model: string } | null = null
    let dimensionsLabel = ""
    let seasonFilter: string | undefined

    // ─── Cas 1 : recherche par plaque ───
    if (data.plate) {
      const normalized = normalizePlate(data.plate)
      if (normalized.length < 5) {
        return NextResponse.json(
          { error: "Plaque invalide" },
          { status: 400 }
        )
      }

      // Appel interne à l'API vehicle-lookup (réutilise la logique)
      const lookupRes = await fetch(
        `http://localhost:${process.env.PORT || 3000}/api/vehicle-lookup`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ plate: normalized }),
          signal: AbortSignal.timeout(10000),
        }
      )
      if (lookupRes.ok) {
        const lookupData = await lookupRes.json()
        vehicle = lookupData.vehicle
        // En production, on utiliserait vehicle pour déterminer les dimensions
        // exactes via une base SIV. Ici on simule avec des dimensions standards.
        const hash = normalized.split("").reduce((a, c) => a + c.charCodeAt(0), 0)
        const stdDims = [
          { width: "205", profile: "55", diameter: "16" },
          { width: "195", profile: "65", diameter: "15" },
          { width: "225", profile: "45", diameter: "17" },
          { width: "215", profile: "60", diameter: "16" },
        ]
        const dim = stdDims[hash % stdDims.length]
        dimensionsLabel = `${dim.width}/${dim.profile} R${dim.diameter}`
        seasonFilter = data.dimensions?.season
      } else {
        return NextResponse.json(
          { error: "Véhicule introuvable pour cette plaque" },
          { status: 404 }
        )
      }
    } else if (data.dimensions) {
      // ─── Cas 2 : dimensions manuelles ───
      dimensionsLabel = `${data.dimensions.width}/${data.dimensions.profile} R${data.dimensions.diameter}`
      seasonFilter = data.dimensions.season
      vehicle = { brand: "Véhicule", model: dimensionsLabel }
    }

    // ─── Filtre les pneus ───
    let tires = [...TIRE_DB]
    if (seasonFilter) {
      tires = tires.filter((t) => t.season === seasonFilter)
    }

    // Tri par prix croissant
    tires.sort((a, b) => a.price - b.price)

    // Prix de montage (forfait)
    const mountingFee = 15 // par pneu

    return NextResponse.json({
      vehicle,
      dimensions: dimensionsLabel,
      season: seasonFilter ? SEASON_LABELS[seasonFilter] : null,
      tires: tires.slice(0, 8),
      mountingFee,
      currency: "EUR",
      note: vehicle?.brand
        ? `Pneus compatibles estimés pour ${vehicle.brand} ${vehicle.model}`
        : `Pneus compatibles ${dimensionsLabel}`,
    })
  } catch (error) {
    console.error("[POST /api/tire-quote]", error)
    return NextResponse.json(
      { error: "Erreur lors de la recherche de pneus" },
      { status: 500 }
    )
  }
}
