import { db } from './db'
import type { Participant, Competition, User, Criteria, Score, Penalty } from '@prisma/client'

export interface ScoreBreakdown {
  judgeId: string
  judgeName: string
  judgeField: string
  criteria: {
    id: string
    name: string
    score: number
    maxScore: number
    weight: number
    weightedScore: number
  }[]
  subtotal: number
}

export interface ParticipantScore {
  participant: Participant
  breakdowns: ScoreBreakdown[]
  totalAllJudges: number
  totalPenalty: number
  finalScore: number
  penalties: Penalty[]
  approvedComments: Array<{
    judgeName: string
    comment: string
    approvedAt: Date
  }>
}

export interface RankingItem {
  rank: number
  participant: Participant
  finalScore: number
  totalAllJudges: number
  totalPenalty: number
}

export class ScoreService {
  static async calculateParticipantScore(
    competitionId: string,
    participantId: string
  ): Promise<ParticipantScore | null> {
    const participant = await db.participant.findFirst({
      where: {
        id: participantId,
        competitionId
      },
      include: {
        competition: true,
        scores: {
          include: {
            criteria: true,
            judge: {
              include: {
                judgeAssignments: {
                  where: { competitionId }
                }
              }
            }
          }
        },
        penalties: {
          include: {
            createdBy: true
          }
        },
        judgeComments: {
          where: { isApproved: true },
          include: {
            approvedBy: true
          }
        }
      }
    })

    if (!participant) {
      return null
    }

    // Group scores by judge
    const judgeScores = new Map<string, ScoreBreakdown>()
    
    participant.scores.forEach(score => {
      const judgeId = score.judgeId
      const judgeName = score.judge.name
      const judgeField = score.judge.judgeAssignments[0]?.judgeField || 'Unknown'
      
      if (!judgeScores.has(judgeId)) {
        judgeScores.set(judgeId, {
          judgeId,
          judgeName,
          judgeField,
          criteria: [],
          subtotal: 0
        })
      }

      const breakdown = judgeScores.get(judgeId)!
      const weightedScore = (score.score / score.criteria.maxScore) * score.criteria.weight
      
      breakdown.criteria.push({
        id: score.criteriaId,
        name: score.criteria.name,
        score: score.score,
        maxScore: score.criteria.maxScore,
        weight: score.criteria.weight,
        weightedScore
      })
      
      breakdown.subtotal += weightedScore
    })

    const breakdowns = Array.from(judgeScores.values())
    const totalAllJudges = breakdowns.reduce((sum, breakdown) => sum + breakdown.subtotal, 0)
    const totalPenalty = participant.penalties.reduce((sum, penalty) => sum + penalty.value, 0)
    const finalScore = totalAllJudges - totalPenalty

    const approvedComments = participant.judgeComments.map(comment => ({
      judgeName: participant.scores.find(s => s.judgeId === comment.judgeId)?.judge.name || 'Unknown Judge',
      comment: comment.comment,
      approvedAt: comment.approvedAt!
    }))

    return {
      participant,
      breakdowns,
      totalAllJudges,
      totalPenalty,
      finalScore,
      penalties: participant.penalties,
      approvedComments
    }
  }

  static async getCompetitionRanking(
    competitionId: string,
    includeDisqualified: boolean = false
  ): Promise<RankingItem[]> {
    const participants = await db.participant.findMany({
      where: {
        competitionId,
        isDisqualified: includeDisqualified ? undefined : false,
        isActive: true
      },
      orderBy: {
        orderNumber: 'asc'
      }
    })

    const scores: RankingItem[] = []

    for (const participant of participants) {
      const participantScore = await this.calculateParticipantScore(competitionId, participant.id)
      
      if (participantScore) {
        scores.push({
          rank: 0, // Will be calculated below
          participant,
          finalScore: participantScore.finalScore,
          totalAllJudges: participantScore.totalAllJudges,
          totalPenalty: participantScore.totalPenalty
        })
      }
    }

    // Sort by final score (descending) and assign ranks
    scores.sort((a, b) => b.finalScore - a.finalScore)
    
    let currentRank = 1
    for (let i = 0; i < scores.length; i++) {
      if (i > 0 && scores[i].finalScore !== scores[i - 1].finalScore) {
        currentRank = i + 1
      }
      scores[i].rank = currentRank
    }

    return scores
  }

  static async getJudgeProgress(competitionId: string): Promise<{
    judgeId: string
    judgeName: string
    judgeField: string
    totalParticipants: number
    scoredParticipants: number
    progressPercentage: number
  }[]> {
    const judges = await db.user.findMany({
      where: {
        judgeAssignments: {
          some: { competitionId }
        }
      },
      include: {
        judgeAssignments: {
          where: { competitionId },
          include: {
            competition: {
              include: {
                participants: {
                  where: { isActive: true, isDisqualified: false }
                }
              }
            }
          }
        }
      }
    })

    const progress = []

    for (const judge of judges) {
      for (const assignment of judge.judgeAssignments) {
        const totalParticipants = assignment.competition.participants.length
        const scoredParticipants = await db.score.count({
          where: {
            competitionId,
            judgeId: judge.id
          },
          distinct: ['participantId']
        })

        progress.push({
          judgeId: judge.id,
          judgeName: judge.name,
          judgeField: assignment.judgeField,
          totalParticipants,
          scoredParticipants,
          progressPercentage: totalParticipants > 0 ? (scoredParticipants / totalParticipants) * 100 : 0
        })
      }
    }

    return progress
  }

  static async canJudgeScore(
    competitionId: string,
    participantId: string,
    judgeId: string
  ): Promise<boolean> {
    // Check if participant is current and not finished
    const participant = await db.participant.findFirst({
      where: {
        id: participantId,
        competitionId,
        isCurrent: true,
        finishedAt: null,
        isActive: true,
        isDisqualified: false
      }
    })

    if (!participant) {
      return false
    }

    // Check if judge is assigned to this competition
    const judgeAssignment = await db.judgeAssignment.findFirst({
      where: {
        competitionId,
        userId: judgeId
      }
    })

    if (!judgeAssignment) {
      return false
    }

    return true
  }

  static async validateCriteriaWeights(competitionId: string): Promise<{
    isValid: boolean
    errors: string[]
  }> {
    const criteria = await db.criteria.findMany({
      where: { competitionId },
      include: {
        judgeAssignment: true
      }
    })

    const judgeAssignments = await db.judgeAssignment.findMany({
      where: { competitionId },
      include: {
        criteria: true
      }
    })

    const errors: string[] = []

    // Check weight totals per judge
    for (const assignment of judgeAssignments) {
      const assignmentCriteria = criteria.filter(c => c.judgeAssignmentId === assignment.id)
      const totalWeight = assignmentCriteria.reduce((sum, c) => sum + c.weight, 0)
      
      if (Math.abs(totalWeight - 100) > 0.01) {
        errors.push(`Judge ${assignment.userId} (${assignment.judgeField}) has total weight ${totalWeight}%, expected 100%`)
      }
    }

    // Check for criteria without judge assignment
    const unassignedCriteria = criteria.filter(c => !c.judgeAssignmentId)
    if (unassignedCriteria.length > 0) {
      errors.push(`${unassignedCriteria.length} criteria are not assigned to any judge`)
    }

    return {
      isValid: errors.length === 0,
      errors
    }
  }
}