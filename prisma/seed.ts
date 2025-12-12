import { PrismaClient } from '@prisma/client'
import { AuthService } from '../src/lib/auth'

const prisma = new PrismaClient()

async function main() {
  console.log('Start seeding...')

  // Create roles
  const adminRole = await prisma.role.upsert({
    where: { name: 'admin' },
    update: {},
    create: { name: 'admin', description: 'System administrator' }
  })

  const committeeRole = await prisma.role.upsert({
    where: { name: 'committee' },
    update: {},
    create: { name: 'committee', description: 'Competition committee member' }
  })

  const judgeRole = await prisma.role.upsert({
    where: { name: 'judge' },
    update: {},
    create: { name: 'judge', description: 'Competition judge' }
  })

  console.log('Roles created')

  // Create users
  const adminUser = await AuthService.createUser({
    email: 'admin@example.com',
    name: 'Admin User',
    password: 'admin123',
    roleNames: ['admin']
  })

  const committeeUser = await AuthService.createUser({
    email: 'committee@example.com',
    name: 'Committee Member',
    password: 'committee123',
    roleNames: ['committee']
  })

  const judgeUser1 = await AuthService.createUser({
    email: 'judge@example.com',
    name: 'Judge One',
    password: 'judge123',
    roleNames: ['judge']
  })

  const judgeUser2 = await AuthService.createUser({
    email: 'judge2@example.com',
    name: 'Judge Two',
    password: 'judge123',
    roleNames: ['judge']
  })

  console.log('Users created')

  // Create a sample competition
  const competition = await prisma.competition.create({
    data: {
      name: 'Singing Competition 2024',
      description: 'Annual singing competition with multiple categories',
      startsAt: new Date('2024-01-01T09:00:00Z'),
      endsAt: new Date('2024-01-01T18:00:00Z'),
      isActive: true
    }
  })

  console.log('Competition created')

  // Create judge assignments
  await prisma.judgeAssignment.createMany({
    data: [
      {
        competitionId: competition.id,
        userId: judgeUser1.id,
        judgeField: 'Vocal'
      },
      {
        competitionId: competition.id,
        userId: judgeUser2.id,
        judgeField: 'Technique'
      }
    ]
  })

  console.log('Judge assignments created')

  // Create criteria for each judge
  const judge1Assignment = await prisma.judgeAssignment.findFirst({
    where: { competitionId: competition.id, userId: judgeUser1.id }
  })

  const judge2Assignment = await prisma.judgeAssignment.findFirst({
    where: { competitionId: competition.id, userId: judgeUser2.id }
  })

  if (judge1Assignment) {
    await prisma.criteria.createMany({
      data: [
        {
          competitionId: competition.id,
          judgeAssignmentId: judge1Assignment.id,
          name: 'Pitch Accuracy',
          weight: 30.0,
          maxScore: 100
        },
        {
          competitionId: competition.id,
          judgeAssignmentId: judge1Assignment.id,
          name: 'Vocal Tone',
          weight: 35.0,
          maxScore: 100
        },
        {
          competitionId: competition.id,
          judgeAssignmentId: judge1Assignment.id,
          name: 'Expression',
          weight: 35.0,
          maxScore: 100
        }
      ]
    })
  }

  if (judge2Assignment) {
    await prisma.criteria.createMany({
      data: [
        {
          competitionId: competition.id,
          judgeAssignmentId: judge2Assignment.id,
          name: 'Technical Skill',
          weight: 40.0,
          maxScore: 100
        },
        {
          competitionId: competition.id,
          judgeAssignmentId: judge2Assignment.id,
          name: 'Stage Presence',
          weight: 30.0,
          maxScore: 100
        },
        {
          competitionId: competition.id,
          judgeAssignmentId: judge2Assignment.id,
          name: 'Song Choice',
          weight: 30.0,
          maxScore: 100
        }
      ]
    })
  }

  console.log('Criteria created')

  // Create sample participants
  const participants = await prisma.participant.createMany({
    data: [
      {
        competitionId: competition.id,
        fullName: 'Alice Johnson',
        orderNumber: 1,
        institution: 'Music Academy',
        isCurrent: true
      },
      {
        competitionId: competition.id,
        fullName: 'Bob Smith',
        orderNumber: 2,
        institution: 'Conservatory of Arts'
      },
      {
        competitionId: competition.id,
        fullName: 'Carol Davis',
        orderNumber: 3,
        institution: 'University of Music'
      },
      {
        competitionId: competition.id,
        fullName: 'David Wilson',
        orderNumber: 4,
        institution: 'Arts Institute'
      },
      {
        competitionId: competition.id,
        fullName: 'Emma Brown',
        orderNumber: 5,
        institution: 'Music School'
      }
    ]
  })

  console.log('Participants created')

  console.log('Seeding finished.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })