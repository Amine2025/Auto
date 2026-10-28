import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

/**
 * POST /api/analytics/track
 * Body: { path: string, referrer?: string, sessionId?: string }
 *
 * Enregistre une visite de page. Called depuis le frontend (tracker).
 */

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { path, referrer, sessionId } = body as {
      path?: string
      referrer?: string
      sessionId?: string
    }

    if (!path || typeof path !== "string") {
      return NextResponse.json(
        { error: "path requis" },
        { status: 400 }
      )
    }

    const userAgent = request.headers.get("user-agent") || null

    await db.pageView.create({
      data: {
        path: path.slice(0, 200),
        referrer: referrer?.slice(0, 200) || null,
        userAgent: userAgent?.slice(0, 500) || null,
        sessionId: sessionId?.slice(0, 100) || null,
      },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("[POST /api/analytics/track]", error)
    return NextResponse.json(
      { error: "Erreur lors de l'enregistrement" },
      { status: 500 }
    )
  }
}
