"use client"

import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Cookie, X, Check } from "lucide-react"
import { Button } from "@/components/ui/button"

const CONSENT_KEY = "ma_cookie_consent"
const CONSENT_VERSION = "v1"

interface Consent {
  version: string
  accepted: boolean
  date: string
}

export function CookieBanner() {
  // On démarre visible = true si pas de consentement déjà stocké
  // (pour éviter le setState dans useEffect)
  const [visible, setVisible] = useState(() => {
    if (typeof window === "undefined") return false
    try {
      const stored = localStorage.getItem(CONSENT_KEY)
      if (stored) {
        const consent: Consent = JSON.parse(stored)
        if (consent.version === CONSENT_VERSION && consent.accepted) {
          return false
        }
      }
    } catch {
      // ignore
    }
    return false // On reste à false au mount, on affiche après un délai
  })

  // Affiche la bannière après un délai (si pas déjà accepté)
  useEffect(() => {
    try {
      const stored = localStorage.getItem(CONSENT_KEY)
      if (stored) {
        const consent: Consent = JSON.parse(stored)
        if (consent.version === CONSENT_VERSION) {
          return // déjà décidé
        }
      }
    } catch {
      // ignore
    }
    const timer = setTimeout(() => setVisible(true), 1500)
    return () => clearTimeout(timer)
  }, [])

  const accept = () => {
    const consent: Consent = {
      version: CONSENT_VERSION,
      accepted: true,
      date: new Date().toISOString(),
    }
    localStorage.setItem(CONSENT_KEY, JSON.stringify(consent))
    setVisible(false)
  }

  const decline = () => {
    const consent: Consent = {
      version: CONSENT_VERSION,
      accepted: false,
      date: new Date().toISOString(),
    }
    localStorage.setItem(CONSENT_KEY, JSON.stringify(consent))
    setVisible(false)
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 25 }}
          className="fixed bottom-0 left-0 right-0 z-40 p-3 sm:p-4"
        >
          <div className="mx-auto max-w-4xl rounded-2xl border border-border bg-card/95 backdrop-blur-xl shadow-2xl">
            <div className="p-4 sm:p-5 flex flex-col sm:flex-row items-start gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/15">
                <Cookie className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-semibold text-foreground mb-1">
                  Cookies et confidentialité
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Nous utilisons uniquement des cookies techniques nécessaires au
                  fonctionnement du site (session, sécurité). Pas de publicité ni
                  de tracking. En continuant, vous acceptez notre{" "}
                  <a
                    href="/politique-confidentialite"
                    className="text-primary hover:underline"
                  >
                    politique de confidentialité
                  </a>{" "}
                  conformément au RGPD.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
                <Button
                  onClick={decline}
                  variant="ghost"
                  size="sm"
                  className="text-xs flex-1 sm:flex-initial"
                >
                  <X className="h-3.5 w-3.5" />
                  Refuser
                </Button>
                <Button
                  onClick={accept}
                  size="sm"
                  className="text-xs flex-1 sm:flex-initial bg-primary hover:bg-primary/90 text-primary-foreground"
                >
                  <Check className="h-3.5 w-3.5" />
                  Accepter
                </Button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
