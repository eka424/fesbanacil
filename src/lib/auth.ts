import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { db } from './db'
import type { User, Role } from '@prisma/client'

export interface AuthUser extends User {
  roles: Role[]
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface JWTPayload {
  userId: string
  email: string
  roles: string[]
}

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d'

export class AuthService {
  static async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 12)
  }

  static async verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword)
  }

  static async generateToken(user: AuthUser): Promise<string> {
    const payload: JWTPayload = {
      userId: user.id,
      email: user.email,
      roles: user.roles.map(role => role.name)
    }

    return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })
  }

  static async verifyToken(token: string): Promise<JWTPayload | null> {
    try {
      return jwt.verify(token, JWT_SECRET) as JWTPayload
    } catch (error) {
      return null
    }
  }

  static async login(credentials: LoginCredentials): Promise<{ user: AuthUser; token: string } | null> {
    const user = await db.user.findUnique({
      where: { email: credentials.email, isActive: true },
      include: { roles: { include: { role: true } } }
    })

    if (!user) {
      return null
    }

    const isValidPassword = await this.verifyPassword(credentials.password, user.passwordHash)
    if (!isValidPassword) {
      return null
    }

    const authUser: AuthUser = {
      ...user,
      roles: user.roleUsers.map(ru => ru.role)
    }

    const token = await this.generateToken(authUser)

    return { user: authUser, token }
  }

  static async getUserById(userId: string): Promise<AuthUser | null> {
    const user = await db.user.findUnique({
      where: { id: userId, isActive: true },
      include: { roles: { include: { role: true } } }
    })

    if (!user) {
      return null
    }

    return {
      ...user,
      roles: user.roleUsers.map(ru => ru.role)
    }
  }

  static async createUser(data: {
    email: string
    name: string
    password: string
    roleNames: string[]
    phone?: string
  }): Promise<AuthUser> {
    const passwordHash = await this.hashPassword(data.password)

    const user = await db.user.create({
      data: {
        email: data.email,
        name: data.name,
        passwordHash,
        phone: data.phone,
        roleUsers: {
          create: data.roleNames.map(roleName => ({
            role: {
              connectOrCreate: {
                where: { name: roleName },
                create: { name: roleName, description: `${roleName} role` }
              }
            }
          }))
        }
      },
      include: { roles: { include: { role: true } } }
    })

    return {
      ...user,
      roles: user.roleUsers.map(ru => ru.role)
    }
  }

  static hasRole(user: AuthUser, roleName: string): boolean {
    return user.roles.some(role => role.name === roleName)
  }

  static hasAnyRole(user: AuthUser, roleNames: string[]): boolean {
    return roleNames.some(roleName => this.hasRole(user, roleName))
  }
}