"use client"

import { useRef } from "react"
import { motion, useScroll, useTransform } from "framer-motion"
import { Calendar, ChevronDown, Star, Shield, Zap, Wrench } from "lucide-react"
import { Button } from "@/components/ui/button"
import { GARAGE } from "@/lib/garage"

const TRUST_BADGES = [
  { icon: Star, label: "4.9/5", sub: "128 avis" },
  { icon: Shield, label: "Garantie", sub: "pièces OEM" },
  { icon: Zap, label: "Express", sub: "diagnostic 30min" },
  { icon: Wrench, label: "Toutes", sub: "marques" },
]

// Floating spark particles for the dynamic feel
const SPARKS = [
  { top: "18%", left: "62%", delay: 0, duration: 2.8 },
  { top: "32%", left: "78%", delay: 0.6, duration: 3.4 },
  { top: "55%", left: "85%", delay: 1.2, duration: 2.6 },
  { top: "70%", left: "70%", delay: 0.3, duration: 3.0 },
  { top: "25%", left: "50%", delay: 1.8, duration: 3.2 },
  { top: "45%", left: "92%", delay: 0.9, duration: 2.9 },
  { top: "12%", left: "82%", delay: 1.5, duration: 3.6 },
  { top: "62%", left: "55%", delay: 2.1, duration: 3.1 },
]

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null)

  // Parallax on scroll
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  })
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"])
  const imageScale = useTransform(scrollYProgress, [0, 1], [1.08, 1.22])
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "40%"])
  const contentOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0])

  const scrollTo = (href: string) => {
    document.querySelector(href)?.scrollIntoView({ behavior: "smooth" })
  }

  return (
    <section
      ref={sectionRef}
      className="relative min-h-screen flex items-center overflow-hidden"
    >
      {/* Background image with parallax + Ken Burns */}
      <motion.div className="absolute inset-0" style={{ y: imageY }}>
        <motion.img
          src="/images/hero-garage-v2.jpg"
          alt="Atelier automobile Mécanique Auto"
          fetchPriority="high"
          initial={{ scale: 1.12 }}
          animate={{ scale: 1.08 }}
          transition={{ duration: 14, ease: "easeOut", repeat: Infinity, repeatType: "reverse" }}
          style={{ scale: imageScale }}
          className="absolute inset-0 h-full w-full object-cover"
        />
        {/* Overlays */}
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/85 to-background/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-background/70" />
        {/* Accent glows */}
        <motion.div
          animate={{ opacity: [0.4, 0.7, 0.4] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/4 right-1/4 h-96 w-96 rounded-full bg-primary/25 blur-[120px]"
        />
        <motion.div
          animate={{ opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute bottom-1/4 left-1/3 h-72 w-72 rounded-full bg-orange-600/15 blur-[100px]"
        />
        {/* Floating sparks */}
        {SPARKS.map((spark, i) => (
          <motion.span
            key={i}
            className="absolute block h-1 w-1 rounded-full bg-primary shadow-[0_0_8px_2px] shadow-primary/60"
            style={{ top: spark.top, left: spark.left }}
            animate={{
              opacity: [0, 1, 0],
              scale: [0, 1.4, 0],
              y: [0, -20, -40],
            }}
            transition={{
              duration: spark.duration,
              delay: spark.delay,
              repeat: Infinity,
              ease: "easeOut",
            }}
          />
        ))}
      </motion.div>

      {/* Animated diagonal light sweep */}
      <motion.div
        initial={{ x: "-120%", opacity: 0 }}
        animate={{ x: "120%", opacity: [0, 0.25, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", repeatDelay: 3 }}
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "linear-gradient(105deg, transparent 30%, oklch(0.7 0.21 40 / 0.08) 50%, transparent 70%)",
        }}
      />

      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="relative container mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16"
      >
        <div className="max-w-3xl">
          {/* Eyebrow */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/30 backdrop-blur-sm mb-6"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
            </span>
            <span className="text-xs sm:text-sm font-medium text-primary">
              Garage ouvert · Paris (75008)
            </span>
          </motion.div>

          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="font-bold tracking-tight text-4xl sm:text-6xl lg:text-7xl leading-[1.05]"
          >
            <span className="text-foreground">Votre voiture</span>
            <br />
            <span className="text-gradient-orange">entre des mains</span>
            <br />
            <span className="text-foreground">expertes.</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="mt-6 text-base sm:text-lg lg:text-xl text-muted-foreground max-w-xl leading-relaxed"
          >
            Garage automobile spécialisé en mécanique, véhicules{" "}
            <span className="text-foreground font-medium">hybrides</span> et{" "}
            <span className="text-foreground font-medium">électriques</span>,
            diagnostic électronique avancé et carte grise express à Paris.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4 }}
            className="mt-8 flex flex-col sm:flex-row gap-3"
          >
            <Button
              size="lg"
              onClick={() => scrollTo("#rendezvous")}
              className="bg-primary hover:bg-primary/90 text-primary-foreground text-base h-12 px-8 shadow-xl shadow-primary/30 animate-pulse-glow"
            >
              <Calendar className="h-5 w-5" />
              Prendre rendez-vous
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => scrollTo("#services")}
              className="text-base h-12 px-8 border-border bg-background/40 backdrop-blur-sm hover:bg-accent/40"
            >
              Découvrir nos services
            </Button>
          </motion.div>

          {/* Trust badges */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.55 }}
            className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl"
          >
            {TRUST_BADGES.map((badge) => (
              <motion.div
                key={badge.label}
                whileHover={{ y: -4, scale: 1.02 }}
                className="glass-card rounded-xl px-4 py-3 flex items-center gap-3"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/15">
                  <badge.icon className="h-5 w-5 text-primary" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-foreground truncate">
                    {badge.label}
                  </div>
                  <div className="text-xs text-muted-foreground truncate">
                    {badge.sub}
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.button
        onClick={() => scrollTo("#services")}
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-muted-foreground hover:text-primary transition-colors z-10"
        aria-label="Défiler vers le bas"
      >
        <span className="text-[10px] uppercase tracking-[0.2em] hidden sm:block">
          Défiler
        </span>
        <div className="flex h-9 w-5 items-start justify-center rounded-full border-2 border-current p-1">
          <span className="block h-2 w-1 rounded-full bg-current scroll-indicator" />
        </div>
        <ChevronDown className="h-4 w-4 -mt-1" />
      </motion.button>
    </section>
  )
}
