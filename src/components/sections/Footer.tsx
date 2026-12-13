"use client"

import {
  Wrench,
  MapPin,
  Phone,
  Mail,
  Clock,
  Instagram,
  Ghost,
  Navigation,
  ShieldCheck,
  Shield,
} from "lucide-react"
import { GARAGE } from "@/lib/garage"
import { VisitorCounter } from "@/components/visitor-counter"
import { CookieBanner } from "@/components/cookie-banner"

export function Footer() {
  const scrollTo = (href: string) => {
    document.querySelector(href)?.scrollIntoView({ behavior: "smooth" })
  }

  return (
    <footer
      id="contact"
      className="relative mt-auto border-t border-border bg-background"
    >
      {/* Top accent line */}
      <div className="h-1 w-full bg-gradient-to-r from-transparent via-primary/60 to-transparent" />

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-4">
          {/* Brand */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-orange-700 shadow-lg shadow-orange-900/40">
                <Wrench className="h-5 w-5 text-primary-foreground" strokeWidth={2.5} />
              </div>
              <div className="flex flex-col leading-none">
                <span className="font-bold text-base text-foreground tracking-tight">
                  Mécanique Auto
                </span>
                <span className="text-xs font-semibold text-primary tracking-[0.2em] uppercase">
                  Paris
                </span>
              </div>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed mb-4">
              Garage automobile indépendant spécialisé en mécanique, hybride,
              électrique et diagnostic électronique à Paris (75008).
            </p>
            <div className="flex items-center gap-3">
              <a
                href={GARAGE.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href={GARAGE.social.snapchat}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Snapchat"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                <Ghost className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-4">
              Navigation
            </h3>
            <ul className="space-y-2.5">
              {[
                { href: "#services", label: "Services" },
                { href: "#apropos", label: "À propos" },
                { href: "#rendezvous", label: "Prendre RDV" },
                { href: "#avis", label: "Avis clients" },
              ].map((link) => (
                <li key={link.href}>
                  <button
                    onClick={() => scrollTo(link.href)}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-4">
              Contact
            </h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                <div className="text-sm text-muted-foreground">
                  {GARAGE.address.street}
                  <br />
                  {GARAGE.address.postalCode} {GARAGE.address.city}
                </div>
              </li>
              <li>
                <a
                  href={`tel:${GARAGE.phone}`}
                  className="flex items-center gap-3 text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  <Phone className="h-4 w-4 text-primary shrink-0" />
                  {GARAGE.phoneDisplay}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${GARAGE.email}`}
                  className="flex items-center gap-3 text-sm text-muted-foreground hover:text-primary transition-colors break-all"
                >
                  <Mail className="h-4 w-4 text-primary shrink-0" />
                  {GARAGE.email}
                </a>
              </li>
              <li>
                <a
                  href={GARAGE.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  <Navigation className="h-4 w-4 text-primary shrink-0" />
                  Voir sur Google Maps
                </a>
              </li>
            </ul>
          </div>

          {/* Hours */}
          <div>
            <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-4 flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" />
              Horaires
            </h3>
            <ul className="space-y-1.5">
              {GARAGE.hours.map((h) => (
                <li
                  key={h.day}
                  className="flex justify-between text-sm py-1 border-b border-border/40 last:border-0"
                >
                  <span className="text-muted-foreground">{h.day}</span>
                  <span
                    className={
                      h.closed
                        ? "text-destructive font-medium"
                        : "text-foreground font-medium"
                    }
                  >
                    {h.hours}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Google Maps embed */}
        <div className="mt-8 rounded-2xl overflow-hidden border border-border">
          <iframe
            src={`https://www.google.com/maps?q=${encodeURIComponent(
              `${GARAGE.address.street}, ${GARAGE.address.postalCode} ${GARAGE.address.city}`
            )}&output=embed`}
            width="100%"
            height="220"
            style={{ border: 0 }}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title={`Carte — ${GARAGE.name}`}
            className="grayscale-[0.4] contrast-110"
          />
        </div>

        {/* Visitor counter + RGPD links */}
        <div className="mt-8 grid sm:grid-cols-2 gap-6 items-center">
          <VisitorCounter />
          <div className="flex flex-col sm:items-end gap-2">
            <a
              href="/politique-confidentialite"
              className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors"
            >
              <Shield className="h-3.5 w-3.5" />
              Politique de confidentialité (RGPD)
            </a>
            <span className="text-xs text-muted-foreground">
              Gestion des cookies disponible en bas d&apos;écran
            </span>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="h-4 w-4 text-primary" />
            <span>
              {GARAGE.siren
                ? `${GARAGE.legalName} · SIREN ${GARAGE.siren}`
                : GARAGE.legalName}
            </span>
          </div>
          <div className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} {GARAGE.name}. Tous droits réservés.
          </div>
        </div>
      </div>

      {/* RGPD cookie banner */}
      <CookieBanner />
    </footer>
  )
}
