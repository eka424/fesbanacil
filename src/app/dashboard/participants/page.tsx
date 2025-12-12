'use client'

import { useState, useEffect } from 'react'
import { DashboardLayout } from '@/components/DashboardLayout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Users, Plus, Play, Pause, CheckCircle, XCircle } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'

interface Competition {
  id: string
  name: string
  isActive: boolean
}

interface Participant {
  id: string
  fullName: string
  orderNumber: number
  institution?: string
  isActive: boolean
  isDisqualified: boolean
  isCurrent: boolean
  finishedAt?: string
  scores: { id: string }[]
  penalties: { id: string; value: number }[]
}

export default function ParticipantsPage() {
  const [competitions, setCompetitions] = useState<Competition[]>([])
  const [selectedCompetition, setSelectedCompetition] = useState<string>('')
  const [participants, setParticipants] = useState<Participant[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [formData, setFormData] = useState({
    fullName: '',
    orderNumber: '',
    institution: ''
  })
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const { token } = useAuth()

  useEffect(() => {
    fetchCompetitions()
  }, [])

  useEffect(() => {
    if (selectedCompetition) {
      fetchParticipants()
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

  const fetchParticipants = async () => {
    if (!selectedCompetition) return

    try {
      const response = await fetch(`/api/competitions/${selectedCompetition}/participants`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      if (response.ok) {
        const data = await response.json()
        setParticipants(data)
      }
    } catch (error) {
      console.error('Failed to fetch participants:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const response = await fetch(`/api/competitions/${selectedCompetition}/participants`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          fullName: formData.fullName,
          orderNumber: parseInt(formData.orderNumber),
          institution: formData.institution
        })
      })

      if (response.ok) {
        setShowCreateDialog(false)
        setFormData({ fullName: '', orderNumber: '', institution: '' })
        fetchParticipants()
        setMessage({ type: 'success', text: 'Participant added successfully!' })
      } else {
        const error = await response.json()
        setMessage({ type: 'error', text: error.error || 'Failed to add participant' })
      }
    } catch (error) {
      console.error('Failed to add participant:', error)
      setMessage({ type: 'error', text: 'Failed to add participant' })
    }
  }

  const setCurrent = async (participantId: string) => {
    try {
      // First, unset current for all participants
      await fetch(`/api/competitions/${selectedCompetition}/participants/set-current`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ participantId })
      })

      fetchParticipants()
      setMessage({ type: 'success', text: 'Current participant updated!' })
    } catch (error) {
      console.error('Failed to set current participant:', error)
      setMessage({ type: 'error', text: 'Failed to update current participant' })
    }
  }

  const markFinished = async (participantId: string) => {
    try {
      const response = await fetch(`/api/competitions/${selectedCompetition}/participants/${participantId}/finish`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (response.ok) {
        fetchParticipants()
        setMessage({ type: 'success', text: 'Participant marked as finished!' })
      }
    } catch (error) {
      console.error('Failed to mark participant as finished:', error)
      setMessage({ type: 'error', text: 'Failed to update participant status' })
    }
  }

  const toggleDisqualified = async (participantId: string, isDisqualified: boolean) => {
    try {
      const response = await fetch(`/api/competitions/${selectedCompetition}/participants/${participantId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ isDisqualified: !isDisqualified })
      })

      if (response.ok) {
        fetchParticipants()
        setMessage({ type: 'success', text: `Participant ${!isDisqualified ? 'disqualified' : 'reinstated'}!` })
      }
    } catch (error) {
      console.error('Failed to update participant status:', error)
      setMessage({ type: 'error', text: 'Failed to update participant status' })
    }
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading participants...</div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Participants</h1>
            <p className="text-gray-600">Manage participants and control competition flow</p>
          </div>
          
          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Participant
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Participant</DialogTitle>
                <DialogDescription>
                  Add a new participant to the competition
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input
                    id="fullName"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="orderNumber">Order Number</Label>
                  <Input
                    id="orderNumber"
                    type="number"
                    value={formData.orderNumber}
                    onChange={(e) => setFormData({ ...formData, orderNumber: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="institution">Institution (Optional)</Label>
                  <Input
                    id="institution"
                    value={formData.institution}
                    onChange={(e) => setFormData({ ...formData, institution: e.target.value })}
                  />
                </div>
                <div className="flex justify-end space-x-2">
                  <Button type="button" variant="outline" onClick={() => setShowCreateDialog(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">Add Participant</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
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

        {message && (
          <Alert variant={message.type === 'error' ? 'destructive' : 'default'}>
            <AlertDescription>{message.text}</AlertDescription>
          </Alert>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Participant List
            </CardTitle>
            <CardDescription>
              Manage participants and control the competition flow
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Institution</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Progress</TableHead>
                    <TableHead>Penalties</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {participants.map((participant) => (
                    <TableRow key={participant.id}>
                      <TableCell>
                        <Badge variant="outline">#{participant.orderNumber}</Badge>
                      </TableCell>
                      <TableCell className="font-medium">{participant.fullName}</TableCell>
                      <TableCell>{participant.institution || '-'}</TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <Badge variant={participant.isCurrent ? 'default' : 'secondary'}>
                            {participant.isCurrent ? 'Current' : 'Waiting'}
                          </Badge>
                          {participant.isDisqualified && (
                            <Badge variant="destructive">Disqualified</Badge>
                          )}
                          {participant.finishedAt && (
                            <Badge variant="outline">Finished</Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div>Scores: {participant.scores.length}</div>
                          {participant.finishedAt && (
                            <div className="text-green-600">✓ Completed</div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          {participant.penalties.length > 0 ? (
                            <div className="text-red-600">
                              -{participant.penalties.reduce((sum, p) => sum + p.value, 0)} points
                            </div>
                          ) : (
                            <div className="text-gray-500">None</div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          {!participant.isCurrent && !participant.finishedAt && !participant.isDisqualified && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setCurrent(participant.id)}
                            >
                              <Play className="h-4 w-4" />
                            </Button>
                          )}
                          {participant.isCurrent && !participant.finishedAt && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => markFinished(participant.id)}
                            >
                              <CheckCircle className="h-4 w-4" />
                            </Button>
                          )}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => toggleDisqualified(participant.id, participant.isDisqualified)}
                          >
                            <XCircle className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}