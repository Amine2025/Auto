import { db } from "@/lib/db"
import { GARAGE } from "@/lib/garage"

/**
 * Service de notifications centralisé.
 *
 * ┌──────────────────────────────────────────────────────────────────────┐
 * │ Configuration (.env) :                                                │
 * │                                                                       │
 * │  Email (Resend) :                                                     │
 * │    RESEND_API_KEY=re_xxx                                               │
 * │    NOTIFICATION_FROM=contact@mecanique-auto.fr                        │
 * │                                                                       │
 * │  SMS (Twilio) :                                                       │
 * │    TWILIO_ACCOUNT_SID=ACxxx                                           │
 * │    TWILIO_AUTH_TOKEN=xxx                                              │
 * │    TWILIO_PHONE_NUMBER=+33xxxxxxxxx                                   │
 * │                                                                       │
 * │  Sans clé → mode mock (log + DB) pour démonstration.                  │
 * └──────────────────────────────────────────────────────────────────────┘
 */

export interface EmailPayload {
  to: string
  subject: string
  html: string
}

export interface SmsPayload {
  to: string
  message: string
}

// ──────────────────────────────────────────────────────────────────────────
// EMAIL — Resend
// ──────────────────────────────────────────────────────────────────────────

export async function sendEmail(payload: EmailPayload): Promise<{
  success: boolean
  mode: "live" | "mock"
  error?: string
}> {
  const apiKey = process.env.RESEND_API_KEY
  const from = process.env.NOTIFICATION_FROM || `Mécanique Auto <noreply@${GARAGE.email.split("@")[1]}>`

  // Mode mock : pas de clé API
  if (!apiKey) {
    console.log(`📧 [MOCK EMAIL] To: ${payload.to}`)
    console.log(`   Subject: ${payload.subject}`)
    await logNotification("email", payload.to, payload.subject, payload.html, "mock")
    return { success: true, mode: "mock" }
  }

  try {
    const { default: Resend } = await import("resend")
    const resend = new Resend(apiKey)
    const { error } = await resend.emails.send({
      from,
      to: payload.to,
      subject: payload.subject,
      html: payload.html,
    })
    if (error) throw new Error(error.message)
    await logNotification("email", payload.to, payload.subject, payload.html, "sent")
    return { success: true, mode: "live" }
  } catch (error) {
    console.error("[sendEmail]", error)
    await logNotification(
      "email",
      payload.to,
      payload.subject,
      payload.html,
      "failed",
      String(error)
    )
    return { success: false, mode: "mock", error: String(error) }
  }
}

// ──────────────────────────────────────────────────────────────────────────
// SMS — Twilio
// ──────────────────────────────────────────────────────────────────────────

export async function sendSms(payload: SmsPayload): Promise<{
  success: boolean
  mode: "live" | "mock"
  error?: string
}> {
  const accountSid = process.env.TWILIO_ACCOUNT_SID
  const authToken = process.env.TWILIO_AUTH_TOKEN
  const fromNumber = process.env.TWILIO_PHONE_NUMBER

  // Mode mock : pas de clé API
  if (!accountSid || !authToken || !fromNumber) {
    console.log(`📱 [MOCK SMS] To: ${payload.to}`)
    console.log(`   Message: ${payload.message}`)
    await logNotification("sms", payload.to, undefined, payload.message, "mock")
    return { success: true, mode: "mock" }
  }

  try {
    const twilio = (await import("twilio")).default
    const client = new twilio(accountSid, authToken)
    const message = await client.messages.create({
      body: payload.message,
      from: fromNumber,
      to: payload.to,
    })
    await logNotification("sms", payload.to, undefined, payload.message, "sent", message.sid)
    return { success: true, mode: "live" }
  } catch (error) {
    console.error("[sendSms]", error)
    await logNotification(
      "sms",
      payload.to,
      undefined,
      payload.message,
      "failed",
      String(error)
    )
    return { success: false, mode: "mock", error: String(error) }
  }
}

// ──────────────────────────────────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────────────────────────────────

async function logNotification(
  type: string,
  recipient: string,
  subject: string | undefined,
  content: string,
  status: string,
  metadata?: string
) {
  try {
    await db.notificationLog.create({
      data: {
        type,
        channel: "rdv_confirmation",
        recipient,
        subject,
        content,
        status,
        metadata,
      },
    })
  } catch (e) {
    console.error("[logNotification]", e)
  }
}

// ──────────────────────────────────────────────────────────────────────────
// Templates d'emails
// ──────────────────────────────────────────────────────────────────────────

export function buildRdvConfirmationEmail(data: {
  customerName: string
  serviceName: string
  servicePrice: string
  date: Date
  time: string
}): EmailPayload {
  const dateStr = data.date.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  })

  return {
    to: "", // à remplir par l'appelant
    subject: `Confirmation de votre rendez-vous — ${GARAGE.name}`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; background: #0a0a0a; color: #fafafa;">
        <div style="background: linear-gradient(135deg, #f97316, #c2410c); padding: 16px 24px; border-radius: 12px; margin-bottom: 24px;">
          <h1 style="color: white; margin: 0; font-size: 22px;">🚗 ${GARAGE.name}</h1>
          <p style="color: rgba(255,255,255,0.9); margin: 4px 0 0;">Confirmation de rendez-vous</p>
        </div>
        <p>Bonjour ${data.customerName},</p>
        <p>Votre rendez-vous a bien été enregistré. Voici le récapitulatif :</p>
        <div style="background: #18181b; padding: 20px; border-radius: 8px; margin: 16px 0; border-left: 4px solid #f97316;">
          <p style="margin: 0 0 8px;"><strong>Service :</strong> ${data.serviceName}</p>
          <p style="margin: 0 0 8px;"><strong>Tarif :</strong> ${data.servicePrice}</p>
          <p style="margin: 0 0 8px;"><strong>Date :</strong> ${dateStr}</p>
          <p style="margin: 0;"><strong>Horaire :</strong> ${data.time}</p>
        </div>
        <p>Merci d'arriver 5 minutes avant l'heure prévue.</p>
        <p style="margin-top: 24px;">
          <strong>Adresse :</strong> ${GARAGE.address.street}, ${GARAGE.address.postalCode} ${GARAGE.address.city}<br/>
          <strong>Téléphone :</strong> ${GARAGE.phoneDisplay}
        </p>
        <hr style="border: none; border-top: 1px solid #27272a; margin: 24px 0;" />
        <p style="color: #71717a; font-size: 12px;">
          ${GARAGE.legalName} — ${GARAGE.address.street}, ${GARAGE.address.postalCode} ${GARAGE.address.city}
        </p>
      </div>
    `,
  }
}
