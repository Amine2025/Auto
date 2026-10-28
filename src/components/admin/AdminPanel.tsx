"use client"

import { useEffect, useState, useCallback } from "react"
import { signOut, useSession } from "next-auth/react"
import {
  Calendar,
  Star,
  Trash2,
  Check,
  X,
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
  LogOut,
  Mail,
  Phone,
  Car,
  RefreshCw,
  MessageSquare,
  FileDown,
  CreditCard,
  BarChart3,
  Eye,
  Users,
  TrendingUp,
  Database,
  Search,
  Zap,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

interface Appointment {
  id: string
  customerName: string
  customerEmail: string
  customerPhone: string
  vehicleModel: string | null
  vehiclePlate: string | null
  notes: string | null
  date: string
  status: string
  service: { title: string; price: string; duration: number }
}

interface Review {
  id: string
  authorName: string
  rating: number
  comment: string
  vehicleModel: string | null
  serviceSlug: string | null
  approved: boolean
  createdAt: string
}

const STATUS_CONFIG: Record<
  string,
  { label: string; color: string; icon: typeof Clock }
> = {
  pending: { label: "En attente", color: "bg-yellow-500/15 text-yellow-500 border-yellow-500/30", icon: Clock },
  confirmed: { label: "Confirmé", color: "bg-blue-500/15 text-blue-400 border-blue-500/30", icon: CheckCircle2 },
  completed: { label: "Terminé", color: "bg-green-500/15 text-green-500 border-green-500/30", icon: CheckCircle2 },
  cancelled: { label: "Annulé", color: "bg-red-500/15 text-red-500 border-red-500/30", icon: XCircle },
}

function formatDateFr(iso: string): string {
  const d = new Date(iso)
  return d.toLocaleDateString("fr-FR", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export function AdminPanel({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
}) {
  const { data: session } = useSession()
  const [tab, setTab] = useState("appointments")
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(false)
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [stats, setStats] = useState<{
    totalViews: number
    uniqueVisitors: number
    topPaths: { path: string; views: number }[]
    dailyViews: { date: string; count: number }[]
    period: { days: number; since: string }
  } | null>(null)
  const [loadingStats, setLoadingStats] = useState(false)
  const [sivStatus, setSivStatus] = useState<{
    configured: boolean
    mode: "live" | "demo"
    provider: string | null
    providerName: string | null
    hasApiKey: boolean
    apiKeyPreview: string | null
    availableProviders: Record<string, {
      name: string
      url: string
      docs: string
      cost: string
      features: string[]
    }>
    lastCheck: string
  } | null>(null)
  const [sivTestPlate, setSivTestPlate] = useState("")
  const [sivTestResult, setSivTestResult] = useState<{
    success: boolean
    mode: string
    provider: string
    duration: number
    vehicle: Record<string, unknown> | null
    error?: string
    warning?: string
  } | null>(null)
  const [testingSiv, setTestingSiv] = useState(false)

  const loadAll = useCallback(async () => {
    setLoading(true)
    try {
      const [apptRes, revRes] = await Promise.all([
        fetch(
          `/api/admin/appointments${
            statusFilter !== "all" ? `?status=${statusFilter}` : ""
          }`
        ),
        fetch("/api/admin/reviews"),
      ])
      const apptData = await apptRes.json()
      const revData = await revRes.json()
      setAppointments(apptData.appointments ?? [])
      setReviews(revData.reviews ?? [])
    } catch {
      toast.error("Erreur lors du chargement")
    } finally {
      setLoading(false)
    }
  }, [statusFilter])

  useEffect(() => {
    if (open) loadAll()
  }, [open, loadAll])

  const updateStatus = async (id: string, status: string) => {
    try {
      const res = await fetch("/api/admin/appointments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      })
      if (!res.ok) throw new Error("Erreur")
      setAppointments((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status } : a))
      )
      toast.success(`RDV ${STATUS_CONFIG[status]?.label ?? status}`)
    } catch {
      toast.error("Erreur lors de la mise à jour")
    }
  }

  const deleteAppointment = async (id: string) => {
    if (!confirm("Supprimer ce rendez-vous ?")) return
    try {
      const res = await fetch(`/api/admin/appointments?id=${id}`, {
        method: "DELETE",
      })
      if (!res.ok) throw new Error("Erreur")
      setAppointments((prev) => prev.filter((a) => a.id !== id))
      toast.success("Rendez-vous supprimé")
    } catch {
      toast.error("Erreur lors de la suppression")
    }
  }

  // ─── SMS reminder ───
  const sendSmsReminder = async (appointmentId: string) => {
    try {
      const res = await fetch("/api/sms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ appointmentId }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Erreur")
      toast.success(
        data.mode === "mock"
          ? "SMS envoyé (mode démo)"
          : "SMS envoyé au client !"
      )
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erreur SMS")
    }
  }

  // ─── Download devis PDF ───
  const downloadDevis = (appointmentId: string) => {
    window.open(`/api/pdf/devis?appointmentId=${appointmentId}`, "_blank")
  }

  // ─── Load analytics stats ───
  const loadStats = useCallback(async () => {
    setLoadingStats(true)
    try {
      const res = await fetch("/api/analytics/stats?days=30")
      if (res.ok) {
        const data = await res.json()
        setStats(data)
      }
    } catch {
      toast.error("Erreur lors du chargement des stats")
    } finally {
      setLoadingStats(false)
    }
  }, [])

  // Auto-load stats when stats tab is opened
  useEffect(() => {
    if (tab === "stats" && !stats) loadStats()
  }, [tab, stats, loadStats])

  // ─── SIV status ───
  const loadSivStatus = useCallback(async () => {
    try {
      const res = await fetch("/api/siv/status")
      if (res.ok) {
        const data = await res.json()
        setSivStatus(data)
      }
    } catch {
      toast.error("Erreur lors du chargement du statut SIV")
    }
  }, [])

  // ─── SIV test ───
  const testSiv = async () => {
    if (!sivTestPlate.trim()) {
      toast.error("Saisissez une plaque")
      return
    }
    setTestingSiv(true)
    setSivTestResult(null)
    try {
      const res = await fetch("/api/siv/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plate: sivTestPlate.trim() }),
      })
      const data = await res.json()
      setSivTestResult(data)
      if (data.success) {
        toast.success(`Test SIV réussi (${data.duration}ms)`)
      } else if (data.mode === "demo") {
        toast.info("Mode démo — configurez le SIV")
      } else {
        toast.error(data.error || "Échec du test SIV")
      }
    } catch {
      toast.error("Erreur lors du test SIV")
    } finally {
      setTestingSiv(false)
    }
  }

  // Auto-load SIV status when siv tab is opened
  useEffect(() => {
    if (tab === "siv") loadSivStatus()
  }, [tab, loadSivStatus])

  const toggleReview = async (id: string, approved: boolean) => {
    try {
      const res = await fetch("/api/admin/reviews", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, approved }),
      })
      if (!res.ok) throw new Error("Erreur")
      setReviews((prev) =>
        prev.map((r) => (r.id === id ? { ...r, approved } : r))
      )
      toast.success(approved ? "Avis approuvé" : "Avis masqué")
    } catch {
      toast.error("Erreur")
    }
  }

  const deleteReview = async (id: string) => {
    if (!confirm("Supprimer cet avis ?")) return
    try {
      const res = await fetch(`/api/admin/reviews?id=${id}`, {
        method: "DELETE",
      })
      if (!res.ok) throw new Error("Erreur")
      setReviews((prev) => prev.filter((r) => r.id !== id))
      toast.success("Avis supprimé")
    } catch {
      toast.error("Erreur")
    }
  }

  const handleLogout = async () => {
    await signOut({ redirect: false })
    onOpenChange(false)
    toast.success("Déconnecté")
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-2xl p-0 flex flex-col">
        <SheetHeader className="px-5 py-4 border-b border-border bg-gradient-to-r from-primary/10 to-transparent">
          <div className="flex items-center justify-between">
            <div>
              <SheetTitle className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15">
                  <Star className="h-4 w-4 text-primary fill-primary" />
                </span>
                Panneau d&apos;administration
              </SheetTitle>
              <SheetDescription className="mt-1">
                {session?.user?.email}
              </SheetDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="gap-1.5"
            >
              <LogOut className="h-3.5 w-3.5" />
              Déconnexion
            </Button>
          </div>
        </SheetHeader>

        <Tabs
          value={tab}
          onValueChange={setTab}
          className="flex-1 flex flex-col overflow-hidden"
        >
          <div className="px-5 pt-3 border-b border-border">
            <TabsList className="grid grid-cols-4 w-full">
              <TabsTrigger value="appointments" className="gap-1.5">
                <Calendar className="h-3.5 w-3.5" />
                RDV
                <Badge variant="secondary" className="ml-1 text-[10px]">
                  {appointments.length}
                </Badge>
              </TabsTrigger>
              <TabsTrigger value="reviews" className="gap-1.5">
                <Star className="h-3.5 w-3.5" />
                Avis
                <Badge variant="secondary" className="ml-1 text-[10px]">
                  {reviews.length}
                </Badge>
              </TabsTrigger>
              <TabsTrigger value="stats" className="gap-1.5">
                <BarChart3 className="h-3.5 w-3.5" />
                Stats
              </TabsTrigger>
              <TabsTrigger value="siv" className="gap-1.5">
                <Database className="h-3.5 w-3.5" />
                SIV
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="flex justify-center py-16">
                <Loader2 className="h-7 w-7 animate-spin text-primary" />
              </div>
            ) : (
              <>
                <TabsContent value="appointments" className="m-0 p-4 space-y-3">
                  {/* Status filter */}
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {["all", "pending", "confirmed", "completed", "cancelled"].map(
                      (s) => (
                        <button
                          key={s}
                          onClick={() => setStatusFilter(s)}
                          className={cn(
                            "text-xs px-3 py-1.5 rounded-full border transition-colors",
                            statusFilter === s
                              ? "bg-primary text-primary-foreground border-primary"
                              : "bg-muted/40 border-border hover:bg-accent"
                          )}
                        >
                          {s === "all" ? "Tous" : STATUS_CONFIG[s]?.label ?? s}
                        </button>
                      )
                    )}
                    <button
                      onClick={loadAll}
                      className="ml-auto text-xs px-2 py-1.5 rounded-full hover:bg-accent flex items-center gap-1"
                    >
                      <RefreshCw className="h-3 w-3" />
                    </button>
                  </div>

                  {appointments.length === 0 ? (
                    <p className="text-center text-sm text-muted-foreground py-12">
                      Aucun rendez-vous.
                    </p>
                  ) : (
                    appointments.map((a) => {
                      const cfg = STATUS_CONFIG[a.status] ?? STATUS_CONFIG.pending
                      return (
                        <div
                          key={a.id}
                          className="rounded-xl border border-border bg-card p-3.5"
                        >
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <div className="min-w-0">
                              <div className="font-semibold text-sm text-foreground truncate">
                                {a.customerName}
                              </div>
                              <div className="text-xs text-primary font-medium">
                                {a.service.title} · {a.service.price}
                              </div>
                            </div>
                            <Badge
                              className={cn(
                                "text-[10px] px-2 py-0.5 border",
                                cfg.color
                              )}
                            >
                              <cfg.icon className="h-3 w-3 mr-1" />
                              {cfg.label}
                            </Badge>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-muted-foreground mb-2">
                            <span className="flex items-center gap-1.5">
                              <Calendar className="h-3 w-3 text-primary/70" />
                              {formatDateFr(a.date)}
                            </span>
                            {a.vehicleModel && (
                              <span className="flex items-center gap-1.5">
                                <Car className="h-3 w-3 text-primary/70" />
                                {a.vehicleModel}
                                {a.vehiclePlate && ` (${a.vehiclePlate})`}
                              </span>
                            )}
                            <span className="flex items-center gap-1.5">
                              <Phone className="h-3 w-3 text-primary/70" />
                              {a.customerPhone}
                            </span>
                            <span className="flex items-center gap-1.5 truncate">
                              <Mail className="h-3 w-3 text-primary/70" />
                              {a.customerEmail}
                            </span>
                          </div>

                          {a.notes && (
                            <p className="text-xs text-muted-foreground italic bg-muted/30 rounded p-2 mb-2">
                              &ldquo;{a.notes}&rdquo;
                            </p>
                          )}

                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {a.status !== "confirmed" && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 text-xs"
                                onClick={() => updateStatus(a.id, "confirmed")}
                              >
                                <Check className="h-3 w-3" />
                                Confirmer
                              </Button>
                            )}
                            {a.status !== "completed" && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 text-xs"
                                onClick={() => updateStatus(a.id, "completed")}
                              >
                                <CheckCircle2 className="h-3 w-3" />
                                Terminer
                              </Button>
                            )}
                            {a.status !== "cancelled" && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 text-xs"
                                onClick={() => updateStatus(a.id, "cancelled")}
                              >
                                <XCircle className="h-3 w-3" />
                                Annuler
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs"
                              onClick={() => sendSmsReminder(a.id)}
                            >
                              <MessageSquare className="h-3 w-3" />
                              SMS
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 text-xs"
                              onClick={() => downloadDevis(a.id)}
                            >
                              <FileDown className="h-3 w-3" />
                              Devis PDF
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-7 text-xs text-destructive hover:text-destructive ml-auto"
                              onClick={() => deleteAppointment(a.id)}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      )
                    })
                  )}
                </TabsContent>

                <TabsContent value="reviews" className="m-0 p-4 space-y-3">
                  <button
                    onClick={loadAll}
                    className="text-xs px-2 py-1.5 rounded-full hover:bg-accent flex items-center gap-1 mb-2"
                  >
                    <RefreshCw className="h-3 w-3" />
                    Actualiser
                  </button>

                  {reviews.length === 0 ? (
                    <p className="text-center text-sm text-muted-foreground py-12">
                      Aucun avis.
                    </p>
                  ) : (
                    reviews.map((r) => (
                      <div
                        key={r.id}
                        className={cn(
                          "rounded-xl border bg-card p-3.5",
                          r.approved ? "border-border" : "border-muted opacity-70"
                        )}
                      >
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="min-w-0">
                            <div className="font-semibold text-sm text-foreground truncate">
                              {r.authorName}
                            </div>
                            <div className="flex items-center gap-0.5 mt-0.5">
                              {[1, 2, 3, 4, 5].map((s) => (
                                <Star
                                  key={s}
                                  className={cn(
                                    "h-3 w-3",
                                    s <= r.rating
                                      ? "fill-primary text-primary"
                                      : "fill-muted text-muted-foreground/40"
                                  )}
                                />
                              ))}
                            </div>
                          </div>
                          <Badge
                            className={cn(
                              "text-[10px] px-2 py-0.5 border",
                              r.approved
                                ? "bg-green-500/15 text-green-500 border-green-500/30"
                                : "bg-muted text-muted-foreground border-border"
                            )}
                          >
                            {r.approved ? "Publié" : "Masqué"}
                          </Badge>
                        </div>

                        <p className="text-xs text-muted-foreground italic bg-muted/30 rounded p-2 mb-2">
                          &ldquo;{r.comment}&rdquo;
                        </p>

                        <div className="flex flex-wrap gap-1.5">
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-xs"
                            onClick={() => toggleReview(r.id, !r.approved)}
                          >
                            {r.approved ? (
                              <>
                                <X className="h-3 w-3" />
                                Masquer
                              </>
                            ) : (
                              <>
                                <Check className="h-3 w-3" />
                                Approuver
                              </>
                            )}
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-7 text-xs text-destructive hover:text-destructive ml-auto"
                            onClick={() => deleteReview(r.id)}
                          >
                            <Trash2 className="h-3 w-3" />
                            Supprimer
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </TabsContent>
              </>
            )}
            {/* Stats tab */}
            {tab === "stats" && (
              <TabsContent value="stats" className="m-0 p-4 space-y-4">
                {loadingStats ? (
                  <div className="flex justify-center py-12">
                    <Loader2 className="h-7 w-7 animate-spin text-primary" />
                  </div>
                ) : stats ? (
                  <>
                    {/* KPIs */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-xl border border-border bg-card p-4">
                        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                          <Eye className="h-3.5 w-3.5" />
                          Pages vues (30j)
                        </div>
                        <div className="text-2xl font-bold text-foreground">
                          {stats.totalViews}
                        </div>
                      </div>
                      <div className="rounded-xl border border-border bg-card p-4">
                        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                          <Users className="h-3.5 w-3.5" />
                          Visiteurs uniques
                        </div>
                        <div className="text-2xl font-bold text-foreground">
                          {stats.uniqueVisitors}
                        </div>
                      </div>
                    </div>

                    {/* Daily views mini-chart */}
                    <div className="rounded-xl border border-border bg-card p-4">
                      <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground mb-3 uppercase">
                        <TrendingUp className="h-3.5 w-3.5" />
                        Vues par jour (30j)
                      </div>
                      <div className="flex items-end gap-0.5 h-20">
                        {stats.dailyViews.map((d) => {
                          const max = Math.max(...stats.dailyViews.map((x) => x.count), 1)
                          const h = (d.count / max) * 100
                          return (
                            <div
                              key={d.date}
                              className="flex-1 bg-primary/60 hover:bg-primary rounded-t transition-colors"
                              style={{ height: `${Math.max(h, 4)}%` }}
                              title={`${d.date}: ${d.count}`}
                            />
                          )
                        })}
                      </div>
                    </div>

                    {/* Top pages */}
                    <div className="rounded-xl border border-border bg-card p-4">
                      <div className="text-xs font-semibold text-muted-foreground mb-3 uppercase">
                        Pages les plus visitées
                      </div>
                      <div className="space-y-2">
                        {stats.topPaths.slice(0, 8).map((p, i) => (
                          <div
                            key={p.path}
                            className="flex items-center justify-between text-xs"
                          >
                            <span className="text-foreground truncate">
                              <span className="text-muted-foreground mr-2">
                                {i + 1}.
                              </span>
                              {p.path}
                            </span>
                            <Badge variant="secondary" className="text-[10px]">
                              {p.views}
                            </Badge>
                          </div>
                        ))}
                        {stats.topPaths.length === 0 && (
                          <p className="text-xs text-muted-foreground text-center py-4">
                            Pas encore de données
                          </p>
                        )}
                      </div>
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setStats(null)
                        loadStats()
                      }}
                      className="w-full"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Actualiser
                    </Button>
                  </>
                ) : (
                  <p className="text-center text-sm text-muted-foreground py-12">
                    Aucune donnée disponible
                  </p>
                )}
              </TabsContent>
            )}
            {/* SIV tab */}
            {tab === "siv" && (
              <TabsContent value="siv" className="m-0 p-4 space-y-4">
                {/* Status card */}
                <div className="rounded-xl border border-border bg-card p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Database className="h-4 w-4 text-primary" />
                    <h3 className="text-sm font-semibold uppercase tracking-wide text-foreground">
                      Statut SIV
                    </h3>
                    {sivStatus?.configured ? (
                      <Badge className="ml-auto bg-green-500/15 text-green-500 border border-green-500/30" variant="outline">
                        <Check className="h-3 w-3 mr-1" />
                        Activé
                      </Badge>
                    ) : (
                      <Badge className="ml-auto bg-yellow-500/15 text-yellow-500 border border-yellow-500/30" variant="outline">
                        Mode démo
                      </Badge>
                    )}
                  </div>
                  {sivStatus ? (
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Provider :</span>
                        <span className="text-foreground font-medium">
                          {sivStatus.providerName ?? "Aucun (démo)"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Clé API :</span>
                        <span className="text-foreground font-mono">
                          {sivStatus.apiKeyPreview ?? "Non configurée"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Mode :</span>
                        <span className="text-foreground font-medium uppercase">
                          {sivStatus.mode}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex justify-center py-4">
                      <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                    </div>
                  )}
                </div>

                {/* Test connection */}
                <div className="rounded-xl border border-border bg-card p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Search className="h-4 w-4 text-primary" />
                    <h3 className="text-sm font-semibold uppercase tracking-wide text-foreground">
                      Tester la connexion
                    </h3>
                  </div>
                  <div className="flex gap-2">
                    <Input
                      value={sivTestPlate}
                      onChange={(e) => setSivTestPlate(e.target.value.toUpperCase())}
                      placeholder="AB-123-CD"
                      className="flex-1 uppercase"
                      onKeyDown={(e) => e.key === "Enter" && testSiv()}
                    />
                    <Button
                      onClick={testSiv}
                      disabled={testingSiv || !sivTestPlate.trim()}
                      size="sm"
                      className="bg-primary hover:bg-primary/90 text-primary-foreground"
                    >
                      {testingSiv ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Zap className="h-4 w-4" />
                      )}
                      Tester
                    </Button>
                  </div>

                  {/* Test result */}
                  {sivTestResult && (
                    <div className="mt-3 rounded-lg border border-border bg-background/60 p-3 text-xs">
                      {sivTestResult.success ? (
                        <>
                          <div className="flex items-center gap-2 mb-2">
                            <CheckCircle2 className="h-4 w-4 text-green-500" />
                            <span className="font-semibold text-foreground">
                              Succès ({sivTestResult.duration}ms)
                            </span>
                            <Badge variant="outline" className="ml-auto text-[10px]">
                              {sivTestResult.mode === "demo" ? "Démo" : "Live"}
                            </Badge>
                          </div>
                          {sivTestResult.vehicle && (
                            <div className="grid grid-cols-2 gap-1.5 text-muted-foreground">
                              <span>Marque :</span>
                              <span className="text-foreground font-medium">
                                {String(sivTestResult.vehicle.brand ?? "—")}
                              </span>
                              <span>Modèle :</span>
                              <span className="text-foreground font-medium">
                                {String(sivTestResult.vehicle.model ?? "—")}
                              </span>
                              <span>Année :</span>
                              <span className="text-foreground font-medium">
                                {String(sivTestResult.vehicle.year ?? "—")}
                              </span>
                              <span>VIN :</span>
                              <span className="text-foreground font-mono text-[10px]">
                                {String(sivTestResult.vehicle.vin ?? "—")}
                              </span>
                              <span>Crit&apos;Air :</span>
                              <span className="text-foreground font-medium">
                                {String(sivTestResult.vehicle.critair ?? "—")}
                              </span>
                              <span>1ère immat. :</span>
                              <span className="text-foreground font-medium">
                                {String(sivTestResult.vehicle.firstRegistration ?? "—")}
                              </span>
                            </div>
                          )}
                          {sivTestResult.warning && (
                            <p className="text-yellow-500 mt-2">
                              ⚠️ {sivTestResult.warning}
                            </p>
                          )}
                        </>
                      ) : (
                        <div className="flex items-center gap-2">
                          <XCircle className="h-4 w-4 text-destructive" />
                          <span className="text-foreground">
                            {sivTestResult.error ?? "Échec"}
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Available providers */}
                {sivStatus?.availableProviders && (
                  <div className="rounded-xl border border-border bg-card p-4">
                    <h3 className="text-sm font-semibold uppercase tracking-wide text-foreground mb-3">
                      Providers SIV disponibles
                    </h3>
                    <div className="space-y-2">
                      {Object.entries(sivStatus.availableProviders).map(
                        ([key, p]) => (
                          <div
                            key={key}
                            className={`rounded-lg border p-2.5 ${
                              sivStatus.provider === key
                                ? "border-primary bg-primary/5"
                                : "border-border"
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium text-foreground">
                                {p.name}
                              </span>
                              {sivStatus.provider === key && (
                                <Badge className="text-[9px] bg-primary text-primary-foreground" variant="outline">
                                  Actif
                                </Badge>
                              )}
                            </div>
                            <div className="text-xs text-muted-foreground mt-1">
                              {p.cost}
                            </div>
                            <div className="flex flex-wrap gap-1 mt-1.5">
                              {p.features.map((f) => (
                                <span
                                  key={f}
                                  className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground"
                                >
                                  {f}
                                </span>
                              ))}
                            </div>
                            <a
                              href={p.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-primary hover:underline mt-1.5 inline-block"
                            >
                              → {p.url}
                            </a>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                )}

                {/* Setup instructions */}
                <div className="rounded-xl border border-border bg-muted/30 p-4 text-xs">
                  <h3 className="text-sm font-semibold uppercase tracking-wide text-foreground mb-2">
                    📖 Configuration
                  </h3>
                  <p className="text-muted-foreground mb-2">
                    Pour activer le SIV en production, ajoutez dans{" "}
                    <code className="px-1 py-0.5 rounded bg-muted text-foreground">
                      .env
                    </code>{" "}
                    :
                  </p>
                  <pre className="bg-background border border-border rounded p-2 text-[10px] overflow-x-auto">
{`VEHICLE_API_PROVIDER=apiplaqueimmatriculation
VEHICLE_API_KEY=votre_cle_api`}
                  </pre>
                  <p className="text-muted-foreground mt-2">
                    Sans clé, le mode démo fonctionne automatiquement.
                  </p>
                </div>
              </TabsContent>
            )}
          </div>
        </Tabs>
      </SheetContent>
    </Sheet>
  )
}
