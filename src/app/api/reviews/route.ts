import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { z } from 'zod'

const reviewSchema = z.object({
  authorName: z.string().min(2, 'Nom requis'),
  rating: z.number().int().min(1, 'Note minimum 1').max(5, 'Note maximum 5'),
  comment: z.string().min(10, 'Commentaire trop court (10 caractères min)').max(1000, 'Commentaire trop long'),
  vehicleModel: z.string().optional(),
  serviceSlug: z.string().optional(),
})

export async function GET() {
  try {
    const reviews = await db.review.findMany({
      where: { approved: true },
      orderBy: { createdAt: 'desc' },
    })

    // Aggregate stats
    const total = reviews.length
    const average =
      total > 0
        ? reviews.reduce((sum, r) => sum + r.rating, 0) / total
        : 0
    const distribution = [5, 4, 3, 2, 1].map((star) => ({
      star,
      count: reviews.filter((r) => r.rating === star).length,
    }))

    return NextResponse.json({
      reviews,
      stats: {
        total,
        average: Math.round(average * 10) / 10,
        distribution,
      },
    })
  } catch (error) {
    console.error('[GET /api/reviews]', error)
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des avis' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const parsed = reviewSchema.safeParse(body)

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

    const review = await db.review.create({
      data: {
        authorName: data.authorName,
        rating: data.rating,
        comment: data.comment,
        vehicleModel: data.vehicleModel ?? null,
        serviceSlug: data.serviceSlug ?? null,
        approved: true,
      },
    })

    return NextResponse.json({ review }, { status: 201 })
  } catch (error) {
    console.error('[POST /api/reviews]', error)
    return NextResponse.json(
      { error: 'Erreur lors de la création de l\'avis' },
      { status: 500 }
    )
  }
}
