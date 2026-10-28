"use client"

import { useEffect, useState, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { fr } from "date-fns/locale"
import {
  Calendar as CalendarIcon,
  Clock,
  Loader2,
  CheckCircle2,
  Car,
  User,
  Mail,
  Phone,
  Sticker,
  CalendarCheck,
  ArrowRight,
  Sparkles,
  Search,
  FileDown,
  CreditCard,
} from "lucide-react"
import { Calendar } from "@/components/ui/calendar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useScrollReveal } from "@/hooks/use-scroll-reveal"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { GARAGE } from "@/lib/garage"

interface Service {
  id: string
  slug: string
  title: string
  price: string
  duration: number
  image: string
}

interface AppointmentResult {
  id: string
  customerName: string
  date: string
  service: { title: string; price: string; duration: number }
}

function formatDateFr(d: Date): string {
  return d.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  })
}

function toDateString(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, "0")
  const day = String(d.getDate()).padStart(2, "0")
  return `${y}-${m}-${day}`
}

export function Booking() {
  const { ref, visible } = useScrollReveal()
  const [services, setServices] = useState<Service[]>([])
  const [loadingServices, setLoadingServices] = useState(true)

  const [serviceId, setServiceId] = useState<string>("")
  const [date, setDate] = useState<Date | undefined>(undefined)
  const [time, setTime] = useState<string>("")

  const [slots, setSlots] = useState<string[]>([])
  const [slotsClosed, setSlotsClosed] = useState(false)
  const [slotsReason, setSlotsReason] = useState<string>("")
  const [loadingSlots, setLoadingSlots] = useState(false)

  const [form, setForm] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    vehicleModel: "",
    vehiclePlate: "",
    notes: "",
  })

  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState<AppointmentResult | null>(null)

  // Vehicle lookup state
  const [vehicleInfo, setVehicleInfo] = useState<{
    brand: string
    model: string
    year: number | null
    fuelType: string | null
    power: string | null
    source: "live" | "demo"
  } | null>(null)
  const [lookingUpVehicle, setLookingUpVehicle] = useState(false)

  // Vehicle lookup function — calls /api/vehicle-lookup
  const lookupVehicle = async () => {
    const plate = form.vehiclePlate.trim()
    if (!plate) {
      toast.error("Saisissez une plaque d'immatriculation")
      return
    }
    setLookingUpVehicle(true)
    setVehicleInfo(null)
    try {
      const res = await fetch("/api/vehicle-lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plate }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || "Plaque introuvable")
        return
      }
      const v = data.vehicle
      setVehicleInfo(v)
      // Auto-fill the vehicle model field
      if (v.brand && v.model) {
        setForm((f) => ({
          ...f,
          vehicleModel: `${v.brand} ${v.model}${v.year ? ` (${v.year})` : ""}`.trim(),
        }))
      }
      if (v.source === "demo") {
        toast.info("Véhicule trouvé (mode démo)")
      } else {
        toast.success("Véhicule trouvé !")
      }
    } catch {
      toast.error("Erreur lors de la recherche du véhicule")
    } finally {
      setLookingUpVehicle(false)
    }
  }

  // Load services
  useEffect(() => {
    fetch("/api/services")
      .then((r) => r.json())
      .then((data) => {
        setServices(data.services ?? [])
        setLoadingServices(false)
      })
      .catch(() => setLoadingServices(false))
  }, [])

  // Listen for preselect from Services section
  useEffect(() => {
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail
      const match = services.find((s) => s.title === detail)
      if (match) setServiceId(match.id)
    }
    window.addEventListener("preselect-service", handler)
    return () => window.removeEventListener("preselect-service", handler)
  }, [services])

  // Load slots when date changes
  const loadSlots = useCallback(async (d: Date) => {
    setLoadingSlots(true)
    setSlots([])
    setTime("")
    setSlotsClosed(false)
    setSlotsReason("")
    try {
      const res = await fetch(
        `/api/appointments/slots?date=${toDateString(d)}`
      )
      const data = await res.json()
      setSlots(data.slots ?? [])
      setSlotsClosed(data.closed ?? false)
      setSlotsReason(data.reason ?? "")
    } catch {
      toast.error("Impossible de charger les créneaux")
    } finally {
      setLoadingSlots(false)
    }
  }, [])

  const onDateSelect = (d: Date | undefined) => {
    setDate(d)
    setTime("")
    if (d) loadSlots(d)
    else setSlots([])
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!serviceId) return toast.error("Veuillez choisir un service")
    if (!date) return toast.error("Veuillez choisir une date")
    if (!time) return toast.error("Veuillez choisir un créneau horaire")
    if (!form.customerName || form.customerName.length < 2)
      return toast.error("Veuillez indiquer votre nom")
    if (!form.customerEmail) return toast.error("Veuillez indiquer votre email")
    if (!form.customerPhone || form.customerPhone.length < 10)
      return toast.error("Veuillez indiquer un téléphone valide")

    setSubmitting(true)
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId,
          date: toDateString(date),
          time,
          ...form,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || "Erreur lors de la réservation")
      }
      setSuccess(data.appointment)
      toast.success("Rendez-vous confirmé !")
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Erreur lors de la réservation"
      )
    } finally {
      setSubmitting(false)
    }
  }

  const resetForm = () => {
    setSuccess(null)
    setServiceId("")
    setDate(undefined)
    setTime("")
    setSlots([])
    setVehicleInfo(null)
    setForm({
      customerName: "",
      customerEmail: "",
      customerPhone: "",
      vehicleModel: "",
      vehiclePlate: "",
      notes: "",
    })
  }

  const today = new Date()
  const maxDate = new Date()
  maxDate.setMonth(maxDate.getMonth() + 3)

  // Disable Sundays in calendar
  const isSunday = (d: Date) => d.getDay() === 0

  return (
    <section
      id="rendezvous"
      ref={ref}
      className="relative py-24 sm:py-32 px-4 sm:px-6 lg:px-8 overflow-hidden"
    >
      {/* Background */}
      <div className="absolute inset-0 -z-10">
        <img
          src="/images/cta-bg.jpg"
          alt=""
          loading="lazy"
          className="h-full w-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background via-background/95 to-background" />
      </div>

      <div className="container mx-auto relative">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={visible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/30 mb-4"
          >
            <CalendarCheck className="h-3.5 w-3.5 text-primary" />
            <span className="text-xs font-semibold text-primary uppercase tracking-wider">
              Prise de rendez-vous
            </span>
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={visible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight"
          >
            Réservez votre <span className="text-gradient-orange">créneau</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={visible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-5 text-base sm:text-lg text-muted-foreground"
          >
            Choisissez un service, une date et un horaire. Confirmation
            immédiate, sans appel.
          </motion.p>
        </div>

        <AnimatePresence mode="wait">
          {success ? (
            <ConfirmationCard
              key="confirm"
              appointment={success}
              date={date!}
              time={time}
              onReset={resetForm}
            />
          ) : (
            <motion.div
              key="form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid lg:grid-cols-2 gap-6 lg:gap-8 max-w-6xl mx-auto"
            >
              {/* Left: Service + Calendar + Slots */}
              <div className="glass-card rounded-2xl p-5 sm:p-7">
                {/* Service */}
                <div className="mb-6">
                  <Label className="text-sm font-semibold mb-2 flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-primary" />
                    1. Choisissez un service
                  </Label>
                  <Select
                    value={serviceId}
                    onValueChange={(v) => setServiceId(v)}
                  >
                    <SelectTrigger className="w-full h-12">
                      <SelectValue
                        placeholder={
                          loadingServices
                            ? "Chargement..."
                            : "Sélectionnez un service"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {services.map((s) => (
                        <SelectItem key={s.id} value={s.id}>
                          {s.title} · {s.price} · {s.duration}min
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Date */}
                <div className="mb-6">
                  <Label className="text-sm font-semibold mb-2 flex items-center gap-2">
                    <CalendarIcon className="h-4 w-4 text-primary" />
                    2. Choisissez une date
                  </Label>
                  <div className="flex justify-center bg-background/60 rounded-xl p-2 border border-border/60">
                    <Calendar
                      mode="single"
                      selected={date}
                      onSelect={onDateSelect}
                      locale={fr}
                      disabled={[
                        { before: today },
                        { after: maxDate },
                        isSunday,
                      ]}
                      classNames={{
                        today: "bg-primary/15 text-primary",
                      }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-2 text-center">
                    Fermé le dimanche. Créneaux disponibles jusqu&apos;à 3 mois.
                  </p>
                </div>

                {/* Slots */}
                {date && (
                  <div>
                    <Label className="text-sm font-semibold mb-2 flex items-center gap-2">
                      <Clock className="h-4 w-4 text-primary" />
                      3. Choisissez un horaire
                      {date && (
                        <span className="text-muted-foreground font-normal">
                          · {formatDateFr(date)}
                        </span>
                      )}
                    </Label>

                    {loadingSlots ? (
                      <div className="flex items-center gap-2 py-6 justify-center">
                        <Loader2 className="h-5 w-5 animate-spin text-primary" />
                        <span className="text-sm text-muted-foreground">
                          Chargement des créneaux...
                        </span>
                      </div>
                    ) : slotsClosed ? (
                      <div className="py-6 text-center text-sm text-muted-foreground">
                        {slotsReason || "Aucun créneau disponible ce jour."}
                      </div>
                    ) : slots.length === 0 ? (
                      <div className="py-6 text-center text-sm text-muted-foreground">
                        Aucun créneau disponible. Essayez une autre date.
                      </div>
                    ) : (
                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-44 overflow-y-auto no-scrollbar pr-1">
                        {slots.map((slot) => (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => setTime(slot)}
                            className={cn(
                              "px-2 py-2.5 rounded-lg text-sm font-medium border transition-all",
                              time === slot
                                ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/30"
                                : "bg-background/60 border-border hover:border-primary/50 hover:bg-accent/40"
                            )}
                          >
                            {slot}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Right: Customer form */}
              <form
                onSubmit={handleSubmit}
                className="glass-card rounded-2xl p-5 sm:p-7 flex flex-col"
              >
                <Label className="text-sm font-semibold mb-4 flex items-center gap-2">
                  <User className="h-4 w-4 text-primary" />
                  4. Vos informations
                </Label>

                <div className="grid gap-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <Field
                      icon={User}
                      label="Nom complet *"
                      value={form.customerName}
                      onChange={(v) =>
                        setForm((f) => ({ ...f, customerName: v }))
                      }
                      placeholder="Jean Dupont"
                    />
                    <Field
                      icon={Phone}
                      label="Téléphone *"
                      value={form.customerPhone}
                      onChange={(v) =>
                        setForm((f) => ({ ...f, customerPhone: v }))
                      }
                      placeholder="06 12 34 56 78"
                      type="tel"
                    />
                  </div>
                  <Field
                    icon={Mail}
                    label="Email *"
                    value={form.customerEmail}
                    onChange={(v) =>
                      setForm((f) => ({ ...f, customerEmail: v }))
                    }
                    placeholder="jean.dupont@email.fr"
                    type="email"
                  />
                  <div className="grid sm:grid-cols-2 gap-4">
                    <Field
                      icon={Car}
                      label="Modèle du véhicule"
                      value={form.vehicleModel}
                      onChange={(v) =>
                        setForm((f) => ({ ...f, vehicleModel: v }))
                      }
                      placeholder="Renault Clio 5"
                    />
                    <div>
                      <Label className="text-sm font-medium flex items-center gap-1.5">
                        <Sticker className="h-3.5 w-3.5 text-primary" />
                        Immatriculation
                      </Label>
                      <div className="relative mt-1.5 flex gap-2">
                        <Input
                          value={form.vehiclePlate}
                          onChange={(e) =>
                            setForm((f) => ({
                              ...f,
                              vehiclePlate: e.target.value.toUpperCase(),
                            }))
                          }
                          placeholder="AB-123-CD"
                          className="pl-3 flex-1 uppercase"
                          maxLength={20}
                        />
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          onClick={lookupVehicle}
                          disabled={lookingUpVehicle || !form.vehiclePlate.trim()}
                          className="h-11 px-3 shrink-0"
                          aria-label="Rechercher le véhicule"
                        >
                          {lookingUpVehicle ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Search className="h-4 w-4" />
                          )}
                          <span className="hidden sm:inline">Rechercher</span>
                        </Button>
                      </div>
                      {vehicleInfo && (
                        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
                          {vehicleInfo.source === "demo" && (
                            <Badge variant="outline" className="text-[10px] py-0 border-yellow-500/40 text-yellow-500">
                              Démo
                            </Badge>
                          )}
                          {vehicleInfo.source === "live" && (
                            <Badge variant="outline" className="text-[10px] py-0 border-green-500/40 text-green-500">
                              SIV
                            </Badge>
                          )}
                          <span className="text-muted-foreground">
                            {vehicleInfo.brand} {vehicleInfo.model}
                            {vehicleInfo.year && ` · ${vehicleInfo.year}`}
                            {vehicleInfo.fuelType && ` · ${vehicleInfo.fuelType}`}
                            {vehicleInfo.power && ` · ${vehicleInfo.power}`}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="notes" className="text-sm font-medium">
                      Notes (optionnel)
                    </Label>
                    <Textarea
                      id="notes"
                      value={form.notes}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, notes: e.target.value }))
                      }
                      placeholder="Décrivez le problème ou la demande..."
                      rows={3}
                      className="resize-none mt-1.5"
                    />
                  </div>
                </div>

                {/* Summary */}
                {(serviceId || date || time) && (
                  <div className="mt-5 rounded-xl bg-background/60 border border-border/60 p-4">
                    <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                      Récapitulatif
                    </div>
                    <div className="text-sm space-y-1">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Service</span>
                        <span className="text-foreground font-medium">
                          {services.find((s) => s.id === serviceId)?.title ??
                            "—"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Date</span>
                        <span className="text-foreground font-medium">
                          {date ? formatDateFr(date) : "—"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Horaire</span>
                        <span className="text-foreground font-medium">
                          {time || "—"}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                <Button
                  type="submit"
                  size="lg"
                  disabled={submitting}
                  className="mt-auto w-full mt-6 bg-primary hover:bg-primary/90 text-primary-foreground h-12 text-base shadow-lg shadow-primary/30"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Réservation...
                    </>
                  ) : (
                    <>
                      <CalendarCheck className="h-5 w-5" />
                      Confirmer le rendez-vous
                    </>
                  )}
                </Button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}

function Field({
  icon: Icon,
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  type?: string
}) {
  return (
    <div>
      <Label className="text-sm font-medium">{label}</Label>
      <div className="relative mt-1.5">
        <Icon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
        <Input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="pl-9 h-11"
        />
      </div>
    </div>
  )
}

function ConfirmationCard({
  appointment,
  date,
  time,
  onReset,
}: {
  appointment: AppointmentResult
  date: Date
  time: string
  onReset: () => void
}) {
  const apptDate = new Date(appointment.date)
  const [paying, setPaying] = useState(false)

  const handlePayment = async (appointmentId: string) => {
    setPaying(true)
    try {
      const res = await fetch("/api/payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ appointmentId }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Erreur")
      if (data.mode === "mock") {
        toast.success("Paiement simulé (mode démo) — configurez Stripe pour activer")
      } else {
        toast.success("Paiement initié ! Vous allez être redirigé vers Stripe.")
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Erreur de paiement")
    } finally {
      setPaying(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.4 }}
      className="max-w-2xl mx-auto glass-card rounded-3xl p-8 sm:p-10 text-center"
    >
      <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-primary/15 border-2 border-primary/30">
        <CheckCircle2 className="h-10 w-10 text-primary" />
      </div>
      <h3 className="text-2xl sm:text-3xl font-bold mb-2">
        Rendez-vous confirmé !
      </h3>
      <p className="text-muted-foreground mb-6">
        Merci {appointment.customerName.split(" ")[0]}, votre rendez-vous a
        bien été enregistré. Un email de confirmation vous a été envoyé.
      </p>

      <div className="rounded-xl bg-background/60 border border-border/60 p-5 text-left mb-6">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <div className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
              Service
            </div>
            <div className="font-semibold text-foreground">
              {appointment.service.title}
            </div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
              Tarif
            </div>
            <div className="font-semibold text-primary">
              {appointment.service.price}
            </div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
              Date
            </div>
            <div className="font-semibold text-foreground capitalize">
              {formatDateFr(apptDate)}
            </div>
          </div>
          <div>
            <div className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
              Horaire
            </div>
            <div className="font-semibold text-foreground">{time}</div>
          </div>
        </div>
      </div>

      <div className="rounded-lg bg-primary/10 border border-primary/20 p-3 text-sm text-foreground mb-6 flex items-start gap-2 text-left">
        <Car className="h-4 w-4 text-primary shrink-0 mt-0.5" />
        <span>
          Merci d&apos;arriver 5 min avant l&apos;heure du rendez-vous. Le
          garage se trouve au {GARAGE.address.street}, {GARAGE.address.postalCode}{" "}
          {GARAGE.address.city}.
        </span>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Button
          variant="outline"
          onClick={onReset}
          className="border-border"
        >
          Réserver un autre RDV
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            window.open(`/api/pdf/devis?appointmentId=${appointment.id}`, "_blank")
          }
          className="border-border"
        >
          <FileDown className="h-4 w-4" />
          Télécharger le devis
        </Button>
        <Button
          onClick={() => handlePayment(appointment.id)}
          disabled={paying}
          className="bg-primary hover:bg-primary/90 text-primary-foreground"
        >
          {paying ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <CreditCard className="h-4 w-4" />
          )}
          Payer un acompte (30€)
        </Button>
        <Button asChild variant="secondary">
          <a href={GARAGE.mapsUrl} target="_blank" rel="noopener noreferrer">
            Voir l&apos;itinéraire
            <ArrowRight className="h-4 w-4" />
          </a>
        </Button>
      </div>
    </motion.div>
  )
}
