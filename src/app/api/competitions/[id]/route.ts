import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { withAdmin } from '@/lib/middleware'

interface RouteParams {
  params: Promise<{ id: string }>
}

async function handler(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    const competitionId = id

    if (req.method === 'GET') {
      const competition = await db.competition.findUnique({
        where: { id: competitionId },
        include: {
          participants: {
            orderBy: { orderNumber: 'asc' }
          },
          judgeAssignments: {
            include: {
              user: true
            }
          },
          criteria: {
            include: {
              judgeAssignment: {
                include: {
                  user: true
                }
              }
            }
          }
        }
      })

      if (!competition) {
        return NextResponse.json({ error: 'Competition not found' }, { status: 404 })
      }

      return NextResponse.json(competition)
    }

    if (req.method === 'PUT') {
      const { name, description, startsAt, endsAt, isActive } = await request.json()

      const competition = await db.competition.update({
        where: { id: competitionId },
        data: {
          ...(name && { name }),
          ...(description !== undefined && { description }),
          ...(startsAt && { startsAt: new Date(startsAt) }),
          ...(endsAt && { endsAt: new Date(endsAt) }),
          ...(isActive !== undefined && { isActive })
        }
      })

      return NextResponse.json(competition)
    }

    if (req.method === 'DELETE') {
      await db.competition.delete({
        where: { id: competitionId }
      })

      return NextResponse.json({ message: 'Competition deleted successfully' })
    }
  } catch (error) {
    console.error('Competition error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export const GET = withAdmin(handler)
export const PUT = withAdmin(handler)
export const DELETE = withAdmin(handler)