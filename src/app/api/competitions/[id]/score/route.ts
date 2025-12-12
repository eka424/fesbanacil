import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { ScoreService } from '@/lib/score-service'
import { withJudgeOrAdmin } from '@/lib/middleware'

interface RouteParams {
  params: Promise<{ id: string }>
}

async function handler(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params
    const competitionId = id

    if (req.method === 'GET') {
      const { participantId } = req.nextUrl.searchParams

      if (!participantId) {
        return NextResponse.json(
          { error: 'Participant ID is required' },
          { status: 400 }
        )
      }

      const canScore = await ScoreService.canJudgeScore(
        competitionId,
        participantId,
        req.user!.userId
      )

      if (!canScore && req.user!.roles.includes('judge')) {
        return NextResponse.json(
          { error: 'Cannot score this participant' },
          { status: 403 }
        )
      }

      const participantScore = await ScoreService.calculateParticipantScore(
        competitionId,
        participantId
      )

      if (!participantScore) {
        return NextResponse.json(
          { error: 'Participant not found' },
          { status: 404 }
        )
      }

      return NextResponse.json(participantScore)
    }

    if (req.method === 'POST') {
      const { participantId, scores, comment } = await request.json()

      if (!participantId || !scores || !Array.isArray(scores)) {
        return NextResponse.json(
          { error: 'Participant ID and scores array are required' },
          { status: 400 }
        )
      }

      const canScore = await ScoreService.canJudgeScore(
        competitionId,
        participantId,
        req.user!.userId
      )

      if (!canScore) {
        return NextResponse.json(
          { error: 'Cannot score this participant' },
          { status: 403 }
        )
      }

      // Validate scores
      for (const scoreData of scores) {
        if (!scoreData.criteriaId || scoreData.score === undefined) {
          return NextResponse.json(
            { error: 'Each score must have criteriaId and score' },
            { status: 400 }
          )
        }

        // Verify criteria exists and get max score
        const criteria = await db.criteria.findUnique({
          where: { id: scoreData.criteriaId }
        })

        if (!criteria) {
          return NextResponse.json(
            { error: `Criteria ${scoreData.criteriaId} not found` },
            { status: 404 }
          )
        }

        if (scoreData.score < 0 || scoreData.score > criteria.maxScore) {
          return NextResponse.json(
            { error: `Score must be between 0 and ${criteria.maxScore}` },
            { status: 400 }
          )
        }
      }

      // Save scores
      const savedScores = await Promise.all(
        scores.map((scoreData: any) =>
          db.score.upsert({
            where: {
              participantId_judgeId_criteriaId: {
                participantId,
                judgeId: req.user!.userId,
                criteriaId: scoreData.criteriaId
              }
            },
            update: {
              score: scoreData.score,
              note: scoreData.note
            },
            create: {
              competitionId,
              participantId,
              judgeId: req.user!.userId,
              criteriaId: scoreData.criteriaId,
              score: scoreData.score,
              note: scoreData.note
            }
          })
        )
      )

      // Save comment if provided
      if (comment) {
        await db.judgeComment.upsert({
          where: {
            competitionId_participantId_judgeId: {
              competitionId,
              participantId,
              judgeId: req.user!.userId
            }
          },
          update: {
            comment,
            isApproved: false,
            approvedAt: null,
            approvedById: null
          },
          create: {
            competitionId,
            participantId,
            judgeId: req.user!.userId,
            comment
          }
        })
      }

      return NextResponse.json({
        message: 'Scores saved successfully',
        scores: savedScores
      })
    }
  } catch (error) {
    console.error('Scoring error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export const GET = withJudgeOrAdmin(handler)
export const POST = withJudgeOrAdmin(handler)