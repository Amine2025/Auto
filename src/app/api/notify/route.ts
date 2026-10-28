import { NextRequest, NextResponse } from "next/server"
import { sendEmail, sendSms, buildRdvConfirmationEmail } from "@/lib/notifications"
import { db } from "@/lib/db"
import { GARAGE } from "@/lib/garage"

/**
 * POST /api/notify
 * Body: { type: "email" | "sms", appointmentId?: string, to?: string, message?: string }
 *
 * Envoie une notification email/SMS pour un rendez-vous.
 * Si appointmentId est fourni, récupère les infos du RDV en DB.
 */

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { type, appointmentId, to, message } = body as {
      type: "email" | "sms"
      appointmentId?: string
      to?: string
      message?: string
    }

    if (!type || (type !== "email" && type !== "sms")) {
      return NextResponse.json(
        { error: "type requis (email ou sms)" },
        { status: 400 }
      )
    }

    // Cas 1 : notification liée à un RDV (récupère infos en DB)
    if (appointmentId) {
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

      const time = `${String(appointment.date.getHours()).padStart(2, "0")}:${String(
        appointment.date.getMinutes()
      ).padStart(2, "0")}`

      if (type === "email") {
        const email = buildRdvConfirmationEmail({
          customerName: appointment.customerName,
          serviceName: appointment.service.title,
          servicePrice: appointment.service.price,
          date: appointment.date,
          time,
        })
        email.to = appointment.customerEmail
        const result = await sendEmail(email)
        return NextResponse.json(result)
      } else {
        const result = await sendSms({
          to: appointment.customerPhone,
          message: `${appointment.customerName}, votre RDV chez Mécanique Auto est confirmé : ${appointment.service.title} le ${appointment.date.toLocaleDateString(
            "fr-FR"
          )} à ${time}. ${GARAGE.phoneDisplay}`,
        })
        return NextResponse.json(result)
      }
    }

    // Cas 2 : notification manuelle
    if (!to || !message) {
      return NextResponse.json(
        { error: "to et message requis" },
        { status: 400 }
      )
    }

    if (type === "email") {
      const result = await sendEmail({
        to,
        subject: `Message de ${GARAGE.name}`,
        html: `<p>${message}</p>`,
      })
      return NextResponse.json(result)
    } else {
      const result = await sendSms({ to, message })
      return NextResponse.json(result)
    }
  } catch (error) {
    console.error("[POST /api/notify]", error)
    return NextResponse.json(
      { error: "Erreur lors de l'envoi de la notification" },
      { status: 500 }
    )
  }
}
