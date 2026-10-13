"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import {
  Wrench,
  Zap,
  BatteryCharging,
  Activity,
  Disc,
  Droplet,
  CircleDot,
  FileText,
  Clock,
  ArrowRight,
  Loader2,
  type LucideIcon,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useScrollReveal } from "@/hooks/use-scroll-reveal"
import { cn } from "@/lib/utils"

interface Service {
  id: string
  slug: string
  title: string
  description: string
  longDescription: string | null
  price: string
  duration: number
  image: string
  icon: string
  featured: boolean
  order: number
}

const ICONS: Record<string, LucideIcon> = {
  wrench: Wrench,
  zap: Zap,
  "battery-charging": BatteryCharging,
  activity: Activity,
  disc: Disc,
  droplet: Droplet,
  circle: CircleDot,
  "file-text": FileText,
}

export function Services() {
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const { ref, visible } = useScrollReveal()

  useEffect(() => {
    fetch("/api/services")
      .then((r) => r.json())
      .then((data) => {
        setServices(data.services ?? [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const scrollToBooking = (serviceTitle?: string) => {
    const el = document.querySelector("#rendezvous")
    el?.scrollIntoView({ behavior: "smooth" })
    if (serviceTitle) {
      // Let the booking section know which service was preselected
      window.dispatchEvent(
        new CustomEvent("preselect-service", { detail: serviceTitle })
      )
    }
  }

  return (
    <section
      id="services"
      ref={ref}
      className="relative py-24 sm:py-32 px-4 sm:px-6 lg:px-8"
    >
      <div className="container mx-auto">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={visible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/30 mb-4"
          >
            <Wrench className="h-3.5 w-3.5 text-primary" />
            <span className="text-xs font-semibold text-primary uppercase tracking-wider">
              Nos expertises
            </span>
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={visible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight"
          >
            Des services <span className="text-gradient-orange">complets</span>
            <br />
            pour votre véhicule
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={visible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-5 text-base sm:text-lg text-muted-foreground"
          >
            De la mécanique générale aux véhicules électriques, nous prenons
            en charge tous types d&apos;interventions avec un équipement
            professionnel de pointe.
          </motion.p>
        </div>

        {/* Loading state */}
        {loading && (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        )}

        {/* Services grid */}
        {!loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service, i) => {
              const Icon = ICONS[service.icon] ?? Wrench
              return (
                <motion.article
                  key={service.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={visible ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.5, delay: 0.1 + i * 0.08 }}
                  className="group relative overflow-hidden rounded-2xl bg-card border border-border hover:border-primary/50 transition-all duration-300 hover:shadow-2xl hover:shadow-primary/10 hover:-translate-y-1"
                >
                  {/* Image */}
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <img
                      src={service.image}
                      alt={service.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-card via-card/20 to-transparent" />
                    {/* Featured badge */}
                    {service.featured && (
                      <Badge className="absolute top-3 left-3 bg-primary text-primary-foreground border-0">
                        Populaire
                      </Badge>
                    )}
                    {/* Icon */}
                    <div className="absolute bottom-3 left-3 flex h-11 w-11 items-center justify-center rounded-xl bg-background/90 backdrop-blur-sm border border-border/60 shadow-lg">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    {/* Duration */}
                    <div className="absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-background/90 backdrop-blur-sm border border-border/60 text-xs font-medium">
                      <Clock className="h-3 w-3 text-primary" />
                      {service.duration}min
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-5">
                    <h3 className="text-lg font-bold text-foreground mb-1.5">
                      {service.title}
                    </h3>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4 min-h-[2.5rem]">
                      {service.longDescription ?? service.description}
                    </p>

                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-xs text-muted-foreground uppercase tracking-wide">
                          Tarif
                        </span>
                        <div className="text-base font-bold text-primary">
                          {service.price}
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => scrollToBooking(service.title)}
                        className="group/btn"
                      >
                        Réserver
                        <ArrowRight className="h-3.5 w-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
                      </Button>
                    </div>
                  </div>
                </motion.article>
              )
            })}
          </div>
        )}

        {/* Note */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={visible ? { opacity: 1 } : {}}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="mt-12 text-center"
        >
          <p className="text-sm text-muted-foreground">
            Devis personnalisé et gratuit · Tarifs transparents · Pièces d&apos;origine
          </p>
        </motion.div>
      </div>
    </section>
  )
}
