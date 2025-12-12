import { NextRequest, NextResponse } from 'next/server'
import { ScoreService } from '@/lib/score-service'
import { db } from '@/lib/db'

interface RouteParams {
  params: Promise<{ id: string }>
}

export async function GET(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    const competitionId = id

    // Check if competition exists and is active
    const competition = await db.competition.findUnique({
      where: { id: competitionId, isActive: true }
    })

    if (!competition) {
      return NextResponse.json(
        { error: 'Competition not found or inactive' },
        { status: 404 }
      )
    }

    const ranking = await ScoreService.getCompetitionRanking(competitionId)

    return NextResponse.json({
      competition: {
        id: competition.id,
        name: competition.name,
        description: competition.description
      },
      ranking
    })
  } catch (error) {
    console.error('Ranking error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}