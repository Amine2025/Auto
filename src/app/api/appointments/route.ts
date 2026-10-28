import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { z } from 'zod'
import { sendEmail, buildRdvConfirmationEmail } from '@/lib/notifications'

const appointmentSchema = z.object({
  serviceId: z.string().min(1, 'Service requis'),
  customerName: z.string().min(2, 'Nom requis'),
  customerEmail: z.string().email('Email invalide'),
  customerPhone: z.string().min(10, 'Téléphone invalide'),
  vehicleModel: z.string().optional(),
  vehiclePlate: z.string().optional(),
  notes: z.string().optional(),
  date: z.string().min(1, 'Date requise'),
  time: z.string().min(1, 'Créneau requis'),
})

export async function GET() {
  try {
    const appointments = await db.appointment.findMany({
      include: { service: true },
      orderBy: { date: 'desc' },
      take: 50,
    })
    return NextResponse.json({ appointments })
  } catch (error) {
    console.error('[GET /api/appointments]', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des rendez-vous' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const parsed = appointmentSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Données invalides',
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      )
    }

    const data = parsed.data

    // Verify service exists
    const service = await db.service.findUnique({
      where: { id: data.serviceId },
    })
    if (!service) {
      return NextResponse.json(
        { error: 'Service introuvable' },
        { status: 404 }
      )
    }

    // Build date from date + time (local)
    const [y, m, d] = data.date.split('-').map(Number)
    const [hh, mm] = data.time.split(':').map(Number)
    const appointmentDate = new Date(y, m - 1, d, hh, mm, 0, 0)

    // Avoid double booking
    const existing = await db.appointment.findFirst({
      where: {
        date: appointmentDate,
        status: { in: ['pending', 'confirmed'] },
      },
    })
    if (existing) {
      return NextResponse.json(
        { error: 'Ce créneau vient d\'être réservé. Veuillez en choisir un autre.' },
        { status: 409 }
      )
    }

    // No past bookings
    if (appointmentDate.getTime() < Date.now()) {
      return NextResponse.json(
        { error: 'Impossible de réserver dans le passé' },
        { status: 400 }
      )
    }

    const appointment = await db.appointment.create({
      data: {
        serviceId: data.serviceId,
        customerName: data.customerName,
        customerEmail: data.customerEmail,
        customerPhone: data.customerPhone,
        vehicleModel: data.vehicleModel ?? null,
        vehiclePlate: data.vehiclePlate ?? null,
        notes: data.notes ?? null,
        date: appointmentDate,
        status: 'confirmed',
      },
      include: { service: true },
    })

    // Envoi automatique de l'email de confirmation (asynchrone, ne bloque pas)
    sendEmail({
      ...buildRdvConfirmationEmail({
        customerName: appointment.customerName,
        serviceName: appointment.service.title,
        servicePrice: appointment.service.price,
        date: appointment.date,
        time: data.time,
      }),
      to: appointment.customerEmail,
    }).catch((e) => console.error('[email confirmation]', e))

    return NextResponse.json({ appointment }, { status: 201 })
  } catch (error) {
    console.error('[POST /api/appointments]', error)
    return NextResponse.json(
      { error: 'Erreur lors de la création du rendez-vous' },
      { status: 500 }
    )
  }
}
