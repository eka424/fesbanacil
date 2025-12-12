'use client'

import { useAuth } from '@/contexts/AuthContext'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Trophy, Users, Gavel, BarChart3 } from 'lucide-react'

export default function Home() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (user && !loading) {
      router.push('/dashboard')
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    )
  }

  if (user) {
    return null // Will redirect to dashboard
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            Competition Judging System
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Professional judging and scoring platform for competitions. 
            Real-time rankings, comprehensive scoring criteria, and role-based access control.
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/login">
              <Button size="lg" className="px-8">
                Sign In
              </Button>
            </Link>
            <Link href="/ranking">
              <Button variant="outline" size="lg" className="px-8">
                View Rankings
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          <Card>
            <CardHeader className="text-center">
              <Trophy className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
              <CardTitle>Live Rankings</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-center">
                Real-time competition rankings with automatic updates and detailed score breakdowns
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="text-center">
              <Users className="h-12 w-12 text-blue-500 mx-auto mb-4" />
              <CardTitle>Role Management</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-center">
                Secure role-based access for Admins, Committee members, and Judges
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="text-center">
              <Gavel className="h-12 w-12 text-green-500 mx-auto mb-4" />
              <CardTitle>Fair Scoring</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-center">
                Weighted criteria system with penalty management and comment approval
              </CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="text-center">
              <BarChart3 className="h-12 w-12 text-purple-500 mx-auto mb-4" />
              <CardTitle>Analytics</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-center">
                Comprehensive monitoring and progress tracking for organizers
              </CardDescription>
            </CardContent>
          </Card>
        </div>

        <div className="text-center">
          <Card className="max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle>System Features</CardTitle>
              <CardDescription>
                Built for professional competition management
              </CardDescription>
            </CardHeader>
            <CardContent className="text-left space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold mb-2">For Administrators:</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Competition management</li>
                    <li>• User and role assignment</li>
                    <li>• System monitoring</li>
                    <li>• Export capabilities</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">For Committees:</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Participant flow control</li>
                    <li>• Penalty management</li>
                    <li>• Comment approval</li>
                    <li>• Progress monitoring</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">For Judges:</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Intuitive scoring interface</li>
                    <li>• Criteria-based evaluation</li>
                    <li>• Comment system</li>
                    <li>• Scoring history</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">For Public:</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Live ranking viewing</li>
                    <li>• Detailed score breakdowns</li>
                    <li>• Auto-refresh updates</li>
                    <li>• Professional presentation</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}