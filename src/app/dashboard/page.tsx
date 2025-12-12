'use client'

import { useAuth } from '@/contexts/AuthContext'
import { DashboardLayout } from '@/components/DashboardLayout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Trophy, Users, Gavel, TrendingUp } from 'lucide-react'

export default function DashboardPage() {
  const { user } = useAuth()

  const isAdmin = user?.roles.includes('admin')
  const isCommittee = user?.roles.includes('committee')
  const isJudge = user?.roles.includes('judge')

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">
            Welcome back, {user?.name}!
          </p>
        </div>

        {isAdmin && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Active Competitions
                </CardTitle>
                <Trophy className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">3</div>
                <p className="text-xs text-muted-foreground">
                  +1 from last month
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Participants
                </CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">45</div>
                <p className="text-xs text-muted-foreground">
                  Across all competitions
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Active Judges
                </CardTitle>
                <Gavel className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">12</div>
                <p className="text-xs text-muted-foreground">
                  Assigned to competitions
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Completion Rate
                </CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">68%</div>
                <p className="text-xs text-muted-foreground">
                  Scoring progress
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {isCommittee && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Current Participant</CardTitle>
                <CardDescription>
                  Participant currently being judged
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="text-lg font-semibold">John Doe</div>
                  <div className="text-sm text-gray-600">Order #5</div>
                  <div className="text-sm text-gray-600">University X</div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Penalties Today</CardTitle>
                <CardDescription>
                  Penalties issued today
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">3</div>
                <p className="text-xs text-muted-foreground">
                  Total penalty points: 15
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Pending Comments</CardTitle>
                <CardDescription>
                  Judge comments awaiting approval
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">8</div>
                <p className="text-xs text-muted-foreground">
                  From 3 judges
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {isJudge && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Current Scoring</CardTitle>
                <CardDescription>
                  Participant ready for scoring
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="text-lg font-semibold">Jane Smith</div>
                  <div className="text-sm text-gray-600">Order #6</div>
                  <div className="text-sm text-gray-600">University Y</div>
                  <div className="mt-4">
                    <div className="text-sm font-medium">Your Field: Vocal</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Your Progress</CardTitle>
                <CardDescription>
                  Scoring progress today
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">8/12</div>
                <p className="text-xs text-muted-foreground">
                  Participants scored today
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>
              Common tasks based on your role
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {isAdmin && (
                <>
                  <a
                    href="/dashboard/competitions"
                    className="p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <h3 className="font-medium">Manage Competitions</h3>
                    <p className="text-sm text-gray-600">Create and edit competitions</p>
                  </a>
                  <a
                    href="/dashboard/users"
                    className="p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <h3 className="font-medium">User Management</h3>
                    <p className="text-sm text-gray-600">Add users and assign roles</p>
                  </a>
                  <a
                    href="/dashboard/monitoring"
                    className="p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <h3 className="font-medium">Monitoring</h3>
                    <p className="text-sm text-gray-600">View competition progress</p>
                  </a>
                </>
              )}
              
              {isCommittee && (
                <>
                  <a
                    href="/dashboard/participants"
                    className="p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <h3 className="font-medium">Manage Participants</h3>
                    <p className="text-sm text-gray-600">Control participant flow</p>
                  </a>
                  <a
                    href="/dashboard/penalties"
                    className="p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <h3 className="font-medium">Penalties</h3>
                    <p className="text-sm text-gray-600">Issue and manage penalties</p>
                  </a>
                  <a
                    href="/dashboard/comments"
                    className="p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <h3 className="font-medium">Approve Comments</h3>
                    <p className="text-sm text-gray-600">Review judge comments</p>
                  </a>
                </>
              )}
              
              {isJudge && (
                <>
                  <a
                    href="/dashboard/scoring"
                    className="p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <h3 className="font-medium">Score Participants</h3>
                    <p className="text-sm text-gray-600">Rate current participant</p>
                  </a>
                  <a
                    href="/dashboard/scoring/history"
                    className="p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <h3 className="font-medium">Scoring History</h3>
                    <p className="text-sm text-gray-600">View your past scores</p>
                  </a>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}