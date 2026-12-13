import { NextResponse } from "next/server"
import { db } from "@/lib/db"

/**
 * GET /api/visitors
 *
 * Retourne les statistiques publiques de visiteurs :
 * - total : nombre total de pages vues
 * - unique : nombre de visiteurs uniques (sessions distinctes)
 * - today : pages vues aujourd'hui
 *
 * Pas d'auth requise (public).
 * Cache 60 secondes pour éviter de surcharger la DB.
 */

let cache: { data: unknown; expiry: number } | null = null
const CACHE_TTL = 60 * 1000 // 1 minute

export async function GET() {
  // Vérifie le cache
  if (cache && Date.now() < cache.expiry) {
    return NextResponse.json(cache.data)
  }

  try {
    const now = new Date()
    const startOfDay = new Date(now)
    startOfDay.setHours(0, 0, 0, 0)

    const [total, uniqueSessions, today] = await Promise.all([
      db.pageView.count(),
      db.pageView.findMany({
        where: { sessionId: { not: null } },
        distinct: ["sessionId"],
        select: { sessionId: true },
      }),
      db.pageView.count({
        where: { createdAt: { gte: startOfDay } },
      }),
    ])

    const data = {
      total,
      unique: uniqueSessions.length,
      today,
      updatedAt: now.toISOString(),
    }

    // Met à jour le cache
    cache = { data, expiry: Date.now() + CACHE_TTL }

    return NextResponse.json(data)
  } catch (error) {
    console.error("[GET /api/visitors]", error)
    return NextResponse.json(
      { total: 0, unique: 0, today: 0, error: "Erreur" },
      { status: 200 }
    )
  }
}
