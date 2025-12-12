import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { withAdmin } from '@/lib/middleware'

async function handler(req: NextRequest) {
  try {
    if (req.method === 'GET') {
      const competitions = await db.competition.findMany({
        include: {
          participants: {
            where: { isActive: true },
            select: { id: true }
          },
          judgeAssignments: {
            include: {
              user: {
                select: { id: true, name: true, email: true }
              }
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      })

      return NextResponse.json(competitions)
    }

    if (req.method === 'POST') {
      const { name, description, startsAt, endsAt } = await request.json()

      if (!name || !startsAt || !endsAt) {
        return NextResponse.json(
          { error: 'Name, start date, and end date are required' },
          { status: 400 }
        )
      }

      const competition = await db.competition.create({
        data: {
          name,
          description,
          startsAt: new Date(startsAt),
          endsAt: new Date(endsAt)
        }
      })

      return NextResponse.json(competition, { status: 201 })
    }
  } catch (error) {
    console.error('Competitions error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export const GET = withAdmin(handler)
export const POST = withAdmin(handler)