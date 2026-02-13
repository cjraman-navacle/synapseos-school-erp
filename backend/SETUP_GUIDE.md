# 🚀 Quick Setup Guide

## Prerequisites Installation

### 1. Install PostgreSQL
```bash
# Windows (using Chocolatey)
choco install postgresql

# Or download from: https://www.postgresql.org/download/windows/
```

### 2. Install Redis
```bash
# Windows (using Chocolatey)
choco install redis-64

# Or download from: https://github.com/microsoftarchive/redis/releases
```

### 3. Install Node.js (if not already installed)
```bash
# Download from: https://nodejs.org/ (v18 or higher)
```

## Database Setup

### 1. Create PostgreSQL Database
```bash
# Open PowerShell and run:
psql -U postgres

# In PostgreSQL shell:
CREATE DATABASE synapseos_school;
\q
```

### 2. Update Environment Variables
```bash
# Copy .env.example to .env
cp .env.example .env

# Edit .env with your database credentials
# DB_PASSWORD=your_postgres_password
```

## Application Setup

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Run Database Migrations (Optional - if you have migrations)
```bash
npm run migration:run
```

### 3. Start Redis
```bash
# Open a new terminal
redis-server
```

### 4. Start the Application
```bash
# Development mode (with hot reload)
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

## Verify Installation

### 1. Check Application
Open browser: `http://localhost:3001/api/v1`

You should see a response (or 404, which means the server is running)

### 2. Check Swagger Documentation
Open browser: `http://localhost:3001/api/docs`

You should see the Swagger UI with all API endpoints

### 3. Test Health Check (if implemented)
```bash
curl http://localhost:3001/api/v1/health
```

## First Steps

### 1. Register a User
```bash
curl -X POST http://localhost:3001/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "email": "admin@example.com",
    "password": "Admin123!",
    "firstName": "Admin",
    "lastName": "User"
  }'
```

### 2. Login
```bash
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "Admin123!"
  }'
```

Save the `accessToken` from the response.

### 3. Access Protected Route
```bash
curl -X GET http://localhost:3001/api/v1/users \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## Common Issues & Solutions

### Issue: "Cannot connect to PostgreSQL"
**Solution:**
1. Ensure PostgreSQL is running: `pg_ctl status`
2. Check credentials in `.env`
3. Verify database exists: `psql -U postgres -l`

### Issue: "Cannot connect to Redis"
**Solution:**
1. Start Redis: `redis-server`
2. Check if running: `redis-cli ping` (should return "PONG")
3. Verify Redis host/port in `.env`

### Issue: "Port 3001 already in use"
**Solution:**
1. Change `APP_PORT` in `.env` to another port (e.g., 3002)
2. Or kill the process using port 3001

### Issue: "Module not found"
**Solution:**
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

## Development Tips

### Watch Logs
```bash
# In development mode, logs appear in console
npm run start:dev

# In production, check log files:
tail -f logs/combined-*.log
```

### Database Migrations
```bash
# Generate a new migration
npm run migration:generate -- src/database/migrations/AddNewField

# Run migrations
npm run migration:run

# Revert last migration
npm run migration:revert
```

### Testing
```bash
# Run unit tests
npm run test

# Run e2e tests
npm run test:e2e

# Generate coverage report
npm run test:cov
```

## Next Steps

1. **Create Roles**: Use Swagger UI to create ADMIN, STAFF, USER roles
2. **Assign Roles**: Assign roles to your user
3. **Create Permissions**: Define permissions for your application
4. **Build Features**: Start creating your domain-specific modules

## Production Deployment Checklist

- [ ] Change all secrets in `.env` (JWT_SECRET, etc.)
- [ ] Set `NODE_ENV=production`
- [ ] Set `DB_SYNCHRONIZE=false`
- [ ] Set `LOG_LEVEL=info` or `warn`
- [ ] Enable HTTPS
- [ ] Set up proper CORS origins
- [ ] Configure rate limiting appropriately
- [ ] Set up database backups
- [ ] Set up monitoring and alerting
- [ ] Use environment variables (not .env file)
- [ ] Build the application: `npm run build`
- [ ] Use PM2 or similar for process management

---

**Need help?** Check the main README.md or open an issue on GitHub.
