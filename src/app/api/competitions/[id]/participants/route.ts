import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { withCommitteeOrAdmin } from '@/lib/middleware'

interface RouteParams {
  params: Promise<{ id: string }>
}

async function handler(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    const competitionId = id

    if (req.method === 'GET') {
      const participants = await db.participant.findMany({
        where: { competitionId },
        include: {
          scores: {
            select: { id: true }
          },
          penalties: {
            select: { id: true, value: true }
          }
        },
        orderBy: { orderNumber: 'asc' }
      })

      return NextResponse.json(participants)
    }

    if (req.method === 'POST') {
      const { fullName, orderNumber, institution } = await request.json()

      if (!fullName || !orderNumber) {
        return NextResponse.json(
          { error: 'Full name and order number are required' },
          { status: 400 }
        )
      }

      // Check if order number already exists
      const existing = await db.participant.findFirst({
        where: {
          competitionId,
          orderNumber
        }
      })

      if (existing) {
        return NextResponse.json(
          { error: 'Order number already exists for this competition' },
          { status: 400 }
        )
      }

      const participant = await db.participant.create({
        data: {
          competitionId,
          fullName,
          orderNumber,
          institution
        }
      })

      return NextResponse.json(participant, { status: 201 })
    }
  } catch (error) {
    console.error('Participants error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export const GET = withCommitteeOrAdmin(handler)
export const POST = withCommitteeOrAdmin(handler)