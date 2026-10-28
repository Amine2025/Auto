"use client"

import { useEffect } from "react"
import { usePathname } from "next/navigation"

/**
 * Tracker analytics léger.
 * Enregistre chaque visite de page en POST /api/analytics/track.
 */
export function AnalyticsTracker() {
  const pathname = usePathname()

  useEffect(() => {
    // Génère un sessionId persistant en localStorage
    let sessionId = localStorage.getItem("ma_session_id")
    if (!sessionId) {
      sessionId =
        "s-" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
      localStorage.setItem("ma_session_id", sessionId)
    }

    // Envoi asynchrone (fire and forget, ne bloque pas)
    fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        path: pathname,
        referrer: document.referrer || null,
        sessionId,
      }),
    }).catch(() => {
      // ignore silencieusement
    })
  }, [pathname])

  return null
}
