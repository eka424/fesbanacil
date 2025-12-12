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
      const { participantId } = req.nextUrl.searchParams

      let penalties

      if (participantId) {
        penalties = await db.penalty.findMany({
          where: { competitionId, participantId },
          include: {
            createdBy: {
              select: { id: true, name: true, email: true }
            }
          },
          orderBy: { createdAt: 'desc' }
        })
      } else {
        penalties = await db.penalty.findMany({
          where: { competitionId },
          include: {
            participant: {
              select: { id: true, fullName: true, orderNumber: true }
            },
            createdBy: {
              select: { id: true, name: true, email: true }
            }
          },
          orderBy: { createdAt: 'desc' }
        })
      }

      return NextResponse.json(penalties)
    }

    if (req.method === 'POST') {
      const { participantId, value, reason } = await request.json()

      if (!participantId || value === undefined || !reason) {
        return NextResponse.json(
          { error: 'Participant ID, value, and reason are required' },
          { status: 400 }
        )
      }

      if (value <= 0) {
        return NextResponse.json(
          { error: 'Penalty value must be positive' },
          { status: 400 }
        )
      }

      // Verify participant exists
      const participant = await db.participant.findFirst({
        where: { id: participantId, competitionId }
      })

      if (!participant) {
        return NextResponse.json(
          { error: 'Participant not found' },
          { status: 404 }
        )
      }

      const penalty = await db.penalty.create({
        data: {
          competitionId,
          participantId,
          value,
          reason,
          createdById: req.user!.userId
        },
        include: {
          participant: {
            select: { id: true, fullName: true, orderNumber: true }
          },
          createdBy: {
            select: { id: true, name: true, email: true }
          }
        }
      })

      return NextResponse.json(penalty, { status: 201 })
    }
  } catch (error) {
    console.error('Penalties error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export const GET = withCommitteeOrAdmin(handler)
export const POST = withCommitteeOrAdmin(handler)