"use client"

import { motion } from "framer-motion"
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  CheckCircle2,
  Instagram,
  Snapchat,
  Navigation,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { useScrollReveal } from "@/hooks/use-scroll-reveal"
import { GARAGE } from "@/lib/garage"

const SPECIALTIES = [
  "Mécanique générale toutes marques",
  "Spécialiste véhicules hybrides",
  "Diagnostic électronique OBD2",
  "Véhicules électriques VE / PHEV",
  "Carte grise express agréée ANTS",
  "Freinage, vidange, pneumatiques",
]

export function About() {
  const { ref, visible } = useScrollReveal()

  return (
    <section
      id="apropos"
      ref={ref}
      className="relative py-24 sm:py-32 px-4 sm:px-6 lg:px-8 overflow-hidden"
    >
      {/* Background accent */}
      <div className="absolute top-1/2 -right-32 h-96 w-96 rounded-full bg-primary/5 blur-3xl" />

      <div className="container mx-auto relative">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Image */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={visible ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7 }}
            className="relative"
          >
            <div className="relative rounded-3xl overflow-hidden shadow-2xl shadow-black/40">
              <img
                src="/images/about-team.jpg"
                alt="Équipe Mécanique Auto à Paris"
                loading="lazy"
                className="w-full aspect-[4/3] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/60 to-transparent" />
            </div>
            {/* Floating card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={visible ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="absolute -bottom-6 -left-6 hidden sm:block glass-card rounded-2xl p-4 max-w-[260px] shadow-xl"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15">
                  <CheckCircle2 className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <div className="text-sm font-bold text-foreground">
                    Agréé & assuré
                  </div>
                  <div className="text-xs text-muted-foreground">
                    SIREN {GARAGE.siren}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* Content */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={visible ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.15 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/30 mb-4">
              <span className="text-xs font-semibold text-primary uppercase tracking-wider">
                À propos
              </span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight mb-5">
              Votre garage de confiance
              <br />
              <span className="text-gradient-orange">à Paris</span>
            </h2>
            <p className="text-muted-foreground leading-relaxed mb-6">
              {GARAGE.name} est un garage automobile indépendant basé à Paris
              (75008), au cœur du 8e arrondissement. Notre équipe de mécaniciens
              passionnés prend en charge tous types de véhicules, du plus
              classique au plus moderne, y compris hybrides et électriques.
              Nous mettons un point d&apos;honneur à offrir un service de
              qualité, transparent et à l&apos;écoute.
            </p>

            {/* Specialties */}
            <div className="grid sm:grid-cols-2 gap-3 mb-8">
              {SPECIALTIES.map((s, i) => (
                <motion.div
                  key={s}
                  initial={{ opacity: 0, x: 10 }}
                  animate={visible ? { opacity: 1, x: 0 } : {}}
                  transition={{ duration: 0.4, delay: 0.3 + i * 0.08 }}
                  className="flex items-center gap-2.5"
                >
                  <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                  <span className="text-sm text-foreground">{s}</span>
                </motion.div>
              ))}
            </div>

            {/* Opening hours */}
            <div className="glass-card rounded-xl p-5 mb-6">
              <div className="flex items-center gap-2 mb-3">
                <Clock className="h-4 w-4 text-primary" />
                <h3 className="text-sm font-semibold text-foreground uppercase tracking-wide">
                  Horaires d&apos;ouverture
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5">
                {GARAGE.hours.map((h) => (
                  <div
                    key={h.day}
                    className="flex items-center justify-between text-sm py-1 border-b border-border/40 last:border-0"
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
                  </div>
                ))}
              </div>
            </div>

            {/* Contact buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                asChild
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                <a href={GARAGE.mapsUrl} target="_blank" rel="noopener noreferrer">
                  <Navigation className="h-4 w-4" />
                  Itinéraire
                </a>
              </Button>
              <Button variant="outline" asChild>
                <a href={`tel:${GARAGE.phone}`}>
                  <Phone className="h-4 w-4" />
                  {GARAGE.phoneDisplay}
                </a>
              </Button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
