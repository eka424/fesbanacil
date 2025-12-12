'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Trophy, Medal, Award } from 'lucide-react'

interface Competition {
  id: string
  name: string
  description: string
}

interface RankingItem {
  rank: number
  participant: {
    id: string
    fullName: string
    orderNumber: number
    institution?: string
  }
  finalScore: number
  totalAllJudges: number
  totalPenalty: number
}

export default function PublicRankingPage() {
  const [competitions, setCompetitions] = useState<Competition[]>([])
  const [selectedCompetition, setSelectedCompetition] = useState<string>('')
  const [ranking, setRanking] = useState<RankingItem[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    // Fetch active competitions
    fetch('/api/competitions')
      .then(res => res.json())
      .then(data => {
        const activeCompetitions = data.filter((comp: Competition) => comp.isActive)
        setCompetitions(activeCompetitions)
        if (activeCompetitions.length > 0) {
          setSelectedCompetition(activeCompetitions[0].id)
        }
      })
      .catch(console.error)
  }, [])

  useEffect(() => {
    if (selectedCompetition) {
      fetchRanking()
      // Auto-refresh every 30 seconds
      const interval = setInterval(fetchRanking, 30000)
      return () => clearInterval(interval)
    }
  }, [selectedCompetition])

  const fetchRanking = () => {
    if (!selectedCompetition) return

    setLoading(true)
    fetch(`/api/competitions/${selectedCompetition}/ranking`)
      .then(res => res.json())
      .then(data => {
        setRanking(data.ranking || [])
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Trophy className="h-5 w-5 text-yellow-500" />
    if (rank === 2) return <Medal className="h-5 w-5 text-gray-400" />
    if (rank === 3) return <Award className="h-5 w-5 text-amber-600" />
    return <span className="h-5 w-5 flex items-center justify-center text-sm font-medium">{rank}</span>
  }

  const selectedCompetitionData = competitions.find(c => c.id === selectedCompetition)

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Competition Rankings
          </h1>
          <p className="text-lg text-gray-600 mb-6">
            Live scoring results and rankings
          </p>

          <div className="max-w-md mx-auto">
            <Select value={selectedCompetition} onValueChange={setSelectedCompetition}>
              <SelectTrigger>
                <SelectValue placeholder="Select a competition" />
              </SelectTrigger>
              <SelectContent>
                {competitions.map((competition) => (
                  <SelectItem key={competition.id} value={competition.id}>
                    {competition.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {selectedCompetitionData && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-6 w-6" />
                {selectedCompetitionData.name}
              </CardTitle>
              <CardDescription>
                {selectedCompetitionData.description}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-600">
                  Last updated: {new Date().toLocaleTimeString()}
                </div>
                <Button onClick={fetchRanking} disabled={loading} variant="outline" size="sm">
                  {loading ? 'Refreshing...' : 'Refresh'}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {ranking.length > 0 ? (
          <Card>
            <CardHeader>
              <CardTitle>Current Rankings</CardTitle>
              <CardDescription>
                Live scoring results - Auto-refreshes every 30 seconds
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-16">Rank</TableHead>
                      <TableHead className="w-16">Order</TableHead>
                      <TableHead>Participant</TableHead>
                      <TableHead>Institution</TableHead>
                      <TableHead className="text-right">Base Score</TableHead>
                      <TableHead className="text-right">Penalty</TableHead>
                      <TableHead className="text-right font-semibold">Final Score</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {ranking.map((item) => (
                      <TableRow key={item.participant.id}>
                        <TableCell>
                          <div className="flex items-center justify-center">
                            {getRankIcon(item.rank)}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">#{item.participant.orderNumber}</Badge>
                        </TableCell>
                        <TableCell className="font-medium">
                          {item.participant.fullName}
                        </TableCell>
                        <TableCell className="text-gray-600">
                          {item.participant.institution || '-'}
                        </TableCell>
                        <TableCell className="text-right">
                          {item.totalAllJudges.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-right text-red-600">
                          -{item.totalPenalty.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-right font-bold text-lg">
                          {item.finalScore.toFixed(2)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="text-center py-12">
              <Trophy className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No rankings available
              </h3>
              <p className="text-gray-600">
                {selectedCompetition 
                  ? 'Rankings will appear once scoring begins.'
                  : 'Please select a competition to view rankings.'
                }
              </p>
            </CardContent>
          </Card>
        )}

        <div className="mt-8 text-center text-sm text-gray-500">
          <p>Rankings are calculated based on judge scores minus any penalties.</p>
          <p>Final Score = (Sum of all weighted judge scores) - (Total penalties)</p>
        </div>
      </div>
    </div>
  )
}