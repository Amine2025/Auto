import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth-options"
import { db } from "@/lib/db"
import { sendSms } from "@/lib/notifications"

/**
 * POST /api/sms
 * Body: { appointmentId: string, message?: string }
 *
 * Envoie un SMS de rappel au client pour un RDV.
 * Protégé : réservé à l'admin.
 */

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || (session.user as { role?: string })?.role !== "admin") {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
    }

    const body = await request.json()
    const { appointmentId, message } = body as {
      appointmentId?: string
      message?: string
    }

    if (!appointmentId) {
      return NextResponse.json(
        { error: "appointmentId requis" },
        { status: 400 }
      )
    }

    const appointment = await db.appointment.findUnique({
      where: { id: appointmentId },
      include: { service: true },
    })
    if (!appointment) {
      return NextResponse.json(
        { error: "Rendez-vous introuvable" },
        { status: 404 }
      )
    }

    const dateStr = appointment.date.toLocaleDateString("fr-FR", {
      weekday: "long",
      day: "numeric",
      month: "long",
    })
    const time = `${String(appointment.date.getHours()).padStart(2, "0")}:${String(
      appointment.date.getMinutes()
    ).padStart(2, "0")}`

    const smsContent =
      message?.trim() ||
      `Bonjour ${appointment.customerName}, rappel de votre RDV chez Mécanique Auto : ${appointment.service.title} le ${dateStr} à ${time}. Adresse : 17 Rue Charles de Gaulle, 75008 Paris. À bientôt !`

    const result = await sendSms({
      to: appointment.customerPhone,
      message: smsContent,
    })

    return NextResponse.json({
      ...result,
      recipient: appointment.customerPhone,
      appointmentId,
    })
  } catch (error) {
    console.error("[POST /api/sms]", error)
    return NextResponse.json(
      { error: "Erreur lors de l'envoi du SMS" },
      { status: 500 }
    )
  }
}
