'use client'

import { useState, useEffect } from 'react'
import { DashboardLayout } from '@/components/DashboardLayout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Gavel, User, Save, CheckCircle } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'

interface Competition {
  id: string
  name: string
  description?: string
  isActive: boolean
}

interface Participant {
  id: string
  fullName: string
  orderNumber: number
  institution?: string
  isCurrent: boolean
  finishedAt?: string
}

interface Criteria {
  id: string
  name: string
  maxScore: number
  weight: number
}

interface ScoreBreakdown {
  judgeId: string
  judgeName: string
  judgeField: string
  criteria: Criteria[]
  subtotal: number
}

interface ParticipantScore {
  participant: Participant
  breakdowns: ScoreBreakdown[]
  totalAllJudges: number
  totalPenalty: number
  finalScore: number
}

export default function ScoringPage() {
  const [competitions, setCompetitions] = useState<Competition[]>([])
  const [selectedCompetition, setSelectedCompetition] = useState<string>('')
  const [currentParticipant, setCurrentParticipant] = useState<Participant | null>(null)
  const [criteria, setCriteria] = useState<Criteria[]>([])
  const [scores, setScores] = useState<{ criteriaId: string; score: number; note?: string }[]>([])
  const [comment, setComment] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const { token, user } = useAuth()

  useEffect(() => {
    fetchCompetitions()
  }, [])

  useEffect(() => {
    if (selectedCompetition) {
      fetchCurrentParticipant()
      fetchCriteria()
    }
  }, [selectedCompetition])

  const fetchCompetitions = async () => {
    try {
      const response = await fetch('/api/competitions', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      if (response.ok) {
        const data = await response.json()
        const activeCompetitions = data.filter((comp: Competition) => comp.isActive)
        setCompetitions(activeCompetitions)
        if (activeCompetitions.length > 0) {
          setSelectedCompetition(activeCompetitions[0].id)
        }
      }
    } catch (error) {
      console.error('Failed to fetch competitions:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchCurrentParticipant = async () => {
    if (!selectedCompetition) return

    try {
      const response = await fetch(`/api/competitions/${selectedCompetition}/participants`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      if (response.ok) {
        const data = await response.json()
        const current = data.find((p: Participant) => p.isCurrent)
        setCurrentParticipant(current || null)
        
        if (current) {
          fetchExistingScores(current.id)
        }
      }
    } catch (error) {
      console.error('Failed to fetch participants:', error)
    }
  }

  const fetchCriteria = async () => {
    if (!selectedCompetition) return

    try {
      const response = await fetch(`/api/competitions/${selectedCompetition}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      if (response.ok) {
        const data = await response.json()
        const judgeCriteria = data.criteria.filter((c: any) => 
          c.judgeAssignment?.userId === user?.userId
        )
        setCriteria(judgeCriteria)
        setScores(judgeCriteria.map((c: Criteria) => ({
          criteriaId: c.id,
          score: 0,
          note: ''
        })))
      }
    } catch (error) {
      console.error('Failed to fetch criteria:', error)
    }
  }

  const fetchExistingScores = async (participantId: string) => {
    if (!selectedCompetition) return

    try {
      const response = await fetch(`/api/competitions/${selectedCompetition}/score?participantId=${participantId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      if (response.ok) {
        const data: ParticipantScore = await response.json()
        const myBreakdown = data.breakdowns.find(b => b.judgeId === user?.userId)
        
        if (myBreakdown) {
          setScores(myBreakdown.criteria.map(c => ({
            criteriaId: c.id,
            score: c.score,
            note: ''
          })))
        }
      }
    } catch (error) {
      console.error('Failed to fetch existing scores:', error)
    }
  }

  const handleScoreChange = (criteriaId: string, score: number) => {
    setScores(prev => prev.map(s => 
      s.criteriaId === criteriaId ? { ...s, score } : s
    ))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentParticipant || !selectedCompetition) return

    setSaving(true)
    setMessage(null)

    try {
      const response = await fetch(`/api/competitions/${selectedCompetition}/score`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          participantId: currentParticipant.id,
          scores,
          comment
        })
      })

      if (response.ok) {
        setMessage({ type: 'success', text: 'Scores saved successfully!' })
      } else {
        const error = await response.json()
        setMessage({ type: 'error', text: error.error || 'Failed to save scores' })
      }
    } catch (error) {
      console.error('Failed to save scores:', error)
      setMessage({ type: 'error', text: 'Failed to save scores' })
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading scoring interface...</div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Scoring</h1>
          <p className="text-gray-600">Rate participants based on your assigned criteria</p>
        </div>

        {competitions.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Select Competition</CardTitle>
            </CardHeader>
            <CardContent>
              <select
                value={selectedCompetition}
                onChange={(e) => setSelectedCompetition(e.target.value)}
                className="w-full p-2 border rounded-md"
              >
                {competitions.map((comp) => (
                  <option key={comp.id} value={comp.id}>
                    {comp.name}
                  </option>
                ))}
              </select>
            </CardContent>
          </Card>
        )}

        {currentParticipant ? (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Current Participant
              </CardTitle>
              <CardDescription>
                Participant currently being judged
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center gap-4">
                  <Badge variant="outline">#{currentParticipant.orderNumber}</Badge>
                  <div>
                    <div className="font-semibold text-lg">{currentParticipant.fullName}</div>
                    {currentParticipant.institution && (
                      <div className="text-gray-600">{currentParticipant.institution}</div>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Alert>
            <Gavel className="h-4 w-4" />
            <AlertDescription>
              No participant is currently being judged. Please wait for the committee to set the current participant.
            </AlertDescription>
          </Alert>
        )}

        {currentParticipant && criteria.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Scoring Criteria</CardTitle>
              <CardDescription>
                Rate the participant on each criteria
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {criteria.map((criterion) => {
                  const scoreData = scores.find(s => s.criteriaId === criterion.id)
                  return (
                    <div key={criterion.id} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <Label className="font-medium">{criterion.name}</Label>
                        <div className="text-sm text-gray-600">
                          Weight: {criterion.weight}% | Max: {criterion.maxScore}
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <Input
                          type="number"
                          min="0"
                          max={criterion.maxScore}
                          step="0.1"
                          value={scoreData?.score || 0}
                          onChange={(e) => handleScoreChange(criterion.id, parseFloat(e.target.value) || 0)}
                          className="w-32"
                        />
                        <span className="text-sm text-gray-600">
                          out of {criterion.maxScore}
                        </span>
                      </div>
                    </div>
                  )
                })}

                <div className="space-y-2">
                  <Label htmlFor="comment">Comments (Optional)</Label>
                  <Textarea
                    id="comment"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Add your comments about this participant..."
                    rows={4}
                  />
                </div>

                {message && (
                  <Alert variant={message.type === 'error' ? 'destructive' : 'default'}>
                    <CheckCircle className="h-4 w-4" />
                    <AlertDescription>{message.text}</AlertDescription>
                  </Alert>
                )}

                <Button type="submit" disabled={saving} className="w-full">
                  <Save className="h-4 w-4 mr-2" />
                  {saving ? 'Saving...' : 'Save Scores'}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {currentParticipant && criteria.length === 0 && (
          <Alert>
            <Gavel className="h-4 w-4" />
            <AlertDescription>
              No criteria have been assigned to you for this competition. Please contact the administrator.
            </AlertDescription>
          </Alert>
        )}
      </div>
    </DashboardLayout>
  )
}