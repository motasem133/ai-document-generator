# Quick Start Guide

## Prerequisites Check

Before starting, ensure you have:
- ✅ Node.js installed (v18+)
- ✅ PostgreSQL installed and running
- ✅ OpenAI API key

## Step-by-Step Setup

### 1. Database Setup (5 minutes)

```bash
# Create the database
createdb ai_document_generator

# Run the schema
psql -d ai_document_generator -f database/schema.sql
```

### 2. Backend Setup (5 minutes)

```bash
cd backend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your settings:
# - Database credentials
# - JWT_SECRET (any random string)
# - OPENAI_API_KEY (from OpenAI dashboard)

# Start backend
npm run dev
```

Backend should be running on `http://localhost:3000`

### 3. Frontend Setup (5 minutes)

```bash
cd frontend

# Install dependencies
npm install

# Start frontend
npm start
```

Frontend should be running on `http://localhost:4200`

### 4. Test the Application

1. Open `http://localhost:4200` in your browser
2. Register a new account
3. Login
4. Generate your first document!

## Troubleshooting

### Database Connection Issues
- Ensure PostgreSQL is running: `pg_isready`
- Check database credentials in `.env`
- Verify database exists: `psql -l | grep ai_document_generator`

### Backend Won't Start
- Check if port 3000 is available
- Verify all environment variables are set
- Check database connection

### Frontend Won't Start
- Ensure Node.js version is 18+
- Try deleting `node_modules` and running `npm install` again
- Check if port 4200 is available

### OpenAI API Errors
- Verify your API key is correct
- Check your OpenAI account has credits
- Ensure API key has proper permissions

## Next Steps

- Customize subscription plans in `database/schema.sql`
- Add payment processing (Stripe, PayPal, etc.)
- Deploy to production
- Add monitoring and logging

## Support

If you encounter issues, check:
1. All services are running
2. Environment variables are correct
3. Database schema is applied
4. Network connectivity

