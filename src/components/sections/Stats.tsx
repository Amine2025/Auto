"use client"

import { motion } from "framer-motion"
import { useScrollReveal } from "@/hooks/use-scroll-reveal"
import { Users, Star, Car, Award } from "lucide-react"

const STATS = [
  { icon: Award, value: "15+", label: "Années d'expérience", suffix: "" },
  { icon: Users, value: "2400", label: "Clients satisfaits", suffix: "+" },
  { icon: Car, value: "1800", label: "Véhicules réparés", suffix: "+" },
  { icon: Star, value: "4.9", label: "Note moyenne", suffix: "/5" },
]

export function Stats() {
  const { ref, visible } = useScrollReveal()

  return (
    <section ref={ref} className="relative -mt-20 z-10 px-4 sm:px-6 lg:px-8">
      <div className="container mx-auto">
        <div className="glass-card rounded-2xl p-6 sm:p-8 shadow-2xl shadow-black/40">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {STATS.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={visible ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="flex items-center gap-4"
              >
                <div className="flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-xl bg-primary/15 border border-primary/20">
                  <stat.icon className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-bold text-foreground leading-none">
                    {stat.value}
                    <span className="text-primary">{stat.suffix}</span>
                  </div>
                  <div className="text-xs sm:text-sm text-muted-foreground mt-1">
                    {stat.label}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
