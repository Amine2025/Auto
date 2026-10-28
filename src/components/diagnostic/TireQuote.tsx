"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  CircleDot,
  Loader2,
  Search,
  Euro,
  Star,
  Check,
  X,
  Calendar,
  Car,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { useScrollReveal } from "@/hooks/use-scroll-reveal"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

const SEASONS = [
  { id: "ete", label: "Été", icon: "☀️" },
  { id: "hiver", label: "Hiver", icon: "❄️" },
  { id: "4saisons", label: "4 saisons", icon: "🌤️" },
]

interface Tire {
  brand: string
  model: string
  price: number
  season: string
  rating: number
  stock: boolean
}

interface TireQuoteResponse {
  vehicle: { brand: string; model: string } | null
  dimensions: string
  season: string | null
  tires: Tire[]
  mountingFee: number
  currency: string
  note: string
}

export function TireQuote() {
  const { ref, visible } = useScrollReveal()
  const [mode, setMode] = useState<"plate" | "dimensions">("plate")
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<TireQuoteResponse | null>(null)

  const [plate, setPlate] = useState("")
  const [dimensions, setDimensions] = useState({
    width: "",
    profile: "",
    diameter: "",
  })
  const [season, setSeason] = useState<string>("")

  const search = async () => {
    setLoading(true)
    setResult(null)
    try {
      const payload =
        mode === "plate"
          ? { plate }
          : {
              dimensions: {
                ...dimensions,
                season: season || undefined,
              },
            }

      const res = await fetch("/api/tire-quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || "Erreur lors de la recherche")
      }
      setResult(data)
      toast.success(`${data.tires.length} pneus trouvés !`)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erreur lors de la recherche")
    } finally {
      setLoading(false)
    }
  }

  const bookForTires = () => {
    window.dispatchEvent(
      new CustomEvent("preselect-service", { detail: "Pneumatiques" })
    )
    document.querySelector("#rendezvous")?.scrollIntoView({ behavior: "smooth" })
  }

  return (
    <section
      id="pneus"
      ref={ref}
      className="relative py-24 sm:py-32 px-4 sm:px-6 lg:px-8"
    >
      <div className="container mx-auto">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={visible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/30 mb-4"
          >
            <CircleDot className="h-3.5 w-3.5 text-primary" />
            <span className="text-xs font-semibold text-primary uppercase tracking-wider">
              Devis pneus
            </span>
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={visible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight"
          >
            Comparez vos <span className="text-gradient-orange">pneus</span> en ligne
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={visible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-5 text-base sm:text-lg text-muted-foreground"
          >
            Par plaque d&apos;immatriculation ou par dimensions. Prix de monte inclus.
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={visible ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="max-w-3xl mx-auto glass-card rounded-3xl p-6 sm:p-10"
        >
          {/* Mode switch */}
          <div className="flex justify-center gap-2 mb-6">
            <button
              onClick={() => setMode("plate")}
              className={cn(
                "px-4 py-2 rounded-full text-sm font-medium border transition-colors",
                mode === "plate"
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card border-border hover:bg-accent/40"
              )}
            >
              Par plaque
            </button>
            <button
              onClick={() => setMode("dimensions")}
              className={cn(
                "px-4 py-2 rounded-full text-sm font-medium border transition-colors",
                mode === "dimensions"
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card border-border hover:bg-accent/40"
              )}
            >
              Par dimensions
            </button>
          </div>

          {/* Form */}
          <AnimatePresence mode="wait">
            {mode === "plate" ? (
              <motion.div
                key="plate-form"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <Label className="text-sm font-medium">Plaque d&apos;immatriculation</Label>
                <div className="flex gap-2 mt-1.5">
                  <Input
                    value={plate}
                    onChange={(e) => setPlate(e.target.value.toUpperCase())}
                    placeholder="AB-123-CD"
                    className="flex-1 uppercase"
                    onKeyDown={(e) => e.key === "Enter" && search()}
                  />
                  <Button
                    onClick={search}
                    disabled={loading || !plate.trim()}
                    className="bg-primary hover:bg-primary/90 text-primary-foreground"
                  >
                    {loading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Search className="h-4 w-4" />
                    )}
                    Rechercher
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  💡 On détecte automatiquement votre véhicule et ses dimensions.
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="dims-form"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <div className="grid grid-cols-3 gap-3 mb-4">
                  <div>
                    <Label className="text-sm font-medium">Largeur</Label>
                    <Input
                      value={dimensions.width}
                      onChange={(e) =>
                        setDimensions((d) => ({ ...d, width: e.target.value }))
                      }
                      placeholder="205"
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Profil</Label>
                    <Input
                      value={dimensions.profile}
                      onChange={(e) =>
                        setDimensions((d) => ({ ...d, profile: e.target.value }))
                      }
                      placeholder="55"
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Diamètre</Label>
                    <Input
                      value={dimensions.diameter}
                      onChange={(e) =>
                        setDimensions((d) => ({ ...d, diameter: e.target.value }))
                      }
                      placeholder="16"
                      className="mt-1.5"
                    />
                  </div>
                </div>
                <Label className="text-sm font-medium">Saison (optionnel)</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {SEASONS.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => setSeason(season === s.id ? "" : s.id)}
                      className={cn(
                        "px-3 py-1.5 rounded-full text-xs border transition-colors",
                        season === s.id
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-card border-border hover:bg-accent/40"
                      )}
                    >
                      {s.icon} {s.label}
                    </button>
                  ))}
                </div>
                <Button
                  onClick={search}
                  disabled={
                    loading ||
                    !dimensions.width ||
                    !dimensions.profile ||
                    !dimensions.diameter
                  }
                  className="w-full mt-5 bg-primary hover:bg-primary/90 text-primary-foreground"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Search className="h-4 w-4" />
                  )}
                  Rechercher
                </Button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Results */}
          <AnimatePresence>
            {result && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="mt-8"
              >
                {/* Vehicle info */}
                <div className="rounded-xl bg-card border border-border p-4 mb-4 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/15">
                    <Car className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-semibold text-foreground">
                      {result.vehicle?.brand} {result.vehicle?.model}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {result.dimensions}
                      {result.season && ` · ${result.season}`}
                    </div>
                  </div>
                </div>

                {/* Tires list */}
                <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                  {result.tires.map((tire, i) => (
                    <motion.div
                      key={`${tire.brand}-${tire.model}`}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="rounded-xl bg-card border border-border p-3.5 flex items-center gap-3 hover:border-primary/40 transition-colors"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-sm text-foreground">
                            {tire.brand}
                          </span>
                          <span className="text-sm text-muted-foreground">
                            {tire.model}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          <Badge variant="outline" className="text-[10px] py-0">
                            {tire.season === "ete"
                              ? "Été"
                              : tire.season === "hiver"
                              ? "Hiver"
                              : "4 saisons"}
                          </Badge>
                          <span className="flex items-center gap-0.5 text-xs text-muted-foreground">
                            <Star className="h-3 w-3 fill-primary text-primary" />
                            {tire.rating}
                          </span>
                          {tire.stock ? (
                            <Badge className="text-[10px] py-0 bg-green-500/15 text-green-500 border border-green-500/30" variant="outline">
                              <Check className="h-2.5 w-2.5 mr-0.5" />
                              En stock
                            </Badge>
                          ) : (
                            <Badge className="text-[10px] py-0 bg-muted text-muted-foreground" variant="outline">
                              <X className="h-2.5 w-2.5 mr-0.5" />
                              Sur commande
                            </Badge>
                          )}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="flex items-center gap-1 text-primary font-bold">
                          <Euro className="h-3.5 w-3.5" />
                          {tire.price}
                        </div>
                        <div className="text-[10px] text-muted-foreground">
                          +{result.mountingFee}€ monte
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Total */}
                <div className="mt-4 rounded-xl bg-primary/10 border border-primary/30 p-4 flex items-center justify-between">
                  <div>
                    <div className="text-xs text-muted-foreground uppercase tracking-wide">
                      À partir de (4 pneus + monte)
                    </div>
                    <div className="text-2xl font-bold text-primary">
                      {(result.tires[0]?.price + result.mountingFee) * 4}€
                    </div>
                  </div>
                  <Button
                    onClick={bookForTires}
                    className="bg-primary hover:bg-primary/90 text-primary-foreground"
                  >
                    <Calendar className="h-4 w-4" />
                    Réserver
                  </Button>
                </div>

                <p className="text-xs text-muted-foreground text-center mt-3">
                  {result.note}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  )
}
