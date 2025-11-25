# Universal Backend Template

> **Production-ready NestJS backend template for any modern application in 2025-2026**

A comprehensive, generic, and fully-featured backend template built with NestJS, TypeScript, Prisma, PostgreSQL, Redis, and Docker. Perfect for e-commerce, SaaS, fintech, social apps, marketplaces, and any other modern web application.

---

## ✨ Features

### 🔐 Authentication & Authorization
- JWT access + refresh tokens
- Role-Based Access Control (RBAC)
- Permission-based authorization
- Social login placeholders (Google, GitHub)
- Password reset flow
- Email verification
- Session management

### 📁 File Management
- Local storage support
- S3/MinIO cloud storage
- File validation (size, type)
- Presigned URLs
- File metadata tracking

### 🔔 Multi-Channel Notifications
- In-app notifications
- Email (SendGrid/Nodemailer)
- SMS (Twilio)
- Push notifications (FCM) placeholder
- Notification templates
- Queue-based sending

### 🌐 Real-Time Communication
- WebSocket support (Socket.IO)
- Room management
- Redis adapter for scaling
- Authentication

### 📊 Monitoring & Logging
- Winston structured logging
- Daily rotating file logs
- Audit logging
- Health checks (Database, Redis, Queue)
- Request/Response logging

### 🚀 Performance & Scalability
- Redis caching
- BullMQ job queues
- Connection pooling
- Rate limiting (Redis-backed)
- Request timeout handling

### 🔒 Security
- Helmet security headers
- CORS configuration
- Environment validation (Joi)
- Global exception handling
- Soft delete support

### 🐳 DevOps Ready
- Docker & Docker Compose
- Multi-stage production Dockerfile
- Development Dockerfile with hot reload
- PostgreSQL, Redis, MinIO included
- Database UI (Adminer)
- Redis UI (Redis Commander)

### 📚 Documentation
- Swagger/OpenAPI documentation
- API versioning (/v1)
- Comprehensive inline comments

### 🧪 Testing
- Unit test examples
- E2E test examples
- Jest configuration

### 🌍 Internationalization
- Multi-language support (en, ar, fr)
- Translation files included

---

## 🚀 Quick Start (< 10 minutes)

### Prerequisites
- Node.js >= 20.0.0
- npm >= 10.0.0
- Docker & Docker Compose (optional but recommended)

### Option 1: Docker (Recommended)

```bash
# 1. Clone or copy the template
cd template/

# 2. Create environment file
cp .env.example .env

# 3. Update JWT secrets in .env (REQUIRED)
# Edit .env and set JWT_SECRET and JWT_REFRESH_SECRET (min 32 characters each)

# 4. Start all services with Docker
docker-compose --profile dev up -d

# 5. Run database migrations
docker-compose exec app-dev npm run prisma:migrate

# 6. Seed the database
docker-compose exec app-dev npm run db:seed

# 7. Access the application
# API: http://localhost:5000/v1
# Swagger: http://localhost:5000/api/v1
# Database UI: http://localhost:8080
# Redis UI: http://localhost:8081
# MinIO UI: http://localhost:9001
```

### Option 2: Local Development

```bash
# 1. Install dependencies
npm install

# 2. Create environment file
cp .env.example .env

# 3. Update .env with your configuration
# - Set DATABASE_URL to your PostgreSQL connection string
# - Set REDIS_HOST and REDIS_PORT
# - Set JWT_SECRET and JWT_REFRESH_SECRET (min 32 characters each)

# 4. Generate Prisma client
npm run prisma:generate

# 5. Run database migrations
npm run prisma:migrate

# 6. Seed the database
npm run db:seed

# 7. Start the development server
npm run start:dev

# 8. Access the application
# API: http://localhost:5000/v1
# Swagger: http://localhost:5000/api/v1
```

---

## 📁 Project Structure

```
template/
├── .github/
│   └── workflows/
│       └── ci.yml                 # CI/CD pipeline
├── prisma/
│   ├── migrations/                # Database migrations
│   ├── schema.prisma              # Database schema
│   └── seed.ts                    # Seed data
├── scripts/
│   ├── seed.ts                    # Database seeding script
│   └── docker-entrypoint.sh       # Docker startup script
├── src/
│   ├── common/                    # Shared utilities
│   │   ├── decorators/            # Custom decorators
│   │   ├── guards/                # Auth & role guards
│   │   ├── filters/               # Exception filters
│   │   ├── interceptors/          # Request/Response interceptors
│   │   ├── middleware/            # Custom middleware
│   │   ├── dto/                   # Common DTOs
│   │   ├── pipes/                 # Validation pipes
│   │   └── utils/                 # Utility functions
│   ├── config/                    # Configuration module
│   ├── database/                  # Prisma module
│   ├── auth/                      # Authentication & authorization
│   ├── users/                     # User management
│   ├── upload/                    # File upload module
│   ├── notifications/             # Multi-channel notifications
│   ├── websocket/                 # WebSocket gateway
│   ├── health/                    # Health checks
│   ├── audit/                     # Audit logging
│   ├── caching/                   # Redis caching
│   ├── queue/                     # BullMQ job queue
│   ├── logger/                    # Winston logging
│   ├── i18n/                      # Internationalization
│   ├── app.module.ts              # Root module
│   └── main.ts                    # Application entry point
├── tests/
│   ├── unit/                      # Unit tests
│   └── e2e/                       # End-to-end tests
├── .env.example                   # Environment variables template
├── .eslintrc.js                   # ESLint configuration
├── .prettierrc                    # Prettier configuration
├── .gitignore                     # Git ignore rules
├── .dockerignore                  # Docker ignore rules
├── docker-compose.yml             # Docker Compose configuration
├── Dockerfile                     # Production Dockerfile
├── Dockerfile.dev                 # Development Dockerfile
├── nest-cli.json                  # NestJS CLI configuration
├── package.json                   # Dependencies & scripts
├── tsconfig.json                  # TypeScript configuration
└── README.md                      # This file
```

---

## 🔑 Default Credentials (After Seeding)

```
Admin User:
Email: admin@example.com
Password: Admin@123456

Regular User:
Email: user@example.com
Password: User@123456
```

**⚠️ IMPORTANT: Change these credentials in production!**

---

## 📖 API Documentation

After starting the application, visit:
- **Swagger UI**: http://localhost:5000/api/v1

The Swagger documentation provides:
- All available endpoints
- Request/Response schemas
- Authentication requirements
- Try-it-out functionality

---

## 🔧 Environment Variables

See `.env.example` for a complete list of all available environment variables with detailed comments.

### Required Variables

```env
# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/dbname

# JWT (REQUIRED - min 32 characters each)
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_minimum_32_characters_long
JWT_REFRESH_SECRET=your_super_secret_refresh_jwt_key_change_this_in_production_minimum_32_chars
```

### Optional but Recommended

```env
# Redis (for caching, sessions, queues)
REDIS_HOST=localhost
REDIS_PORT=6379

# File Upload (S3/MinIO)
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_S3_BUCKET=your_bucket

# Email
SENDGRID_API_KEY=your_sendgrid_key
# or
SMTP_HOST=smtp.gmail.com
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_password

# SMS
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
```

---

## 🧪 Testing

```bash
# Run unit tests
npm test

# Run unit tests in watch mode
npm run test:watch

# Run e2e tests
npm run test:e2e

# Generate coverage report
npm run test:cov
```

---

## 🏗️ Building for Production

```bash
# Build the application
npm run build

# Start production server
npm run start:prod
```

### Docker Production Build

```bash
# Build production image
docker build -t your-app:latest .

# Or use docker-compose
docker-compose --profile prod up -d
```

---

## 📦 Available Scripts

```bash
npm run start:dev          # Start development server with hot reload
npm run start:prod         # Start production server
npm run build              # Build for production
npm run lint               # Run ESLint
npm run format             # Format code with Prettier
npm test                   # Run unit tests
npm run test:e2e           # Run e2e tests
npm run test:cov           # Generate coverage report
npm run prisma:generate    # Generate Prisma client
npm run prisma:migrate     # Run database migrations
npm run prisma:studio      # Open Prisma Studio
npm run db:seed            # Seed database
```

---

## 🐳 Docker Services

When running with `docker-compose --profile dev up`:

| Service | Port | Description |
|---------|------|-------------|
| app-dev | 5000 | NestJS application |
| postgres-dev | 5432 | PostgreSQL database |
| redis-dev | 6379 | Redis cache/queue |
| minio | 9000, 9001 | S3-compatible storage |
| adminer | 8080 | Database UI |
| redis-commander | 8081 | Redis UI |

---

## 🔐 Security Best Practices

1. **Never commit `.env` files** - Use `.env.example` as a template
2. **Use strong JWT secrets** - Minimum 32 characters, random strings
3. **Enable HTTPS in production** - Use reverse proxy (nginx, Caddy)
4. **Set secure CORS origins** - Don't use `*` in production
5. **Rotate secrets regularly** - Especially JWT secrets
6. **Use environment-specific configs** - Different secrets for dev/staging/prod
7. **Enable rate limiting** - Already configured with Redis
8. **Keep dependencies updated** - Run `npm audit` regularly

---

## 🚀 Deployment

### Docker Deployment

```bash
# 1. Set production environment variables
export DATABASE_URL="postgresql://..."
export JWT_SECRET="..."
export JWT_REFRESH_SECRET="..."
# ... other variables

# 2. Start production services
docker-compose --profile prod up -d

# 3. Run migrations
docker-compose exec app-prod npm run prisma:migrate:prod
```

### Traditional Deployment (VPS, EC2, etc.)

```bash
# 1. Install Node.js 20+ and PostgreSQL
# 2. Clone repository
# 3. Set environment variables
# 4. Install dependencies
npm ci --only=production

# 5. Build application
npm run build

# 6. Run migrations
npm run prisma:migrate:prod

# 7. Start with PM2 (recommended)
npm install -g pm2
pm2 start dist/main.js --name api

# 8. Setup nginx reverse proxy
# 9. Configure SSL with Let's Encrypt
```

---

## 🤝 Contributing

This is a template project. Feel free to:
- Fork and customize for your needs
- Report issues or suggest improvements
- Share your customizations with the community

---

## 📝 License

MIT License - feel free to use this template for any project, commercial or personal.

---

## 🎯 What's Next?

After setting up the template, you can:

1. **Customize the database schema** (`prisma/schema.prisma`)
2. **Add your business logic** (create new modules in `src/`)
3. **Configure third-party services** (email, SMS, storage)
4. **Add custom endpoints** (extend existing modules)
5. **Implement your UI** (connect your frontend)
6. **Deploy to production** (follow deployment guide above)

---

## 📞 Support

For questions or issues:
- Check the Swagger documentation
- Review the inline code comments
- Check environment variable descriptions in `.env.example`

---

**🎉 The universal backend template is 100% ready – you can now fork or copy it and start any new professional project in under 10 minutes!**
