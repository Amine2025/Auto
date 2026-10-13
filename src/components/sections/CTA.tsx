"use client"

import { motion } from "framer-motion"
import { Phone, Calendar, MessageCircle, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useScrollReveal } from "@/hooks/use-scroll-reveal"
import { GARAGE } from "@/lib/garage"

export function CTA() {
  const { ref, visible } = useScrollReveal()

  const scrollTo = (href: string) => {
    document.querySelector(href)?.scrollIntoView({ behavior: "smooth" })
  }

  return (
    <section ref={ref} className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
      <div className="container mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={visible ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="relative overflow-hidden rounded-3xl"
        >
          {/* Background image */}
          <img
            src="/images/cta-bg.jpg"
            alt="Atelier Mécanique Auto"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/85 to-background/50" />
          <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
          {/* Glow */}
          <div className="absolute -top-20 -right-20 h-72 w-72 rounded-full bg-primary/30 blur-[100px]" />

          <div className="relative p-8 sm:p-12 lg:p-16 max-w-2xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={visible ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/15 border border-primary/40 backdrop-blur-sm mb-5"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
              </span>
              <span className="text-xs font-semibold text-primary uppercase tracking-wider">
                Disponible cette semaine
              </span>
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={visible ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight"
            >
              Une question ? Un <span className="text-gradient-orange">devis gratuit</span> ?
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={visible ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="mt-4 text-base sm:text-lg text-muted-foreground"
            >
              Contactez-nous par téléphone, WhatsApp ou prenez rendez-vous en
              ligne en moins de 2 minutes.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={visible ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="mt-8 flex flex-col sm:flex-row gap-3"
            >
              <Button
                size="lg"
                onClick={() => scrollTo("#rendezvous")}
                className="bg-primary hover:bg-primary/90 text-primary-foreground h-12 px-7 text-base shadow-xl shadow-primary/30"
              >
                <Calendar className="h-5 w-5" />
                Prendre rendez-vous
              </Button>
              <Button
                size="lg"
                variant="outline"
                asChild
                className="h-12 px-7 text-base bg-background/40 backdrop-blur-sm border-border hover:bg-accent/40"
              >
                <a href={GARAGE.whatsapp} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="h-5 w-5" />
                  WhatsApp
                </a>
              </Button>
              <Button
                size="lg"
                variant="ghost"
                asChild
                className="h-12 px-7 text-base hover:bg-accent/40"
              >
                <a href={`tel:${GARAGE.phone}`}>
                  <Phone className="h-5 w-5" />
                  Appeler
                </a>
              </Button>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
