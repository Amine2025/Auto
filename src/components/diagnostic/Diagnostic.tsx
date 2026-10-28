"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Stethoscope,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  Euro,
  Wrench,
  ArrowRight,
  ArrowLeft,
  Calendar,
  Lightbulb,
  Car,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { useScrollReveal } from "@/hooks/use-scroll-reveal"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

// ─── Questionnaire steps ───
const SYMPTOMS = [
  { id: "bruit-moteur", label: "Bruit moteur", icon: "🔊" },
  { id: "bruit-frein", label: "Bruit au freinage", icon: "🛑" },
  { id: "bruit-suspension", label: "Bruit suspension", icon: "🔩" },
  { id: "voyant-moteur", label: "Voyant moteur", icon: "💡" },
  { id: "voyant-abs", label: "Voyant ABS/ESP", icon: "⚠️" },
  { id: "voyant-huile", label: "Voyant huile", icon: "🛢️" },
  { id: "voyant-batterie", label: "Voyant batterie", icon: "🔋" },
  { id: "demarrage", label: "Problème de démarrage", icon: "🔑" },
  { id: "vibrations", label: "Vibrations", icon: "📳" },
  { id: "fumee", label: "Fumée anormale", icon: "💨" },
  { id: "perte-puissance", label: "Perte de puissance", icon: "📉" },
  { id: "fuite", label: "Fuite de liquide", icon: "💧" },
]

const NOISE_TYPES = [
  "Grincement",
  "Claquement",
  "Sifflement",
  "Bourdonnement",
  "Cognement",
  "Sifflement aigu",
]

const WARNING_LIGHTS = [
  "Voyant moteur (orange)",
  "Voyant moteur (rouge clignotant)",
  "Voyant ABS",
  "Voyant ESP",
  "Voyant huile rouge",
  "Voyant batterie rouge",
  "Voyant frein rouge",
  "Voyant pression pneus",
]

const SINCE_OPTIONS = [
  "Aujourd'hui",
  "Depuis quelques jours",
  "Depuis une semaine",
  "Depuis un mois",
  "Depuis longtemps",
]

const SEVERITY_CONFIG = {
  low: { label: "Faible", color: "text-green-500 bg-green-500/10 border-green-500/30", icon: CheckCircle2 },
  medium: { label: "Modéré", color: "text-yellow-500 bg-yellow-500/10 border-yellow-500/30", icon: AlertTriangle },
  high: { label: "Élevé", color: "text-orange-500 bg-orange-500/10 border-orange-500/30", icon: AlertTriangle },
  urgent: { label: "Urgent", color: "text-red-500 bg-red-500/10 border-red-500/30", icon: AlertTriangle },
}

interface DiagnosticResult {
  problem: string
  severity: "low" | "medium" | "high" | "urgent"
  priceRange: { min: number; max: number; currency: string }
  recommendedService: {
    title: string
    slug: string | null
    price: string
    duration: number
  } | null
  explanation: string
  recommendations: string[]
  urgency: string
}

export function Diagnostic() {
  const { ref, visible } = useScrollReveal()
  const [step, setStep] = useState(0) // 0: symptômes, 1: détails, 2: véhicule, 3: résultat
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<DiagnosticResult | null>(null)

  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([])
  const [noiseType, setNoiseType] = useState("")
  const [warningLight, setWarningLight] = useState("")
  const [since, setSince] = useState("")
  const [context, setContext] = useState("")
  const [vehicleModel, setVehicleModel] = useState("")
  const [vehiclePlate, setVehiclePlate] = useState("")

  const toggleSymptom = (id: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    )
  }

  const next = () => setStep((s) => Math.min(s + 1, 3))
  const prev = () => setStep((s) => Math.max(s - 1, 0))

  const analyze = async () => {
    if (selectedSymptoms.length === 0) {
      toast.error("Sélectionnez au moins un symptôme")
      return
    }
    setLoading(true)
    setResult(null)
    try {
      const res = await fetch("/api/diagnostic", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          symptoms: selectedSymptoms,
          noiseType: noiseType || undefined,
          warningLight: warningLight || undefined,
          since: since || undefined,
          context: context || undefined,
          vehicleModel: vehicleModel || undefined,
          vehiclePlate: vehiclePlate || undefined,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || "Erreur lors du diagnostic")
      }
      setResult(data.diagnostic)
      setStep(3)
      toast.success("Diagnostic établi !")
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erreur lors du diagnostic")
    } finally {
      setLoading(false)
    }
  }

  const bookForDiagnostic = () => {
    if (result?.recommendedService?.title) {
      window.dispatchEvent(
        new CustomEvent("preselect-service", {
          detail: result.recommendedService.title,
        })
      )
    }
    document.querySelector("#rendezvous")?.scrollIntoView({ behavior: "smooth" })
  }

  const reset = () => {
    setStep(0)
    setResult(null)
    setSelectedSymptoms([])
    setNoiseType("")
    setWarningLight("")
    setSince("")
    setContext("")
    setVehicleModel("")
    setVehiclePlate("")
  }

  const canNext =
    (step === 0 && selectedSymptoms.length > 0) ||
    step === 1 ||
    step === 2

  return (
    <section
      id="diagnostic"
      ref={ref}
      className="relative py-24 sm:py-32 px-4 sm:px-6 lg:px-8 overflow-hidden"
    >
      {/* Background accent */}
      <div className="absolute top-1/3 -left-32 h-96 w-96 rounded-full bg-primary/5 blur-3xl" />

      <div className="container mx-auto relative">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={visible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/30 mb-4"
          >
            <Stethoscope className="h-3.5 w-3.5 text-primary" />
            <span className="text-xs font-semibold text-primary uppercase tracking-wider">
              Diagnostic IA
            </span>
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={visible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight"
          >
            Un souci ? <span className="text-gradient-orange">Diagnostiquez-le</span> en 2 minutes
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={visible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-5 text-base sm:text-lg text-muted-foreground"
          >
            Notre IA analyse vos symptômes et vous propose une estimation du
            problème, une fourchette de prix et la prestation recommandée.
          </motion.p>
        </div>

        {/* Card */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={visible ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="max-w-3xl mx-auto glass-card rounded-3xl p-6 sm:p-10"
        >
          {/* Progress steps */}
          {step < 3 && (
            <div className="flex items-center justify-center gap-2 mb-8">
              {[0, 1, 2].map((s) => (
                <div
                  key={s}
                  className={cn(
                    "h-2 rounded-full transition-all duration-300",
                    step === s ? "w-12 bg-primary" : step > s ? "w-6 bg-primary/60" : "w-6 bg-muted"
                  )}
                />
              ))}
            </div>
          )}

          <AnimatePresence mode="wait">
            {/* Step 0 : Symptoms */}
            {step === 0 && (
              <motion.div
                key="step-0"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <h3 className="text-xl font-bold mb-2 text-center">
                  1. Quels sont vos symptômes ?
                </h3>
                <p className="text-sm text-muted-foreground text-center mb-6">
                  Sélectionnez tous les symptômes que vous rencontrez.
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {SYMPTOMS.map((symptom) => (
                    <button
                      key={symptom.id}
                      onClick={() => toggleSymptom(symptom.id)}
                      className={cn(
                        "flex items-center gap-2 px-3 py-3 rounded-xl border text-sm font-medium transition-all",
                        selectedSymptoms.includes(symptom.id)
                          ? "bg-primary/15 border-primary text-primary"
                          : "bg-card border-border hover:border-primary/50 hover:bg-accent/30"
                      )}
                    >
                      <span className="text-lg">{symptom.icon}</span>
                      <span className="text-left">{symptom.label}</span>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Step 1 : Details */}
            {step === 1 && (
              <motion.div
                key="step-1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <h3 className="text-xl font-bold mb-2 text-center">
                  2. Précisez les détails
                </h3>
                <p className="text-sm text-muted-foreground text-center mb-6">
                  Plus d&apos;infos = un diagnostic plus précis.
                </p>
                <div className="space-y-4">
                  {selectedSymptoms.some((s) => s.startsWith("bruit")) && (
                    <div>
                      <Label className="text-sm font-medium">Type de bruit</Label>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {NOISE_TYPES.map((n) => (
                          <button
                            key={n}
                            onClick={() => setNoiseType(n)}
                            className={cn(
                              "px-3 py-1.5 rounded-full text-xs border transition-colors",
                              noiseType === n
                                ? "bg-primary text-primary-foreground border-primary"
                                : "bg-card border-border hover:bg-accent/40"
                            )}
                          >
                            {n}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {selectedSymptoms.some((s) => s.startsWith("voyant")) && (
                    <div>
                      <Label className="text-sm font-medium">Voyant allumé</Label>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {WARNING_LIGHTS.map((w) => (
                          <button
                            key={w}
                            onClick={() => setWarningLight(w)}
                            className={cn(
                              "px-3 py-1.5 rounded-full text-xs border transition-colors",
                              warningLight === w
                                ? "bg-primary text-primary-foreground border-primary"
                                : "bg-card border-border hover:bg-accent/40"
                            )}
                          >
                            {w}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  <div>
                    <Label className="text-sm font-medium">Depuis quand ?</Label>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {SINCE_OPTIONS.map((s) => (
                        <button
                          key={s}
                          onClick={() => setSince(s)}
                          className={cn(
                            "px-3 py-1.5 rounded-full text-xs border transition-colors",
                            since === s
                              ? "bg-primary text-primary-foreground border-primary"
                              : "bg-card border-border hover:bg-accent/40"
                          )}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="context" className="text-sm font-medium">
                      Description libre (optionnel)
                    </Label>
                    <Textarea
                      id="context"
                      value={context}
                      onChange={(e) => setContext(e.target.value)}
                      placeholder="Décrivez quand le problème survient (au démarrage, en roulant, en freinant...)"
                      rows={3}
                      className="resize-none mt-1.5"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 2 : Vehicle */}
            {step === 2 && (
              <motion.div
                key="step-2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <h3 className="text-xl font-bold mb-2 text-center">
                  3. Votre véhicule
                </h3>
                <p className="text-sm text-muted-foreground text-center mb-6">
                  Optionnel mais permet un diagnostic plus précis.
                </p>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="d-vehicle" className="text-sm font-medium">
                      Modèle
                    </Label>
                    <div className="relative mt-1.5">
                      <Car className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="d-vehicle"
                        value={vehicleModel}
                        onChange={(e) => setVehicleModel(e.target.value)}
                        placeholder="Peugeot 308"
                        className="pl-9"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="d-plate" className="text-sm font-medium">
                      Plaque
                    </Label>
                    <Input
                      id="d-plate"
                      value={vehiclePlate}
                      onChange={(e) => setVehiclePlate(e.target.value.toUpperCase())}
                      placeholder="AB-123-CD"
                      className="uppercase mt-1.5"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 3 : Result */}
            {step === 3 && result && (
              <motion.div
                key="step-result"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <DiagnosticResultCard result={result} onBook={bookForDiagnostic} onReset={reset} />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation buttons */}
          {step < 3 && (
            <div className="flex justify-between mt-8">
              <Button
                variant="ghost"
                onClick={step === 0 ? undefined : prev}
                disabled={step === 0 || loading}
                className={step === 0 ? "opacity-0 pointer-events-none" : ""}
              >
                <ArrowLeft className="h-4 w-4" />
                Retour
              </Button>

              {step < 2 ? (
                <Button
                  onClick={next}
                  disabled={!canNext}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground"
                >
                  Continuer
                  <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button
                  onClick={analyze}
                  disabled={loading}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Stethoscope className="h-4 w-4" />
                  )}
                  {loading ? "Analyse en cours..." : "Lancer le diagnostic IA"}
                </Button>
              )}
            </div>
          )}
        </motion.div>

        {/* Disclaimer */}
        <p className="text-xs text-muted-foreground text-center mt-6 max-w-xl mx-auto">
          🔬 Ce diagnostic préliminaire est fourni à titre indicatif et ne remplace
          pas l&apos;expertise d&apos;un mécanicien. Un diagnostic électronique complet
          sera effectué lors de votre visite.
        </p>
      </div>
    </section>
  )
}

function DiagnosticResultCard({
  result,
  onBook,
  onReset,
}: {
  result: DiagnosticResult
  onBook: () => void
  onReset: () => void
}) {
  const cfg = SEVERITY_CONFIG[result.severity] ?? SEVERITY_CONFIG.medium
  const Icon = cfg.icon

  return (
    <div className="text-center">
      <div className={cn("mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border-2", cfg.color)}>
        <Icon className="h-8 w-8" />
      </div>

      <Badge className={cn("mb-3 border", cfg.color)} variant="outline">
        Gravité : {cfg.label}
      </Badge>

      <h3 className="text-2xl font-bold mb-2">{result.problem}</h3>

      <p className="text-muted-foreground leading-relaxed mb-6 max-w-xl mx-auto">
        {result.explanation}
      </p>

      {/* Price range */}
      <div className="rounded-xl bg-card border border-border p-5 mb-4">
        <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground uppercase tracking-wide mb-1">
          <Euro className="h-3.5 w-3.5" />
          Fourchette de prix estimée
        </div>
        <div className="text-2xl font-bold text-primary">
          {result.priceRange.min}€ – {result.priceRange.max}€
        </div>
        <div className="text-xs text-muted-foreground mt-1">
          TTC · Estimation indicative
        </div>
      </div>

      {/* Recommended service */}
      {result.recommendedService && (
        <div className="rounded-xl bg-primary/10 border border-primary/30 p-5 mb-4">
          <div className="flex items-center justify-center gap-2 text-xs text-primary uppercase tracking-wide mb-2">
            <Wrench className="h-3.5 w-3.5" />
            Prestation recommandée
          </div>
          <div className="font-bold text-foreground">
            {result.recommendedService.title}
          </div>
          <div className="text-sm text-muted-foreground mt-1">
            {result.recommendedService.price} · {result.recommendedService.duration} min
          </div>
        </div>
      )}

      {/* Recommendations */}
      {result.recommendations.length > 0 && (
        <div className="rounded-xl bg-card border border-border p-5 mb-6 text-left">
          <div className="flex items-center gap-2 text-xs text-muted-foreground uppercase tracking-wide mb-3">
            <Lightbulb className="h-3.5 w-3.5" />
            Recommandations
          </div>
          <ul className="space-y-2">
            {result.recommendations.map((r, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <span className="text-foreground">{r}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Urgency */}
      <div className="rounded-lg bg-muted/40 border border-border p-3 text-sm text-foreground mb-6 flex items-start gap-2 text-left">
        <AlertTriangle className="h-4 w-4 text-primary shrink-0 mt-0.5" />
        <span>{result.urgency}</span>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Button variant="outline" onClick={onReset}>
          Nouveau diagnostic
        </Button>
        <Button
          onClick={onBook}
          className="bg-primary hover:bg-primary/90 text-primary-foreground"
        >
          <Calendar className="h-4 w-4" />
          Prendre rendez-vous
        </Button>
      </div>
    </div>
  )
}
