import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth-options"
import { db } from "@/lib/db"

/**
 * GET /api/analytics/stats
 * Retourne les statistiques de visite (réservé admin).
 *
 * Query params:
 *   ?days=7  → statistiques sur les 7 derniers jours (défaut: 30)
 */

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || (session.user as { role?: string })?.role !== "admin") {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const days = Math.min(Math.max(parseInt(searchParams.get("days") || "30", 10), 1), 90)
    const since = new Date()
    since.setDate(since.getDate() - days)

    const [totalViews, uniqueSessions, recentViews, topPaths] = await Promise.all([
      db.pageView.count({ where: { createdAt: { gte: since } } }),
      db.pageView.findMany({
        where: { createdAt: { gte: since }, sessionId: { not: null } },
        distinct: ["sessionId"],
        select: { sessionId: true },
      }),
      db.pageView.findMany({
        where: { createdAt: { gte: since } },
        select: { createdAt: true, path: true },
        orderBy: { createdAt: "desc" },
        take: 10,
      }),
      db.pageView.groupBy({
        by: ["path"],
        where: { createdAt: { gte: since } },
        _count: true,
        orderBy: { _count: { path: "desc" } },
        take: 10,
      }),
    ])

    // Vue par jour pour graphique
    const dailyViews: { date: string; count: number }[] = []
    for (let i = days - 1; i >= 0; i--) {
      const day = new Date()
      day.setDate(day.getDate() - i)
      day.setHours(0, 0, 0, 0)
      const dayEnd = new Date(day)
      dayEnd.setDate(dayEnd.getDate() + 1)
      const count = await db.pageView.count({
        where: {
          createdAt: { gte: day, lt: dayEnd },
        },
      })
      dailyViews.push({
        date: day.toISOString().split("T")[0],
        count,
      })
    }

    return NextResponse.json({
      totalViews,
      uniqueVisitors: uniqueSessions.length,
      recentViews,
      topPaths: topPaths.map((p) => ({ path: p.path, views: p._count })),
      dailyViews,
      period: { days, since: since.toISOString() },
    })
  } catch (error) {
    console.error("[GET /api/analytics/stats]", error)
    return NextResponse.json(
      { error: "Erreur lors de la récupération des statistiques" },
      { status: 500 }
    )
  }
}
