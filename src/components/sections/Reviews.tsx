"use client"

import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Star,
  Quote,
  Loader2,
  Plus,
  X,
  Car,
  MessageSquare,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { useScrollReveal } from "@/hooks/use-scroll-reveal"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { GARAGE } from "@/lib/garage"

interface Review {
  id: string
  authorName: string
  rating: number
  comment: string
  vehicleModel: string | null
  serviceSlug: string | null
  createdAt: string
}

interface Stats {
  total: number
  average: number
  distribution: { star: number; count: number }[]
}

const SERVICE_LABELS: Record<string, string> = {
  "mecanique-generale": "Mécanique générale",
  "vehicules-hybrides": "Véhicules hybrides",
  "vehicules-electriques": "Véhicules électriques",
  "diagnostic-electronique": "Diagnostic électronique",
  freinage: "Freinage",
  "vidange-entretien": "Vidange & entretien",
  pneumatiques: "Pneumatiques",
  "carte-grise": "Carte grise",
}

function initials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()
}

function timeAgo(iso: string): string {
  const d = new Date(iso)
  const diff = Date.now() - d.getTime()
  const days = Math.floor(diff / 86400000)
  if (days < 1) return "Aujourd'hui"
  if (days < 2) return "Hier"
  if (days < 7) return `Il y a ${days} jours`
  if (days < 30) return `Il y a ${Math.floor(days / 7)} semaines`
  if (days < 365) return `Il y a ${Math.floor(days / 30)} mois`
  return `Il y a ${Math.floor(days / 365)} ans`
}

function Stars({ rating, className }: { rating: number; className?: string }) {
  return (
    <div className={cn("flex gap-0.5", className)}>
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          className={cn(
            "h-4 w-4",
            s <= rating
              ? "fill-primary text-primary"
              : "fill-muted text-muted-foreground/30"
          )}
        />
      ))}
    </div>
  )
}

const COLORS = [
  "from-orange-500 to-red-600",
  "from-amber-500 to-orange-600",
  "from-rose-500 to-orange-600",
  "from-yellow-500 to-orange-600",
  "from-red-500 to-orange-700",
]

export function Reviews() {
  const { ref, visible } = useScrollReveal()
  const [reviews, setReviews] = useState<Review[]>([])
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const [form, setForm] = useState({
    authorName: "",
    rating: 5,
    comment: "",
    vehicleModel: "",
  })
  const [hoverRating, setHoverRating] = useState(0)

  const load = () => {
    setLoading(true)
    fetch("/api/reviews")
      .then((r) => r.json())
      .then((data) => {
        setReviews(data.reviews ?? [])
        setStats(data.stats ?? null)
      })
      .catch(() => toast.error("Impossible de charger les avis"))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (form.authorName.trim().length < 2)
      return toast.error("Veuillez indiquer votre nom")
    if (form.comment.trim().length < 10)
      return toast.error("Votre commentaire est trop court (10 caractères min)")

    setSubmitting(true)
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName: form.authorName.trim(),
          rating: form.rating,
          comment: form.comment.trim(),
          vehicleModel: form.vehicleModel.trim() || undefined,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Erreur")
      toast.success("Merci pour votre avis !")
      setOpen(false)
      setForm({ authorName: "", rating: 5, comment: "", vehicleModel: "" })
      load()
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Erreur lors de l'envoi"
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section
      id="avis"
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
            <Star className="h-3.5 w-3.5 text-primary fill-primary" />
            <span className="text-xs font-semibold text-primary uppercase tracking-wider">
              Avis clients
            </span>
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={visible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight"
          >
            Ils nous font <span className="text-gradient-orange">confiance</span>
          </motion.h2>
        </div>

        {/* Stats bar */}
        {stats && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={visible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="glass-card rounded-2xl p-6 sm:p-8 mb-10 max-w-4xl mx-auto"
          >
            <div className="grid sm:grid-cols-[auto_1fr_auto] gap-6 sm:gap-10 items-center">
              {/* Score */}
              <div className="text-center sm:text-left">
                <div className="text-5xl font-bold text-gradient-orange leading-none">
                  {stats.average.toFixed(1)}
                </div>
                <Stars rating={Math.round(stats.average)} className="mt-2 justify-center sm:justify-start" />
                <div className="text-xs text-muted-foreground mt-1">
                  {stats.total} avis
                </div>
              </div>

              {/* Distribution */}
              <div className="space-y-1.5">
                {stats.distribution.map((d) => (
                  <div key={d.star} className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground w-3">
                      {d.star}
                    </span>
                    <Star className="h-3 w-3 fill-primary text-primary" />
                    <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full transition-all"
                        style={{
                          width: `${
                            stats.total > 0
                              ? (d.count / stats.total) * 100
                              : 0
                          }%`,
                        }}
                      />
                    </div>
                    <span className="text-xs text-muted-foreground w-6 text-right">
                      {d.count}
                    </span>
                  </div>
                ))}
              </div>

              {/* CTA */}
              <Button
                onClick={() => setOpen(true)}
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                <Plus className="h-4 w-4" />
                Laisser un avis
              </Button>
            </div>
          </motion.div>
        )}

        {/* Reviews grid */}
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 max-w-6xl mx-auto">
            {reviews.map((review, i) => (
              <motion.article
                key={review.id}
                initial={{ opacity: 0, y: 30 }}
                animate={visible ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: 0.1 + i * 0.06 }}
                className="relative rounded-2xl bg-card border border-border p-5 hover:border-primary/30 transition-colors"
              >
                <Quote className="absolute top-4 right-4 h-8 w-8 text-primary/15" />
                <div className="flex items-center gap-3 mb-3">
                  <div
                    className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-white text-sm font-bold shadow-lg",
                      COLORS[i % COLORS.length]
                    )}
                  >
                    {initials(review.authorName)}
                  </div>
                  <div className="min-w-0">
                    <div className="font-semibold text-foreground truncate">
                      {review.authorName}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {timeAgo(review.createdAt)}
                    </div>
                  </div>
                </div>

                <Stars rating={review.rating} className="mb-3" />

                <p className="text-sm text-muted-foreground leading-relaxed mb-3">
                  &ldquo;{review.comment}&rdquo;
                </p>

                <div className="flex flex-wrap gap-2 pt-3 border-t border-border/60">
                  {review.serviceSlug && (
                    <span className="inline-flex items-center gap-1 text-xs text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                      {SERVICE_LABELS[review.serviceSlug] ?? review.serviceSlug}
                    </span>
                  )}
                  {review.vehicleModel && (
                    <span className="inline-flex items-center gap-1 text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                      <Car className="h-3 w-3" />
                      {review.vehicleModel}
                    </span>
                  )}
                </div>
              </motion.article>
            ))}
          </div>
        )}

        {!loading && reviews.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <MessageSquare className="h-10 w-10 mx-auto mb-3 opacity-40" />
            Soyez le premier à laisser un avis !
          </div>
        )}
      </div>

      {/* Add review dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-primary fill-primary" />
              Partagez votre expérience
            </DialogTitle>
            <DialogDescription>
              Votre avis nous aide à améliorer notre service et guide les autres
              automobilistes.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={submit} className="space-y-4">
            <div>
              <Label htmlFor="r-name" className="text-sm font-medium">
                Votre nom *
              </Label>
              <Input
                id="r-name"
                value={form.authorName}
                onChange={(e) =>
                  setForm((f) => ({ ...f, authorName: e.target.value }))
                }
                placeholder="Jean Dupont"
                className="mt-1.5"
              />
            </div>

            <div>
              <Label className="text-sm font-medium">Votre note *</Label>
              <div className="flex gap-1 mt-2">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, rating: s }))}
                    onMouseEnter={() => setHoverRating(s)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="p-1"
                    aria-label={`${s} étoile${s > 1 ? "s" : ""}`}
                  >
                    <Star
                      className={cn(
                        "h-7 w-7 transition-all",
                        s <= (hoverRating || form.rating)
                          ? "fill-primary text-primary scale-110"
                          : "fill-muted text-muted-foreground/40 hover:text-muted-foreground"
                      )}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <Label htmlFor="r-vehicle" className="text-sm font-medium">
                Véhicule (optionnel)
              </Label>
              <Input
                id="r-vehicle"
                value={form.vehicleModel}
                onChange={(e) =>
                  setForm((f) => ({ ...f, vehicleModel: e.target.value }))
                }
                placeholder="Renault Clio 5"
                className="mt-1.5"
              />
            </div>

            <div>
              <Label htmlFor="r-comment" className="text-sm font-medium">
                Votre commentaire *
              </Label>
              <Textarea
                id="r-comment"
                value={form.comment}
                onChange={(e) =>
                  setForm((f) => ({ ...f, comment: e.target.value }))
                }
                placeholder="Décrivez votre expérience chez Mécanique Auto..."
                rows={4}
                className="resize-none mt-1.5"
                maxLength={1000}
              />
              <div className="text-xs text-muted-foreground text-right mt-1">
                {form.comment.length}/1000
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                <X className="h-4 w-4" />
                Annuler
              </Button>
              <Button
                type="submit"
                disabled={submitting}
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <MessageSquare className="h-4 w-4" />
                )}
                Publier
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  )
}
