import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"

/**
 * POST /api/payment
 * Body: { appointmentId: string }
 *
 * Crée un PaymentIntent Stripe pour un acompte sur rendez-vous.
 *
 * Configuration (.env) :
 *   STRIPE_SECRET_KEY=sk_live_xxx (ou sk_test_xxx)
 *
 * Sans clé → mode mock (retourne un clientSecret factice pour démo).
 */

const MOCK_AMOUNT = 3000 // 30€ d'acompte (en centimes)

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { appointmentId } = body as { appointmentId?: string }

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

    const stripeKey = process.env.STRIPE_SECRET_KEY

    // ─── Mode mock (pas de clé Stripe configurée) ───
    if (!stripeKey) {
      console.log(`💳 [MOCK PAYMENT] Appointment: ${appointmentId}`)
      console.log(`   Amount: ${(MOCK_AMOUNT / 100).toFixed(2)}€`)
      return NextResponse.json({
        clientSecret: `pi_mock_${appointmentId}_secret_demo`,
        amount: MOCK_AMOUNT,
        currency: "eur",
        mode: "mock",
        message: "Mode démo — configurez STRIPE_SECRET_KEY pour activer les paiements réels",
      })
    }

    // ─── Mode live (Stripe réel) ───
    const Stripe = (await import("stripe")).default
    const stripe = new Stripe(stripeKey)

    const paymentIntent = await stripe.paymentIntents.create({
      amount: MOCK_AMOUNT,
      currency: "eur",
      metadata: {
        appointmentId,
        customerName: appointment.customerName,
        service: appointment.service.title,
      },
      description: `Acompte RDV — ${appointment.service.title} — ${appointment.customerName}`,
      receipt_email: appointment.customerEmail,
    })

    return NextResponse.json({
      clientSecret: paymentIntent.client_secret,
      amount: MOCK_AMOUNT,
      currency: "eur",
      mode: "live",
      paymentIntentId: paymentIntent.id,
    })
  } catch (error) {
    console.error("[POST /api/payment]", error)
    return NextResponse.json(
      { error: "Erreur lors de la création du paiement" },
      { status: 500 }
    )
  }
}
