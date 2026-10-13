import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// Working hours per day
const WORKING_HOURS: Record<number, { start: string; end: string }> = {
  1: { start: '09:30', end: '18:30' }, // Monday
  2: { start: '09:30', end: '18:30' }, // Tuesday
  3: { start: '09:30', end: '18:30' }, // Wednesday
  4: { start: '09:30', end: '18:30' }, // Thursday
  5: { start: '09:30', end: '18:30' }, // Friday
  6: { start: '10:00', end: '16:30' }, // Saturday
  0: { start: '', end: '' },           // Sunday closed
}

const SLOT_INTERVAL = 60 // minutes

function parseTimeToMinutes(t: string): number {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}

function buildSlots(date: Date): string[] {
  const day = date.getDay()
  const hours = WORKING_HOURS[day]
  if (!hours || !hours.start) return []

  const start = parseTimeToMinutes(hours.start)
  const end = parseTimeToMinutes(hours.end)
  const slots: string[] = []
  for (let t = start; t + SLOT_INTERVAL <= end; t += SLOT_INTERVAL) {
    const h = Math.floor(t / 60)
    const m = t % 60
    slots.push(
      `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
    )
  }
  return slots
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const dateParam = searchParams.get('date')

    if (!dateParam) {
      return NextResponse.json(
        { error: 'Le paramètre date est requis (YYYY-MM-DD)' },
        { status: 400 }
      )
    }

    // Parse date as local (avoid timezone shift)
    const [y, m, d] = dateParam.split('-').map(Number)
    const date = new Date(y, m - 1, d, 0, 0, 0, 0)

    const day = date.getDay()
    if (day === 0) {
      return NextResponse.json({ slots: [], closed: true, reason: 'Dimanche : garage fermé' })
    }

    // Don't allow past dates
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    if (date < today) {
      return NextResponse.json({ slots: [], closed: true, reason: 'Date passée' })
    }

    const allSlots = buildSlots(date)

    // If today, remove already-passed slots
    const isToday = date.getTime() === today.getTime()
    const nowMinutes = now.getHours() * 60 + now.getMinutes()
    const filteredSlots = isToday
      ? allSlots.filter((s) => parseTimeToMinutes(s) > nowMinutes + 60)
      : allSlots

    // Get booked appointments for that date
    const dayStart = new Date(y, m - 1, d, 0, 0, 0, 0)
    const dayEnd = new Date(y, m - 1, d, 23, 59, 59, 999)

    const appointments = await db.appointment.findMany({
      where: {
        date: { gte: dayStart, lte: dayEnd },
        status: { in: ['pending', 'confirmed'] },
      },
      select: { date: true },
    })

    const bookedTimes = new Set(
      appointments.map((a) => {
        const ah = a.date.getHours()
        const am = a.date.getMinutes()
        return `${String(ah).padStart(2, '0')}:${String(am).padStart(2, '0')}`
      })
    )

    const availableSlots = filteredSlots.filter((s) => !bookedTimes.has(s))

    return NextResponse.json({
      slots: availableSlots,
      closed: availableSlots.length === 0,
      date: dateParam,
    })
  } catch (error) {
    console.error('[GET /api/appointments/slots]', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des créneaux' },
      { status: 500 }
    )
  }
}
