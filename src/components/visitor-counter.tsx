"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { Eye, Users, TrendingUp } from "lucide-react"

interface VisitorStats {
  total: number
  unique: number
  today: number
}

export function VisitorCounter() {
  const [stats, setStats] = useState<VisitorStats | null>(null)

  useEffect(() => {
    fetch("/api/visitors")
      .then((r) => r.json())
      .then((data) => {
        if (data && typeof data.total === "number") {
          setStats({ total: data.total, unique: data.unique, today: data.today })
        }
      })
      .catch(() => {})
  }, [])

  if (!stats) {
    return (
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted animate-pulse" />
        <span>Chargement...</span>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col gap-2"
    >
      <div className="flex items-center gap-2 text-xs font-semibold text-foreground uppercase tracking-wider mb-1">
        <Eye className="h-3.5 w-3.5 text-primary" />
        Compteur de visiteurs
      </div>
      <div className="grid grid-cols-3 gap-2">
        <StatCard
          icon={Eye}
          value={stats.total}
          label="Visites"
          color="text-primary"
        />
        <StatCard
          icon={Users}
          value={stats.unique}
          label="Visiteurs"
          color="text-orange-400"
        />
        <StatCard
          icon={TrendingUp}
          value={stats.today}
          label="Aujourd'hui"
          color="text-green-400"
        />
      </div>
    </motion.div>
  )
}

function StatCard({
  icon: Icon,
  value,
  label,
  color,
}: {
  icon: typeof Eye
  value: number
  label: string
  color: string
}) {
  return (
    <div className="rounded-lg bg-muted/40 border border-border/60 px-2.5 py-2 text-center">
      <Icon className={`h-3.5 w-3.5 mx-auto mb-1 ${color}`} />
      <div className={`text-base font-bold ${color} leading-none tabular-nums`}>
        {value.toLocaleString("fr-FR")}
      </div>
      <div className="text-[10px] text-muted-foreground mt-0.5">{label}</div>
    </div>
  )
}
