import { NextRequest, NextResponse } from 'next/server'
import { AuthService, withAuth } from '@/lib/auth'

async function handler(req: NextRequest) {
  try {
    const user = await AuthService.getUserById(req.user!.userId)
    
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        roles: user.roles
      }
    })
  } catch (error) {
    console.error('Me error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export const GET = withAuth(handler)