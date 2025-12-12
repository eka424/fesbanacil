import { NextRequest, NextResponse } from 'next/server'
import { AuthService, type JWTPayload } from './auth'

export interface AuthenticatedRequest extends NextRequest {
  user?: JWTPayload
}

export function withAuth(handler: (req: AuthenticatedRequest) => Promise<NextResponse>) {
  return async (req: NextRequest) => {
    const authHeader = req.headers.get('authorization')
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const token = authHeader.substring(7)
    const payload = await AuthService.verifyToken(token)

    if (!payload) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 })
    }

    const authenticatedReq = req as AuthenticatedRequest
    authenticatedReq.user = payload

    return handler(authenticatedReq)
  }
}

export function withRoles(allowedRoles: string[]) {
  return function(handler: (req: AuthenticatedRequest) => Promise<NextResponse>) {
    return withAuth(async (req: AuthenticatedRequest) => {
      if (!req.user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
      }

      const hasRole = allowedRoles.some(role => req.user!.roles.includes(role))
      
      if (!hasRole) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
      }

      return handler(req)
    })
  }
}

export function withAdmin(handler: (req: AuthenticatedRequest) => Promise<NextResponse>) {
  return withRoles(['admin'])(handler)
}

export function withCommitteeOrAdmin(handler: (req: AuthenticatedRequest) => Promise<NextResponse>) {
  return withRoles(['committee', 'admin'])(handler)
}

export function withJudgeOrAdmin(handler: (req: AuthenticatedRequest) => Promise<NextResponse>) {
  return withRoles(['judge', 'admin'])(handler)
}