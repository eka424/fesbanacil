'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useAuth } from '@/contexts/AuthContext'
import {
  LayoutDashboard,
  Users,
  Trophy,
  Gavel,
  Settings,
  LogOut,
  FileText,
  TrendingUp,
  MessageSquare
} from 'lucide-react'

const navigation = [
  {
    name: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
    roles: ['admin', 'committee', 'judge']
  },
  {
    name: 'Competitions',
    href: '/dashboard/competitions',
    icon: Trophy,
    roles: ['admin']
  },
  {
    name: 'Participants',
    href: '/dashboard/participants',
    icon: Users,
    roles: ['admin', 'committee']
  },
  {
    name: 'Scoring',
    href: '/dashboard/scoring',
    icon: Gavel,
    roles: ['judge']
  },
  {
    name: 'Penalties',
    href: '/dashboard/penalties',
    icon: FileText,
    roles: ['committee']
  },
  {
    name: 'Comments',
    href: '/dashboard/comments',
    icon: MessageSquare,
    roles: ['committee']
  },
  {
    name: 'Monitoring',
    href: '/dashboard/monitoring',
    icon: TrendingUp,
    roles: ['admin', 'committee']
  },
  {
    name: 'Users',
    href: '/dashboard/users',
    icon: Settings,
    roles: ['admin']
  }
]

export function Sidebar() {
  const pathname = usePathname()
  const { user, logout } = useAuth()

  const filteredNavigation = navigation.filter(item =>
    user?.roles.some(role => item.roles.includes(role))
  )

  return (
    <div className="flex h-full w-64 flex-col bg-gray-50 border-r">
      <div className="flex h-16 items-center px-6 border-b">
        <h1 className="text-xl font-semibold text-gray-900">
          Judging System
        </h1>
      </div>
      
      <ScrollArea className="flex-1 px-4 py-4">
        <nav className="space-y-2">
          {filteredNavigation.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link key={item.name} href={item.href}>
                <Button
                  variant={isActive ? 'default' : 'ghost'}
                  className={cn(
                    'w-full justify-start',
                    isActive && 'bg-primary text-primary-foreground'
                  )}
                >
                  <item.icon className="mr-3 h-4 w-4" />
                  {item.name}
                </Button>
              </Link>
            )
          })}
        </nav>
      </ScrollArea>

      <div className="p-4 border-t">
        <div className="space-y-2">
          <div className="px-3 py-2 text-sm text-gray-600">
            <div className="font-medium">{user?.name}</div>
            <div className="text-xs">{user?.email}</div>
            <div className="text-xs capitalize">
              {user?.roles.join(', ')}
            </div>
          </div>
          <Button
            variant="ghost"
            className="w-full justify-start"
            onClick={logout}
          >
            <LogOut className="mr-3 h-4 w-4" />
            Logout
          </Button>
        </div>
      </div>
    </div>
  )
}