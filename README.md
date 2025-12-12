# Competition Judging System

A comprehensive, production-ready web application for managing competition judging and scoring with real-time rankings.

## 🏆 Features

### Role-Based Access Control
- **Admin**: Complete system management, competitions, users, monitoring
- **Committee**: Participant flow control, penalties, comment approval
- **Judge**: Scoring interface with criteria-based evaluation
- **Public**: Live rankings and detailed score viewing

### Core Functionality
- ✅ Real-time scoring and ranking
- ✅ Weighted criteria system
- ✅ Penalty management
- ✅ Judge comment approval workflow
- ✅ Progress monitoring
- ✅ Professional UI/UX with responsive design
- ✅ Auto-refreshing public rankings

## 🛠 Technology Stack

### Backend
- **Framework**: Next.js 15 with App Router
- **Database**: MySQL with Prisma ORM
- **Authentication**: JWT with role-based access control
- **API**: RESTful API with middleware protection

### Frontend
- **UI Framework**: React 19 with TypeScript
- **Styling**: Tailwind CSS 4
- **Components**: shadcn/ui component library
- **State Management**: React Context + Zustand
- **Icons**: Lucide React

### DevOps
- **Containerization**: Docker + Docker Compose
- **Database**: MySQL 8.0
- **Environment**: Node.js 18 Alpine

## 📊 Database Schema

### Core Entities
- **Users**: Authentication and role management
- **Roles**: RBAC system (admin, committee, judge)
- **Competitions**: Event management with timing
- **Participants**: Contestants with order tracking
- **JudgeAssignments**: Judge-to-competition mapping
- **Criteria**: Scoring criteria with weights
- **Scores**: Individual judge scores
- **Penalties**: Point deductions with reasons
- **JudgeComments**: Public comments with approval

### Key Relationships
- Users → Roles (Many-to-Many)
- Competitions → Participants (One-to-Many)
- Competitions → JudgeAssignments (One-to-Many)
- Participants → Scores (One-to-Many)
- Participants → Penalties (One-to-Many)

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MySQL 8.0+
- Docker (optional)

### Local Development

1. **Clone and Install**
   ```bash
   git clone <repository-url>
   cd competition-judging-system
   npm install
   ```

2. **Environment Setup**
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your database credentials
   ```

3. **Database Setup**
   ```bash
   # Generate Prisma client
   npm run db:generate
   
   # Push schema to database
   npm run db:push
   
   # Seed with sample data
   npx tsx prisma/seed.ts
   ```

4. **Start Development Server**
   ```bash
   npm run dev
   ```

5. **Access Application**
   - Frontend: http://localhost:3000
   - Public Rankings: http://localhost:3000/ranking

### Docker Deployment

1. **Using Docker Compose**
   ```bash
   docker-compose up -d
   ```

2. **Initialize Database**
   ```bash
   # Run database migrations
   docker-compose exec app npm run db:push
   
   # Seed data
   docker-compose exec app npx tsx prisma/seed.ts
   ```

## 👤 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@example.com | admin123 |
| Committee | committee@example.com | committee123 |
| Judge | judge@example.com | judge123 |

## 📱 User Interfaces

### Admin Dashboard
- Competition management (CRUD)
- User management and role assignment
- Judge assignment to competitions
- Criteria setup and weight validation
- System monitoring and analytics
- Export functionality

### Committee Dashboard
- Participant flow management
- Current participant control
- Penalty issuance and management
- Judge comment approval
- Progress monitoring matrix

### Judge Dashboard
- Assigned competitions list
- Current participant scoring
- Criteria-based scoring interface
- Scoring history
- Comment system

### Public Interface
- Competition selection
- Live ranking tables
- Auto-refresh every 30 seconds
- Professional score breakdowns
- Mobile-responsive design

## 🔒 Security Features

- JWT-based authentication
- Role-based access control (RBAC)
- API route protection with middleware
- Input validation and sanitization
- SQL injection prevention (Prisma ORM)
- XSS protection (React)
- CSRF protection considerations

## 📈 Scoring Algorithm

### Score Calculation
1. **Individual Criteria Score**: `(score / max_score) * weight`
2. **Judge Subtotal**: Sum of all weighted criteria per judge
3. **Total All Judges**: Sum of all judge subtotals
4. **Final Score**: `total_all_judges - total_penalties`

### Weight Validation
- Each judge's criteria must total 100%
- Automatic validation in admin panel
- Prevents scoring with invalid weights

## 🔄 Real-time Features

- **Public Rankings**: Auto-refresh every 30 seconds
- **Judge Progress**: Real-time progress tracking
- **Current Participant**: Live status updates
- **Score Updates**: Immediate reflection in rankings

## 📋 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Competitions
- `GET /api/competitions` - List competitions
- `POST /api/competitions` - Create competition
- `GET /api/competitions/[id]` - Get competition details
- `PUT /api/competitions/[id]` - Update competition
- `DELETE /api/competitions/[id]` - Delete competition

### Participants
- `GET /api/competitions/[id]/participants` - List participants
- `POST /api/competitions/[id]/participants` - Add participant
- `PUT /api/competitions/[id]/participants/[id]` - Update participant

### Scoring
- `GET /api/competitions/[id]/score` - Get scores
- `POST /api/competitions/[id]/score` - Submit scores

### Rankings
- `GET /api/competitions/[id]/ranking` - Public rankings

### Penalties
- `GET /api/competitions/[id]/penalties` - List penalties
- `POST /api/competitions/[id]/penalties` - Add penalty

## 🎯 Business Rules

### Scoring Rules
- Only current participants can be scored
- Scores are locked when participant is finished
- Judges can only score assigned criteria
- Weight totals must equal 100% per judge

### Flow Control
- Only one participant can be "current" at a time
- Finished participants cannot be scored
- Disqualified participants are excluded from rankings

### Comment Rules
- Judge comments require committee approval
- Only approved comments are public
- Comments link to specific participants

## 🐳 Docker Configuration

### Multi-stage Build
- **Base**: Node.js Alpine
- **Deps**: Install dependencies
- **Builder**: Build Next.js application
- **Runner**: Production image with minimal footprint

### Services
- **app**: Next.js application (port 3000)
- **mysql**: MySQL 8.0 database (port 3306)
- **Network**: Private bridge network

## 🔧 Configuration

### Environment Variables
```env
# Database
DATABASE_URL="mysql://username:password@localhost:3306/judging_system"

# JWT
JWT_SECRET="your-super-secret-jwt-key"
JWT_EXPIRES_IN="7d"

# Next.js
NEXTAUTH_URL="http://localhost:3000"
NODE_ENV="development"
```

## 📊 Monitoring & Analytics

### Admin Metrics
- Active competitions count
- Total participants per competition
- Judge assignment status
- Scoring completion rates
- System usage statistics

### Committee Metrics
- Participant flow progress
- Penalty issuance tracking
- Comment approval queue
- Judge completion matrix

## 🚀 Production Deployment

### Requirements
- Docker & Docker Compose
- MySQL database
- SSL certificate (recommended)
- Reverse proxy (nginx/Apache)

### Steps
1. **Setup Environment**
   ```bash
   cp .env.example .env
   # Configure production values
   ```

2. **Deploy with Docker**
   ```bash
   docker-compose -f docker-compose.yml --env-file .env up -d
   ```

3. **Initialize Database**
   ```bash
   docker-compose exec app npm run db:push
   docker-compose exec app npx tsx prisma/seed.ts
   ```

4. **Setup Reverse Proxy** (nginx example)
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;
       
       location / {
           proxy_pass http://localhost:3000;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
       }
   }
   ```

## 🧪 Testing

### Manual Testing Checklist
- [ ] User login for all roles
- [ ] Competition CRUD operations
- [ ] Participant management
- [ ] Judge scoring workflow
- [ ] Penalty management
- [ ] Comment approval
- [ ] Public ranking display
- [ ] Real-time updates
- [ ] Mobile responsiveness

### Load Testing
- Concurrent user handling
- Database query optimization
- API response times
- Memory usage monitoring

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review demo credentials and setup

---

**Built with ❤️ for professional competition management**